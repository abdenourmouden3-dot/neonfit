// Salle de sport : objectif hebdo, séance du jour, calendrier, records, progression, historique.
// Sous-pages : #sport/carnet/<date> (carnet de séance) et #sport/exo/<id> (fiche exercice).
import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Dumbbell, Clock, Play, Trophy, Zap, ChevronRight as Arrow, Flame } from 'lucide-react'
import { useStore } from '../store.jsx'
import WorkoutSheet from '../components/WorkoutSheet.jsx'
import ExerciseImage from '../components/ExerciseImage.jsx'
import TrendChart from '../components/TrendChart.jsx'
import Workout from './Workout.jsx'
import ExerciseDetail from './ExerciseDetail.jsx'
import { today, toKey, weekDays, monthLabel, shortDate, relativeLabel } from '../lib/dates.js'
import { trainingHistory, sessionStats, sessionGroups, setLabel, formatVolume, findExercise } from '../lib/training.js'
import { groupOf } from '../data/exercises.js'

const DOW = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

export default function Sport({ sub, param, go }) {
  if (sub === 'carnet') return <Workout date={param || today()} go={go} />
  if (sub === 'seance') return <Workout date={today()} go={go} />
  if (sub === 'exo' && param) return <ExerciseDetail exId={param} go={go} />
  return <SportHome go={go} />
}

