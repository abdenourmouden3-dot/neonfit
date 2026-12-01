// Carnet de musculation : la séance d'un jour, exercice par exercice, série par série.
import { useEffect, useMemo, useState } from 'react'
import {
  ChevronLeft, Plus, Minus, Check, Trash2, Trophy, History, Timer, Flag, Dumbbell, RotateCcw, Info,
} from 'lucide-react'
import { useStore } from '../store.jsx'
import { useFx, vibrate } from '../components/Fx.jsx'
import ExerciseImage from '../components/ExerciseImage.jsx'
import ExercisePicker from '../components/ExercisePicker.jsx'
import RestTimer from '../components/RestTimer.jsx'
import { WORKOUT_TYPES } from '../components/WorkoutSheet.jsx'
import { today, relativeLabel, shortDate } from '../lib/dates.js'
import { getDay } from '../lib/calc.js'
import { groupOf } from '../data/exercises.js'
import {
  sessionStats, lastPerformance, bestBefore, setScore, setLabel, lastSessionOfType, formatVolume, findExercise,
} from '../lib/training.js'

const uid = () => Math.random().toString(36).slice(2, 9)
const REST_CHOICES = [60, 90, 120, 180]
const emptySet = () => ({ kg: '', reps: '', sec: '', min: '', km: '', done: false })
const copySet = (s) => ({ kg: s.kg ?? '', reps: s.reps ?? '', sec: s.sec ?? '', min: s.min ?? '', km: s.km ?? '', done: false })

/** Type proposé : on enchaîne Push → Pull → Jambes. */
function suggestType(state, date) {
  const prev = Object.keys(state.days).filter((d) => d < date && state.days[d]?.workout).sort().pop()
  const last = prev && state.days[prev].workout.type
  const cycle = ['Push', 'Pull', 'Jambes']
  return cycle.includes(last) ? cycle[(cycle.indexOf(last) + 1) % 3] : 'Push'
}

