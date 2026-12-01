// Le "magasin" de données de l'app (React Context).
// - Les données sont toujours gardées dans le navigateur (localStorage) → l'app marche hors ligne.
// - Si tu es connecté avec Google, chaque modification est aussi envoyée à Firestore,
//   qui synchronise tes appareils (et met les envois en attente sans réseau).
import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react'
import * as cloud from './lib/firebase.js'
import { today, addDays } from './lib/dates.js'
import {
  computeTargets, currentWeight, totalXp, levelFromXp, streaks, badges, emptyDay,
} from './lib/calc.js'

const LS_KEY = 'neonfit-v1'

export const DEFAULT_PROFILE = {
  name: '',
  sex: 'h',
  age: 18,
  height: 173,
  startWeight: 107,
  goalWeight: 80,
  startDate: addDays(today(), 1), // "régime à partir de demain"
  activity: 1.55,
  deficit: 500,
  minKcal: 1800,
  gymPerWeek: 5,
  waterGoal: 3000,
  sleepGoal: 8,
}

const initialState = () => ({
  profile: { ...DEFAULT_PROFILE },
  weights: [],
  customFoods: [],
  customExercises: [],
  favorites: [],
  seen: { level: 1, badges: [] },
  days: {},
})

/** Champs du document "cœur" (tout sauf les journées). */
const pickCore = (s) => ({
  profile: s.profile, weights: s.weights, customFoods: s.customFoods, customExercises: s.customExercises || [],
  favorites: s.favorites, seen: s.seen,
})

// Firestore refuse les valeurs "undefined" : on nettoie via JSON.
const clean = (o) => JSON.parse(JSON.stringify(o ?? null))

function loadLocal() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return initialState()
    const s = JSON.parse(raw)
    const base = initialState()
    return { ...base, ...s, profile: { ...base.profile, ...s.profile }, seen: { ...base.seen, ...s.seen } }
  } catch {
    return initialState()
  }
}

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