function SportHome({ go }) {
  const s = useStore()
  const { state } = s
  const p = state.profile
  const t = today()
  const [quickDate, setQuickDate] = useState(null)
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const th = useMemo(() => trainingHistory(state), [state])

  const week = weekDays(t)
  const done = week.filter((k) => state.days[k]?.workout).length
  const todayW = state.days[t]?.workout
  const todayStats = sessionStats(todayW)
  const left = Math.max(0, p.gymPerWeek - done)

  const history = Object.entries(state.days).filter(([, d]) => d.workout).sort((a, b) => b[0].localeCompare(a[0]))
  const totalMin = history.reduce((a, [, d]) => a + (Number(d.workout.duration) || 0), 0)

  // Exercices les plus pratiqués, avec leur record et leur courbe.
  const top = Object.values(th.byEx).sort((a, b) => b.sessions.length - a.sessions.length).slice(0, 8)
  const lastRecords = th.records.slice(-3).reverse()

  // Grille du mois (commence un lundi).
  const offset = (new Date(month).getDay() + 6) % 7
  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(month.getFullYear(), month.getMonth(), 1 - offset + i)
    return { key: toKey(d), n: d.getDate(), out: d.getMonth() !== month.getMonth() }
  })
  const trimmed = cells.slice(35).every((c) => c.out) ? cells.slice(0, 35) : cells

  return (
    <div className="page">
      <div className="page-head"><h1>Salle de <span>sport</span></h1></div>

      {/* Semaine */}
      <div className="card glow">
        <div className="row between" style={{ marginBottom: 12 }}>
          <div>
            <h3>Cette semaine</h3>
            <span className="report-num grad-lime">{done}</span><span className="muted"> / {p.gymPerWeek} séances</span>
          </div>
          <Dumbbell size={40} color="var(--lime)" style={{ filter: 'drop-shadow(0 0 10px rgba(182,255,59,.6))' }} />
        </div>
        <div className="week-dots">{week.map((k) => <i key={k} className={state.days[k]?.workout ? 'on' : ''} />)}</div>
        <div className="row between tiny dim" style={{ marginTop: 6 }}>{DOW.map((d, i) => <span key={i} style={{ flex: 1, textAlign: 'center' }}>{d}</span>)}</div>
        <p className="small muted" style={{ marginTop: 10 }}>
          {left === 0 ? '🏆 Objectif de la semaine atteint, respect !' : `Encore ${left} séance${left > 1 ? 's' : ''} pour atteindre ton objectif.`}
        </p>
      </div>

      {/* Séance du jour */}
      {todayW ? (
        <button className="card today-session" onClick={() => go('sport', 'carnet', t)}>
          <div className="row between">
            <div style={{ textAlign: 'left' }}>
              <span className="tiny muted">SÉANCE DU JOUR {todayW.finished ? '• TERMINÉE ✓' : '• EN COURS'}</span>
              <h2 style={{ marginTop: 2 }}>{todayW.type}</h2>
            </div>
            <span className="play"><Play size={22} fill="currentColor" /></span>
          </div>
          <div className="row" style={{ gap: 14, marginTop: 10 }}>
            <span className="small"><b className="grad-lime">{todayStats.sets}</b> séries</span>
            <span className="small"><b className="grad-fire">{formatVolume(todayStats.volume)}</b></span>
            <span className="row" style={{ gap: 4 }}>{sessionGroups(todayW).map((g) => <i key={g.id} className="gdot" style={{ background: g.color }} title={g.label} />)}</span>
          </div>
        </button>
      ) : (
        <>
          <button className="btn lime block start-btn" onClick={() => go('sport', 'carnet', t)}>
            <Play size={22} fill="currentColor" /> Commencer ma séance
          </button>
          <button className="btn ghost block small" onClick={() => setQuickDate(t)}>Valider rapidement, sans détails</button>
        </>
      )}

      {/* Chiffres */}
      <div className="grid2">
        <div className="stat"><b className="grad-lime">{history.length}</b><span>séances au total</span></div>
        <div className="stat"><b className="grad-lime">{Math.round(totalMin / 60)} h</b><span>passées à la salle</span></div>
        <div className="stat"><b className="grad-fire">{th.records.length}</b><span>records battus</span></div>
        <div className="stat"><b className="grad-violet">{formatVolume(th.totalVolume)}</b><span>soulevés au total</span></div>
      </div>

      {/* Derniers records */}
      {lastRecords.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: 6 }}><Trophy size={14} style={{ verticalAlign: -2, color: 'var(--yellow)' }} /> Derniers records</h3>
          <div className="list">
            {lastRecords.map((r) => (
              <button key={r.date + r.exId} className="item clickable" style={{ textAlign: 'left' }} onClick={() => go('sport', 'exo', r.exId)}>
                <span className="ico" style={{ background: 'var(--g-fire)', color: '#1a0612' }}><Trophy size={18} /></span>
                <div className="grow"><b className="small">{r.name}</b><div className="tiny muted">{setLabel(r.mode, r.set)} • {shortDate(r.date)}</div></div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Progression par exercice */}
      <div className="card">
        <h3 style={{ marginBottom: 6 }}><Zap size={14} style={{ verticalAlign: -2 }} /> Ma progression</h3>
        <div className="list">
          {top.map((h) => {
            const ex = findExercise(state, h.exId) || { id: h.exId, group: h.group }
            const pts = h.sessions.map((x) => ({ v: x.bestScore }))
            return (
              <button key={h.exId} className="item clickable" style={{ textAlign: 'left' }} onClick={() => go('sport', 'exo', h.exId)}>
                <ExerciseImage ex={ex} size={44} animate={false} />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="ellipsis small"><b>{h.name}</b></div>
                  <div className="tiny muted">Record : {setLabel(h.mode, h.bestSet)}</div>
                </div>
                <div style={{ width: 70 }}><TrendChart points={pts} color={groupOf(h.group).color} mini /></div>
                <Arrow size={16} className="dim" />
              </button>
            )
          })}
          {!top.length && <p className="empty">Note tes séries dans le carnet : tes courbes de force apparaîtront ici 📈</p>}
        </div>
      </div>

      {/* Calendrier */}
      <div className="card">
        <div className="card-title">
          <button className="icon-btn sm" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Mois précédent"><ChevronLeft size={18} /></button>
          <h2 style={{ textTransform: 'capitalize' }}>{monthLabel(month)}</h2>
          <button className="icon-btn sm" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Mois suivant"><ChevronRight size={18} /></button>
        </div>
        <div className="cal">
          {DOW.map((d, i) => <span key={i} className="h">{d}</span>)}
          {trimmed.map((c) => (
            <button key={c.key} disabled={c.key > t}
              className={`d ${c.out ? 'out' : ''} ${c.key === t ? 'today' : ''} ${state.days[c.key]?.workout ? 'done' : ''}`}
              onClick={() => go('sport', 'carnet', c.key)} aria-label={relativeLabel(c.key)}
              style={c.key > t ? { opacity: c.out ? 0.15 : 0.4 } : undefined}>
              {c.n}
            </button>
          ))}
        </div>
        <p className="tiny dim" style={{ marginTop: 10 }}>Touche un jour pour ouvrir son carnet (ou ajouter une séance oubliée).</p>
      </div>

      {/* Historique */}
      <div className="card">
        <h3 style={{ marginBottom: 6 }}>Historique</h3>
        <div className="list">
          {history.slice(0, 30).map(([k, d]) => {
            const st = sessionStats(d.workout)
            return (
              <button key={k} className="item clickable" style={{ textAlign: 'left' }} onClick={() => go('sport', 'carnet', k)}>
                <span className="ico"><Dumbbell size={18} color="var(--lime)" /></span>
                <div className="grow">
                  <div className="row between"><b>{d.workout.type}</b><span className="tiny muted">{shortDate(k)}</span></div>
                  <div className="macro">
                    {d.workout.duration ? <span><Clock size={12} style={{ verticalAlign: -2 }} /> {d.workout.duration} min</span> : null}
                    {st.sets > 0 && <span><b>{st.sets}</b> séries • {formatVolume(st.volume)}</span>}
                    <span className="row" style={{ gap: 3 }}>{sessionGroups(d.workout).map((g) => <i key={g.id} className="gdot" style={{ background: g.color }} />)}</span>
                  </div>
                </div>
              </button>
            )
          })}
          {!history.length && <p className="empty"><Flame size={16} style={{ verticalAlign: -3 }} /> Aucune séance pour l'instant. La première est la plus importante 💪</p>}
        </div>
      </div>

      <WorkoutSheet open={!!quickDate} date={quickDate || t} onClose={() => setQuickDate(null)} />
    </div>
  )
}
