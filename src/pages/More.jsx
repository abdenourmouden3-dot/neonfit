// "Plus" : bilan hebdomadaire, badges, réglages du profil, compte cloud, données.
import { useRef, useState } from 'react'
import {
  ChevronLeft, ChevronRight, ClipboardCopy, Award, Settings, Cloud, Database, BarChart3,
  LogIn, LogOut, Download, Upload, Check, Info,
} from 'lucide-react'
import { useStore, DEFAULT_PROFILE } from '../store.jsx'
import { useFx } from '../components/Fx.jsx'
import Avatar from '../components/Avatar.jsx'
import { badgeIcon } from '../components/badgeIcons.js'
import { today, addDays, shortDate } from '../lib/dates.js'
import { weeklyReport, reportText, computeTargets, ACTIVITY_LEVELS, stageOf, STAGES } from '../lib/calc.js'

const fr = (n, d = 1) => (n == null ? '—' : Number(n).toFixed(d).replace('.', ','))

const SECTIONS = [
  { id: 'bilan', label: 'Bilan de la semaine', desc: 'Ton récap stylé + texte à copier', Icon: BarChart3, color: 'var(--g-fire)' },
  { id: 'badges', label: 'Badges & évolution', desc: 'Ta collection et ton avatar', Icon: Award, color: 'var(--g-prot)' },
  { id: 'reglages', label: 'Profil & objectifs', desc: 'Poids, taille, calories, eau…', Icon: Settings, color: 'var(--g-sport)' },
  { id: 'compte', label: 'Compte & synchro', desc: 'Connexion Google, cloud', Icon: Cloud, color: 'var(--g-water)' },
  { id: 'donnees', label: 'Mes données', desc: 'Exporter / importer en JSON', Icon: Database, color: 'linear-gradient(135deg,#ff4d6d,#ff7a18)' },
]

export default function More({ sub, go }) {
  const back = () => go('plus')
  if (sub === 'bilan') return <Report back={back} />
  if (sub === 'badges') return <Badges back={back} />
  if (sub === 'reglages') return <SettingsPage back={back} />
  if (sub === 'compte') return <Account back={back} />
  if (sub === 'donnees') return <DataPage back={back} />

  return (
    <div className="page">
      <div className="page-head"><h1>Plus <span>✦</span></h1></div>
      {SECTIONS.map(({ id, label, desc, Icon, color }) => (
        <button key={id} className="card row" style={{ width: '100%', textAlign: 'left' }} onClick={() => go('plus', id)}>
          <span className="icon-btn" style={{ background: color, color: '#140a1f', border: 0 }}><Icon size={20} /></span>
          <div className="grow"><b>{label}</b><p className="small muted">{desc}</p></div>
          <ChevronRight className="dim" />
        </button>
      ))}
      <p className="center tiny dim" style={{ marginTop: 10 }}>NeonFit • 100 % gratuit, sans IA, tes données t'appartiennent.</p>
    </div>
  )
}

const Head = ({ title, back, children }) => (
  <div className="page-head">
    <button className="icon-btn" onClick={back} aria-label="Retour"><ChevronLeft /></button>
    <h1 className="grow" style={{ fontSize: 19 }}>{title}</h1>
    {children}
  </div>
)