const StoreCtx = createContext(null)

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadLocal)
  const stateRef = useRef(state)
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(!cloud.firebaseEnabled)
  const [online, setOnline] = useState(navigator.onLine)
  const userRef = useRef(null)
  // Tant que le profil du cloud n'est pas arrivé, on n'écrase pas le cloud
  // avec les données locales (sinon un nouvel appareil effacerait ton profil).
  const coreLoadedRef = useRef(false)
  const [synced, setSynced] = useState(!cloud.firebaseEnabled)

  // Sauvegarde locale à chaque changement.
  useEffect(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)) } catch { /* stockage plein */ }
  }, [state])

  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  // Connexion Google + écoute du cloud.
  useEffect(() => {
    let unsubData = () => {}
    const unsubAuth = cloud.watchAuth(async (u) => {
      unsubData()
      setUser(u)
      userRef.current = u
      coreLoadedRef.current = false
      setSynced(!u)
      setAuthReady(true)
      if (!u) return
      try { await cloud.mergeLocalIntoCloud(u.uid, stateRef.current) } catch (e) { console.warn(e) }
      unsubData = cloud.subscribe(
        u.uid,
        (core) => {
          // eslint-disable-next-line no-unused-vars
          const { updatedAt, ...rest } = core
          apply((s) => ({
            ...s, ...rest,
            profile: { ...DEFAULT_PROFILE, ...rest.profile },
            seen: { level: 1, badges: [], ...rest.seen },
          }), false)
          coreLoadedRef.current = true
          setSynced(true)
        },
        (days) => apply((s) => ({ ...s, days }), false),
      )
    })
    return () => { unsubAuth(); unsubData() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /**
   * Applique une modification.
   * @param fn      (ancien état) => nouvel état
   * @param sync    false | { core: true } | { day: 'AAAA-MM-JJ' }  → quoi envoyer au cloud
   */
  const apply = useCallback((fn, sync) => {
    const next = fn(stateRef.current)
    stateRef.current = next
    setState(next)
    const u = userRef.current
    if (u && sync) {
      if (sync.core && coreLoadedRef.current) cloud.saveCore(u.uid, clean(pickCore(next)))
      if (sync.day) cloud.saveDay(u.uid, sync.day, clean(next.days[sync.day] || emptyDay()))
    }
  }, [])

  // ---------- Actions ----------
  const actions = useMemo(() => {
    const core = (fn) => apply((s) => ({ ...s, ...fn(s) }), { core: true })
    const day = (date, fn) => apply((s) => {
      const d = { ...emptyDay(), ...(s.days[date] || {}) }
      return { ...s, days: { ...s.days, [date]: fn(d) } }
    }, { day: date })

    return {
      updateProfile: (patch) => core((s) => ({ profile: { ...s.profile, ...patch } })),

      addWeight: (date, kg) => core((s) => ({
        weights: [...s.weights.filter((w) => w.date !== date), { date, kg: +kg }]
          .sort((a, b) => a.date.localeCompare(b.date)),
      })),
      removeWeight: (date) => core((s) => ({ weights: s.weights.filter((w) => w.date !== date) })),

      addMeal: (date, meal) => day(date, (d) => ({ ...d, meals: [...d.meals, { id: uid(), ...meal }] })),
      addMeals: (date, meals) => day(date, (d) => ({ ...d, meals: [...d.meals, ...meals.map((m) => ({ ...m, id: uid() }))] })),
      removeMeal: (date, id) => day(date, (d) => ({ ...d, meals: d.meals.filter((m) => m.id !== id) })),

      setWater: (date, ml) => day(date, (d) => ({ ...d, water: Math.max(0, ml) })),
      setSleep: (date, h) => day(date, (d) => ({ ...d, sleep: h })),
      setWorkout: (date, w) => day(date, (d) => ({ ...d, workout: w })),
      /** Modifie la séance d'un jour : fn(ancienne séance ou null) => nouvelle séance. */
      updateWorkout: (date, fn) => day(date, (d) => ({ ...d, workout: fn(d.workout || null) })),

      addCustomExercise: (ex) => {
        const item = { ...ex, id: 'perso-' + uid(), custom: true }
        core((s) => ({ customExercises: [...(s.customExercises || []), item] }))
        return item
      },
      removeCustomExercise: (id) => core((s) => ({ customExercises: (s.customExercises || []).filter((e) => e.id !== id) })),

      /** Ajoute un aliment perso et le renvoie (avec son identifiant). */
      addCustomFood: (f) => {
        const food = { ...f, id: 'perso-' + uid(), cat: f.barcode ? 'Scannés' : 'Mes aliments' }
        core((s) => ({ customFoods: [...s.customFoods, food] }))
        return food
      },
      removeCustomFood: (id) => core((s) => ({ customFoods: s.customFoods.filter((f) => f.id !== id) })),

      addFavorite: (fav) => core((s) => ({ favorites: [...s.favorites, { ...fav, id: uid() }] })),
      removeFavorite: (id) => core((s) => ({ favorites: s.favorites.filter((f) => f.id !== id) })),

      markSeen: (patch) => core((s) => ({ seen: { ...s.seen, ...patch } })),

      exportData: () => ({ app: 'NeonFit', version: 1, exportedAt: new Date().toISOString(), ...stateRef.current }),

      /** Remplace toutes les données par celles d'un fichier JSON exporté. */
      importData: (data) => {
        if (!data || typeof data !== 'object' || !data.profile || !data.days) throw new Error('Fichier invalide')
        const base = initialState()
        const next = {
          ...base,
          profile: { ...base.profile, ...data.profile },
          weights: data.weights || [], customFoods: data.customFoods || [], customExercises: data.customExercises || [],
          favorites: data.favorites || [], seen: { ...base.seen, ...data.seen }, days: data.days || {},
        }
        apply(() => next, { core: true })
        const u = userRef.current
        if (u) for (const [k, d] of Object.entries(next.days)) cloud.saveDay(u.uid, k, clean(d))
      },

      signIn: cloud.signIn,
      signOut: cloud.signOut,
    }
  }, [apply])

  // ---------- Valeurs calculées ----------
  const derived = useMemo(() => {
    const weight = currentWeight(state)
    const targets = computeTargets(state.profile, weight)
    const xp = totalXp(state, targets)
    const lvl = levelFromXp(xp)
    const st = streaks(state)
    const badgeList = badges(state, targets, lvl.level)
    return { weight, targets, xp, ...lvl, streak: st, badges: badgeList }
  }, [state])

  const value = { state, user, authReady, synced, online, cloudEnabled: cloud.firebaseEnabled, ...derived, ...actions }
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export const useStore = () => useContext(StoreCtx)