export default function Workout({ date, go }) {
  const s = useStore()
  const fx = useFx()
  const w = getDay(s.state, date).workout
  const isToday = date === today()
  const [picker, setPicker] = useState(false)
  const [timer, setTimer] = useState(null)
  const [restSec, setRestSec] = useState(() => Number(localStorage.getItem('neonfit-rest')) || 90)
  const stats = sessionStats(w)
  // Tant que la séance n'existe pas, le type choisi reste en mémoire (choisir un type ne crée pas de séance).
  const [pendingType, setPendingType] = useState(null)
  const type = w?.type || pendingType || suggestType(s.state, date)

  useEffect(() => { try { localStorage.setItem('neonfit-rest', String(restSec)) } catch { /* rien */ } }, [restSec])

  /** Modifie la séance (la crée si elle n'existe pas encore). */
  // Une séance validée "sans détails" (ou avec une ancienne version) n'a pas de liste
  // d'exercices : on en crée une vide pour pouvoir y ajouter des exercices.
  const update = (fn) => s.updateWorkout(date, (old) => {
    const base = old || { type, duration: 0, notes: '', startedAt: isToday ? Date.now() : null }
    return fn({ ...base, exercises: Array.isArray(base.exercises) ? base.exercises : [] })
  })
  const updateEx = (u, fn) => update((wk) => ({ ...wk, exercises: wk.exercises.map((e) => (e.uid === u ? fn(e) : e)) }))

  const addExercise = (ex) => {
    const last = lastPerformance(s.state, ex.id, date)
    const sets = last ? last.sets.map(copySet) : [emptySet(), emptySet(), emptySet()]
    const newUid = uid()
    update((wk) => ({
      ...wk,
      exercises: [...wk.exercises, { uid: newUid, exId: ex.id, name: ex.name, group: ex.group, mode: ex.mode, sets }],
    }))
    vibrate(15)
    fx.toast(`${ex.name} ajouté ✓`, last ? 'Charges de la dernière fois pré-remplies' : 'Remplis tes séries puis valide-les ✓', Dumbbell)
    // On fait défiler jusqu'au nouvel exercice et on le fait clignoter, pour bien le voir.
    setTimeout(() => {
      const el = document.getElementById('ex-' + newUid)
      if (!el) return
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.classList.add('just-added')
      setTimeout(() => el.classList.remove('just-added'), 1600)
    }, 350)
  }

  const repeatLast = (prev) => {
    update((wk) => ({
      ...wk, type: prev.workout.type,
      exercises: prev.workout.exercises.map((e) => ({ ...e, uid: uid(), sets: (e.sets || []).filter((x) => x.done).map(copySet) }))
        .map((e) => (e.sets.length ? e : { ...e, sets: [emptySet(), emptySet(), emptySet()] })),
    }))
    fx.toast('Séance reprise', `Mêmes exercices que le ${shortDate(prev.date)}`, RotateCcw)
  }

  /** Valider / dé-valider une série, avec détection des records. */
  const toggleSet = (ex, idx) => {
    const set = ex.sets[idx]
    const nowDone = !set.done
    if (nowDone && !setScore(ex.mode, set)) { fx.toast('Série vide', 'Indique la charge et les répétitions', Info); return }
    updateEx(ex.uid, (e) => ({ ...e, sets: e.sets.map((x, i) => (i === idx ? { ...x, done: nowDone } : x)) }))
    if (!nowDone) return
    vibrate(25)
    setTimer({ end: Date.now() + restSec * 1000, total: restSec })
    // Record ? On compare aux séances passées ET aux autres séries déjà validées aujourd'hui.
    const prevBest = bestBefore(s.state, ex.exId, date)
    const todayBest = Math.max(0, ...ex.sets.filter((x, i) => x.done && i !== idx).map((x) => setScore(ex.mode, x)))
    const sc = setScore(ex.mode, set)
    if (prevBest > 0 && sc > prevBest && sc > todayBest) {
      fx.celebrate(1.3)
      fx.toast(`Nouveau record ! 🏆`, `${ex.name} — ${setLabel(ex.mode, set)} (+30 XP)`, Trophy)
    }
  }

  const finish = () => {
    update((wk) => ({
      ...wk, finished: true,
      duration: wk.duration || (wk.startedAt ? Math.max(1, Math.round((Date.now() - wk.startedAt) / 60000)) : 60),
    }))
    setTimer(null)
    fx.celebrate(1.2)
    fx.toast('Séance terminée ! 🔥', `${stats.sets} séries • ${formatVolume(stats.volume)} soulevés`, Flag)
    go('sport')
  }

  const remove = () => {
    if (!confirm('Supprimer toute la séance de ce jour ?')) return
    s.setWorkout(date, null)
    go('sport')
  }

  const prevSame = useMemo(() => lastSessionOfType(s.state, type, date), [s.state, type, date])

  return (
    <div className="page">
      <div className="page-head">
        <button className="icon-btn" onClick={() => go('sport')} aria-label="Retour"><ChevronLeft /></button>
        <div className="grow">
          <h1 style={{ fontSize: 19 }}>Ma <span>séance</span></h1>
          <p className="small muted" style={{ textTransform: 'capitalize' }}>{relativeLabel(date)}</p>
        </div>
        {w && <Elapsed w={w} live={isToday && !w.finished} />}
      </div>

      {/* Type de séance */}
      <div className="chips">
        {WORKOUT_TYPES.map((t) => (
          <button key={t} className={`chip ${type === t ? 'on lime' : ''}`} onClick={() => (w ? update((wk) => ({ ...wk, type: t })) : setPendingType(t))}>{t}</button>
        ))}
      </div>

      {/* Compteurs */}
      <div className="card glow workout-stats">
        <Stat v={stats.exercises} l="exercices" cls="grad-cyan" />
        <Stat v={stats.sets} l="séries ✓" cls="grad-lime" />
        <Stat v={formatVolume(stats.volume)} l="soulevés" cls="grad-fire" />
      </div>

      {/* Séance vide : proposer de reprendre la dernière du même type */}
      {!w?.exercises?.length && (
        <div className="card col center" style={{ gap: 12, padding: 22 }}>
          <Dumbbell size={40} color="var(--lime)" style={{ margin: '0 auto', filter: 'drop-shadow(0 0 12px rgba(182,255,59,.6))' }} />
          <b>Ajoute ton premier exercice</b>
          <p className="small muted">Les charges de ta dernière fois sont pré-remplies : tu n'as plus qu'à valider chaque série ✓</p>
          {prevSame && (
            <button className="btn lime block" onClick={() => repeatLast(prevSame)}>
              <RotateCcw size={18} /> Reprendre ma séance {prevSame.workout.type} du {shortDate(prevSame.date)}
            </button>
          )}
        </div>
      )}

      {(w?.exercises || []).map((ex) => (
        <ExerciseCard key={ex.uid} ex={ex} date={date} go={go}
          onToggle={(i) => toggleSet(ex, i)}
          onChange={(i, field, v) => updateEx(ex.uid, (e) => ({ ...e, sets: e.sets.map((x, k) => (k === i ? { ...x, [field]: v } : x)) }))}
          onAddSet={() => updateEx(ex.uid, (e) => ({ ...e, sets: [...e.sets, e.sets.length ? copySet(e.sets[e.sets.length - 1]) : emptySet()] }))}
          onRemoveSet={() => updateEx(ex.uid, (e) => ({ ...e, sets: e.sets.slice(0, -1) }))}
          onRemove={() => update((wk) => ({ ...wk, exercises: wk.exercises.filter((e) => e.uid !== ex.uid) }))}
        />
      ))}

      <button className="btn cyan block" style={{ minHeight: 56 }} onClick={() => setPicker(true)}>
        <Plus size={20} /> Ajouter un exercice
      </button>

      {/* Réglage du repos */}
      <div className="card tight row between">
        <span className="small muted"><Timer size={15} style={{ verticalAlign: -3 }} /> Repos auto</span>
        <div className="chips">
          {REST_CHOICES.map((r) => (
            <button key={r} className={`chip ${restSec === r ? 'on cyan' : ''}`} style={{ padding: '6px 10px', fontSize: 13 }} onClick={() => setRestSec(r)}>
              {r < 120 ? `${r}s` : `${r / 60} min`}
            </button>
          ))}
        </div>
      </div>

      {w && (
        <>
          <label className="field">
            <span className="label">Notes</span>
            <textarea rows={2} value={w.notes || ''} placeholder="Ressenti, douleur, énergie…"
              onChange={(e) => update((wk) => ({ ...wk, notes: e.target.value }))} />
          </label>
          {!w.finished
            ? <button className="btn lime block" style={{ minHeight: 60, fontSize: 17 }} onClick={finish}><Flag size={20} /> Terminer la séance</button>
            : <p className="center small muted">✓ Séance terminée • {w.duration} min</p>}
          <button className="btn danger block" onClick={remove}><Trash2 size={18} /> Supprimer la séance</button>
        </>
      )}

      <ExercisePicker open={picker} onClose={() => setPicker(false)} onPick={addExercise}
        exclude={(w?.exercises || []).map((e) => e.exId)} />
      <RestTimer timer={timer} setTimer={setTimer} />
    </div>
  )
}

