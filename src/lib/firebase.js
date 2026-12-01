// Couche cloud : connexion Google + Firestore avec cache hors ligne.
// Organisation des données dans Firestore :
//   users/{uid}               → profil, pesées, aliments perso, favoris, badges vus
//   users/{uid}/days/{date}   → un document par jour (repas, eau, sommeil, séance)
import { initializeApp } from 'firebase/app'
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect,
  onAuthStateChanged, signOut as fbSignOut,
} from 'firebase/auth'
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, setDoc, getDoc, getDocs, collection, onSnapshot, writeBatch,
} from 'firebase/firestore'
import { firebaseConfig } from '../firebase-config.js'

export const firebaseEnabled = Boolean(firebaseConfig.apiKey)

let auth = null
let db = null

if (firebaseEnabled) {
  const app = initializeApp(firebaseConfig)
  auth = getAuth(app)
  // Cache persistant : les écritures faites hors ligne sont gardées
  // et envoyées automatiquement quand le réseau revient.
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  })
}

export function watchAuth(cb) {
  if (!auth) { cb(null); return () => {} }
  return onAuthStateChanged(auth, cb)
}

export async function signIn() {
  const provider = new GoogleAuthProvider()
  try {
    await signInWithPopup(auth, provider)
  } catch (e) {
    // Si la fenêtre pop-up est bloquée, on passe par une redirection.
    if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(auth, provider)
    } else throw e
  }
}

export const signOut = () => auth && fbSignOut(auth)

const coreRef = (uid) => doc(db, 'users', uid)
const dayRef = (uid, date) => doc(db, 'users', uid, 'days', date)

// Écritures : on ne les "await" pas, Firestore les met en file d'attente hors ligne.
export function saveCore(uid, core) {
  setDoc(coreRef(uid), { ...core, updatedAt: Date.now() }).catch(console.error)
}
export function saveDay(uid, date, day) {
  setDoc(dayRef(uid, date), day || {}).catch(console.error)
}

/**
 * Première connexion sur un appareil : envoie dans le cloud les données locales
 * qui n'y sont pas encore (ex : utilisées en mode local avant de se connecter).
 */
export async function mergeLocalIntoCloud(uid, local) {
  const coreSnap = await getDoc(coreRef(uid))
  const daysSnap = await getDocs(collection(db, 'users', uid, 'days'))
  const remoteDays = new Set(daysSnap.docs.map((d) => d.id))
  const batch = writeBatch(db)
  let n = 0
  if (!coreSnap.exists()) {
    const { days, ...core } = local
    batch.set(coreRef(uid), { ...core, updatedAt: Date.now() })
    n++
  }
  for (const [date, day] of Object.entries(local.days || {})) {
    if (!remoteDays.has(date) && n < 450) { batch.set(dayRef(uid, date), day); n++ }
  }
  if (n) await batch.commit()
}

/** Écoute en temps réel le cloud (et le cache local quand on est hors ligne). */
export function subscribe(uid, onCore, onDays) {
  const u1 = onSnapshot(coreRef(uid), (s) => s.exists() && onCore(s.data()))
  const u2 = onSnapshot(collection(db, 'users', uid, 'days'), (s) => {
    const days = {}
    s.forEach((d) => { days[d.id] = d.data() })
    onDays(days)
  })
  return () => { u1(); u2() }
}