// ---------- Bilan hebdomadaire ----------
function Report({ back }) {
  const s = useStore()
  const fx = useFx()
  const [ref, setRef] = useState(today())
  const r = weeklyReport(s.state, s.targets, ref)
  const p = s.state.profile
  const isCurrent = r.to >= today()
  const text = reportText(r, s.state, s.targets, { streak: s.streak.current, level: s.level })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Ancien navigateur : méthode de secours
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta)
      ta.select(); document.execCommand('copy'); ta.remove()
    }
    fx.celebrate(0.6)
    fx.toast('Bilan copié !', 'Colle-le dans ta conversation avec Claude', ClipboardCopy)
  }

  const score = Math.round(
    (Math.min(1, r.workoutCount / p.gymPerWeek) * 0.35 + (r.proteinHit / 7) * 0.25 + (r.loggedDays / 7) * 0.2 + (r.waterHit / 7) * 0.2) * 100,
  )

  return (
    <div className="page">
      <Head title="Bilan de la semaine" back={back} />
      <div className="row between">
        <button className="icon-btn sm" onClick={() => setRef(addDays(ref, -7))} aria-label="Semaine précédente"><ChevronLeft size={18} /></button>
        <b>{shortDate(r.from)} → {shortDate(r.to)}</b>
        <button className="icon-btn sm" disabled={isCurrent} style={{ opacity: isCurrent ? 0.3 : 1 }} onClick={() => setRef(addDays(ref, 7))} aria-label="Semaine suivante"><ChevronRight size={18} /></button>
      </div>

      <div className="card glow center" style={{ padding: 22 }}>
        <h3>Score de la semaine</h3>
        <div className="report-num grad-fire" style={{ fontSize: 64, margin: '6px 0' }}>{score}</div>
        <p className="muted small">{score >= 85 ? 'Semaine de légende 🔥' : score >= 65 ? 'Très solide, continue !' : score >= 40 ? 'Bonne base, on monte d\'un cran.' : 'Nouvelle semaine, nouvelle chance 💪'}</p>
        <p className="small" style={{ marginTop: 8 }}>+{r.xp} XP gagnés</p>
      </div>

      <div className="grid2">
        <Stat cls="grad-violet" v={r.delta == null ? '—' : `${r.delta > 0 ? '+' : ''}${fr(r.delta)} kg`} l="poids sur la semaine" />
        <Stat cls="grad-lime" v={`${r.workoutCount}/${p.gymPerWeek}`} l={`séances • ${r.workoutMinutes} min`} />
        <Stat cls="grad-fire" v={r.avgKcal || '—'} l={`kcal/jour (cible ${s.targets.kcal})`} />
        <Stat cls="grad-violet" v={`${r.avgProtein} g`} l={`protéines/jour • ${r.proteinHit}/7 ✓`} />
        <Stat cls="grad-cyan" v={`${fr(r.avgWater / 1000)} L`} l={`eau/jour • ${r.waterHit}/7 ✓`} />
        <Stat cls="grad-violet" v={r.avgSleep == null ? '—' : `${fr(r.avgSleep)} h`} l="sommeil moyen" />
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 10 }}>Texte pour Claude</h3>
        <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font)', fontSize: 13, color: '#cfc8f5', margin: 0, maxHeight: 220, overflow: 'auto' }}>{text}</pre>
      </div>
      <button className="btn primary block" style={{ minHeight: 58 }} onClick={copy}><ClipboardCopy size={20} /> Copier mon bilan</button>
    </div>
  )
}

const Stat = ({ v, l, cls }) => <div className="stat"><b className={cls}>{v}</b><span>{l}</span></div>