const Stat = ({ v, l, cls }) => (
  <div className="center"><div className={`num ${cls}`} style={{ fontSize: 22 }}>{v}</div><div className="tiny muted">{l}</div></div>
)

/** Chrono de la séance en cours. */
function Elapsed({ w, live }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!live) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [live])
  if (!live || !w.startedAt) return w.duration ? <span className="lvl-pill">{w.duration} min</span> : null
  const sec = Math.floor((now - w.startedAt) / 1000)
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), ss = String(sec % 60).padStart(2, '0')
  return <span className="lvl-pill"><Timer size={13} /> {h ? `${h}:${String(m).padStart(2, '0')}` : m}:{ss}</span>
}

// ---------- Carte d'un exercice ----------
function ExerciseCard({ ex, date, go, onToggle, onChange, onAddSet, onRemoveSet, onRemove }) {
  const s = useStore()
  const info = findExercise(s.state, ex.exId) || ex
  const g = groupOf(ex.group)
  const last = useMemo(() => lastPerformance(s.state, ex.exId, date), [s.state, ex.exId, date])
  const prevBest = useMemo(() => bestBefore(s.state, ex.exId, date), [s.state, ex.exId, date])
  const allDone = ex.sets.length > 0 && ex.sets.every((x) => x.done)
  const fields = ex.mode === 'temps' ? [['sec', 'sec']] : ex.mode === 'cardio' ? [['min', 'min'], ['km', 'km']] : [['kg', ex.mode === 'pdc' ? '+kg' : 'kg'], ['reps', 'reps']]

  return (
    <div id={'ex-' + ex.uid} className={`card ex-card ${allDone ? 'complete' : ''}`} style={{ '--g': g.color }}>
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <button onClick={() => go('sport', 'exo', ex.exId)} aria-label="Voir la progression">
          <ExerciseImage ex={info} size={58} />
        </button>
        <div className="grow" style={{ minWidth: 0 }}>
          <b style={{ display: 'block', lineHeight: 1.2 }}>{ex.name}</b>
          <span className="group-pill" style={{ '--g': g.color }}>{g.label}</span>
          {last && (
            <p className="tiny muted" style={{ marginTop: 6 }}>
              <History size={11} style={{ verticalAlign: -1 }} /> {shortDate(last.date)} : {last.sets.map((x) => setLabel(ex.mode, x)).join(' · ')}
            </p>
          )}
        </div>
        <button className="icon-btn sm" onClick={() => confirm(`Retirer « ${ex.name} » de la séance ?`) && onRemove()} aria-label="Retirer l'exercice"><Trash2 size={15} /></button>
      </div>

      <div className="sets">
        <div className="set-row head" style={{ '--cols': fields.length }}>
          <span>#</span>{fields.map(([, l]) => <span key={l}>{l}</span>)}<span />
        </div>
        {ex.sets.map((set, i) => {
          const isPr = set.done && prevBest > 0 && setScore(ex.mode, set) > prevBest
          return (
            <div key={i} className={`set-row ${set.done ? 'done' : ''}`} style={{ '--cols': fields.length }}>
              <span className="set-n">{isPr ? <Trophy size={14} color="var(--yellow)" /> : i + 1}</span>
              {fields.map(([f]) => (
                <input key={f} inputMode="decimal" value={set[f] ?? ''} placeholder="0" aria-label={f}
                  onChange={(e) => onChange(i, f, e.target.value.replace(/[^\d.,]/g, ''))} />
              ))}
              <button className="set-check" onClick={() => onToggle(i)} aria-label={set.done ? 'Annuler la série' : 'Valider la série'}>
                <Check size={20} strokeWidth={3} />
              </button>
            </div>
          )
        })}
      </div>

      <div className="row" style={{ gap: 8, marginTop: 10 }}>
        <button className="btn sm grow" onClick={onAddSet}><Plus size={16} /> Série</button>
        <button className="btn sm" onClick={onRemoveSet} disabled={!ex.sets.length} aria-label="Retirer la dernière série"><Minus size={16} /></button>
      </div>
    </div>
  )
}