// ---------- Badges ----------
function Badges({ back }) {
  const s = useStore()
  const st = stageOf(s.level)
  const got = s.badges.filter((b) => b.unlocked).length
  return (
    <div className="page">
      <Head title="Badges & évolution" back={back} />
      <div className="card glow">
        <h3 style={{ marginBottom: 10 }}>Évolution de l'avatar</h3>
        <div className="chips" style={{ gap: 4 }}>
          {STAGES.map((x, i) => (
            <div key={x.name} className="center" style={{ flex: 'none', width: 84, opacity: i <= st.index ? 1 : 0.35, filter: i <= st.index ? 'none' : 'grayscale(1)' }}>
              <div style={{ width: 72, height: 72, margin: '0 auto' }}><Avatar stage={i} /></div>
              <b className="tiny">{x.name}</b><p className="tiny dim">niv. {x.min}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="row between"><h3>Collection</h3><span className="small muted">{got} / {s.badges.length}</span></div>
      <div className="badges">
        {s.badges.map((b) => {
          const Icon = badgeIcon(b.icon)
          return (
            <div key={b.id} className={`badge ${b.unlocked ? 'on' : ''}`} title={b.desc}>
              <div className="bi"><Icon size={24} /></div>
              <span>{b.name}</span>
              <small className="tiny dim" style={{ fontWeight: 400 }}>{b.desc}</small>
              {!b.unlocked && <div className="bar"><i style={{ width: `${b.pct * 100}%`, background: 'var(--g-fire)' }} /></div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------- Réglages du profil ----------
function SettingsPage({ back }) {
  const s = useStore()
  const fx = useFx()
  const [f, setF] = useState({ ...s.state.profile })
  const set = (k, num = true) => (e) => setF({ ...f, [k]: num ? e.target.value.replace(',', '.') : e.target.value })
  const n = (v, d) => (v === '' || isNaN(+v) ? d : +v)
  const clean = {
    ...f,
    age: n(f.age, 18), height: n(f.height, 173), startWeight: n(f.startWeight, 107), goalWeight: n(f.goalWeight, 0),
    activity: n(f.activity, 1.55), deficit: n(f.deficit, 500), minKcal: n(f.minKcal, 1800),
    gymPerWeek: n(f.gymPerWeek, 5), waterGoal: n(f.waterGoal, 3000), sleepGoal: n(f.sleepGoal, 8),
  }
  const tg = computeTargets(clean, s.weight)
  const save = () => { s.updateProfile(clean); fx.toast('Profil enregistré', 'Tes objectifs sont recalculés', Check); back() }

  const Field = ({ k, label, unit, num = true, ...rest }) => (
    <label className="field">
      <span className="label">{label}{unit && <span className="dim"> ({unit})</span>}</span>
      <input inputMode={num ? 'decimal' : 'text'} value={f[k]} onChange={set(k, num)} {...rest} />
    </label>
  )

  return (
    <div className="page">
      <Head title="Profil & objectifs" back={back} />

      <div className="card glow">
        <h3 style={{ marginBottom: 10 }}>Tes objectifs calculés (poids actuel {fr(s.weight)} kg)</h3>
        <div className="grid4">
          <Stat cls="grad-fire" v={tg.kcal} l="kcal" />
          <Stat cls="grad-violet" v={tg.protein} l="prot. (g)" />
          <Stat v={tg.carbs} l="gluc. (g)" />
          <Stat v={tg.fat} l="lip. (g)" />
        </div>
        <p className="tiny dim" style={{ marginTop: 10 }}>
          Métabolisme de base {tg.bmr} kcal × activité = dépense {tg.tdee} kcal − déficit {clean.deficit} kcal
          {tg.kcal === clean.minKcal ? ` → plancher de ${clean.minKcal} kcal appliqué` : ''}. Recalculé automatiquement à chaque pesée.
        </p>
      </div>

      <div className="card col" style={{ gap: 12 }}>
        {Field({ k: 'name', label: 'Prénom ou pseudo', num: false, placeholder: 'Optionnel' })}
        <div>
          <span className="label">Sexe</span>
          <div className="tabs">
            <button className={f.sex === 'h' ? 'on' : ''} onClick={() => setF({ ...f, sex: 'h' })}>Homme</button>
            <button className={f.sex === 'f' ? 'on' : ''} onClick={() => setF({ ...f, sex: 'f' })}>Femme</button>
          </div>
        </div>
        <div className="grid2">
          {Field({ k: 'age', label: 'Âge', unit: 'ans' })}
          {Field({ k: 'height', label: 'Taille', unit: 'cm' })}
          {Field({ k: 'startWeight', label: 'Poids de départ', unit: 'kg' })}
          {Field({ k: 'goalWeight', label: 'Poids cible', unit: 'kg' })}
        </div>
        <label className="field">
          <span className="label">Début du régime</span>
          <input type="date" value={f.startDate} onChange={set('startDate', false)} />
        </label>
        <label className="field">
          <span className="label">Niveau d'activité</span>
          <select value={f.activity} onChange={set('activity')}>
            {ACTIVITY_LEVELS.map((a) => <option key={a.value} value={a.value}>{a.label} (×{a.value})</option>)}
          </select>
        </label>
        <div className="grid2">
          {Field({ k: 'deficit', label: 'Déficit', unit: 'kcal/j' })}
          {Field({ k: 'minKcal', label: 'Plancher', unit: 'kcal/j' })}
          {Field({ k: 'gymPerWeek', label: 'Séances / semaine' })}
          {Field({ k: 'waterGoal', label: 'Eau', unit: 'ml/j' })}
          {Field({ k: 'sleepGoal', label: 'Sommeil', unit: 'h' })}
        </div>
        <div className="info small"><Info size={18} style={{ flex: 'none' }} />
          <span>Protéines = 2 g/kg du poids cible. Lipides = au moins 0,8 g/kg du poids cible (et au moins 25 % des calories). Glucides = le reste.</span>
        </div>
      </div>
      <button className="btn primary block" onClick={save}>Enregistrer</button>
      <button className="btn ghost block small" onClick={() => setF({ ...DEFAULT_PROFILE, startDate: f.startDate })}>Remettre les valeurs par défaut</button>
    </div>
  )
}

// ---------- Compte & synchronisation ----------
function Account({ back }) {
  const s = useStore()
  const fx = useFx()
  const [busy, setBusy] = useState(false)
  const login = async () => {
    setBusy(true)
    try { await s.signIn(); fx.toast('Connecté !', 'Tes données se synchronisent', Cloud) } catch (e) {
      if (e.code !== 'auth/popup-closed-by-user') fx.toast('Connexion impossible', e.message, Info)
    } finally { setBusy(false) }
  }

  return (
    <div className="page">
      <Head title="Compte & synchro" back={back} />
      {!s.cloudEnabled ? (
        <div className="card col">
          <b>Mode local</b>
          <p className="small muted">La synchronisation cloud n'est pas encore configurée. Tes données sont enregistrées sur cet appareil uniquement.
            Pour synchroniser téléphone et ordinateur, remplis <code>src/firebase-config.js</code> (voir le fichier GUIDE.md), puis remets l'app en ligne.</p>
        </div>
      ) : s.user ? (
        <div className="card col">
          <div className="row">
            {s.user.photoURL && <img src={s.user.photoURL} alt="" width="48" height="48" style={{ borderRadius: 16 }} referrerPolicy="no-referrer" />}
            <div className="grow"><b>{s.user.displayName}</b><p className="small muted ellipsis">{s.user.email}</p></div>
          </div>
          <p className="sync"><i className={s.online ? 'ok' : 'off'} />
            {s.online ? 'En ligne — tout est synchronisé' : 'Hors ligne — les changements seront envoyés au retour du réseau'}</p>
          <button className="btn danger block" onClick={() => s.signOut()}><LogOut size={18} /> Se déconnecter</button>
        </div>
      ) : (
        <div className="card col" style={{ gap: 14 }}>
          <b>Synchronise tes appareils</b>
          <p className="small muted">Connecte-toi avec le même compte Google sur ton téléphone et ton ordinateur : tes repas, pesées et séances seront partout.
            Les données déjà saisies ici seront envoyées dans ton cloud.</p>
          <button className="btn primary block" disabled={busy} onClick={login}><LogIn size={18} /> Se connecter avec Google</button>
        </div>
      )}
    </div>
  )
}

// ---------- Export / import ----------
function DataPage({ back }) {
  const s = useStore()
  const fx = useFx()
  const input = useRef(null)
  const nbDays = Object.keys(s.state.days).length

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(s.exportData(), null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `neonfit-${today()}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    fx.toast('Export prêt', 'Garde ce fichier en lieu sûr', Download)
  }

  const importJson = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (!confirm('Remplacer toutes tes données actuelles par celles du fichier ?')) return
      s.importData(data)
      fx.toast('Import réussi', `${Object.keys(data.days || {}).length} jours importés`, Upload)
    } catch (err) {
      fx.toast('Import impossible', err.message, Info)
    }
  }

  return (
    <div className="page">
      <Head title="Mes données" back={back} />
      <div className="grid3">
        <Stat v={nbDays} l="jours notés" />
        <Stat v={s.state.weights.length} l="pesées" />
        <Stat v={s.state.customFoods.length} l="aliments perso" />
      </div>
      <div className="card col" style={{ gap: 12 }}>
        <b>Exporter</b>
        <p className="small muted">Télécharge toutes tes données dans un fichier JSON (sauvegarde, ou pour changer d'app).</p>
        <button className="btn cyan block" onClick={exportJson}><Download size={18} /> Exporter en JSON</button>
      </div>
      <div className="card col" style={{ gap: 12 }}>
        <b>Importer</b>
        <p className="small muted">Restaure un fichier exporté depuis NeonFit. ⚠️ Remplace les données actuelles.</p>
        <button className="btn block" onClick={() => input.current.click()}><Upload size={18} /> Choisir un fichier…</button>
        <input ref={input} type="file" accept="application/json,.json" hidden onChange={importJson} />
      </div>
    </div>
  )
}
