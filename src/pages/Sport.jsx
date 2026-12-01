// Salle de sport : objectif hebdo, séance du jour, calendrier visuel, historique.
import { useState } from 'react'
import { ChevronLeft, ChevronRight, Dumbbell, Check, Clock, Pencil } from 'lucide-react'
import { useStore } from '../store.jsx'
import WorkoutSheet from '../components/WorkoutSheet.jsx'
import { today, toKey, weekDays, monthLabel, shortDate, relativeLabel } from '../lib/dates.js'

const DOW = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

export default function Sport({ sub }) {
  const { state } = useStore()
  const p = state.profile
  const t = today()
  const [sheetDate, setSheetDate] = useState(sub === 'seance' ? t : null)
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })

  const week = weekDays(t)
  const done = week.filter((k) => state.days[k]?.workout).length
  const todayW = state.days[t]?.workout
  const left = Math.max(0, p.gymPerWeek - done)

  // Toutes les séances, de la plus récente à la plus ancienne.
  const history = Object.entries(state.days)
    .filter(([, d]) => d.workout)
    .sort((a, b) => b[0].localeCompare(a[0]))

  const totalMin = history.reduce((s, [, d]) => s + (Number(d.workout.duration) || 0), 0)

  // Grille du mois (commence un lundi).
  const first = new Date(month)
  const offset = (first.getDay() + 6) % 7
  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(month.getFullYear(), month.getMonth(), 1 - offset + i)
    return { key: toKey(d), n: d.getDate(), out: d.getMonth() !== month.getMonth() }
  })
  const trimmed = cells.slice(35).every((c) => c.out) ? cells.slice(0, 35) : cells

  return (
    <div className="page">
      <div className="page-head"><h1>Salle de <span>sport</span></h1></div>

      <div className="card glow">
        <div className="row between" style={{ marginBottom: 12 }}>
          <div>
            <h3>Cette semaine</h3>
            <span className="report-num grad-lime">{done}</span><span className="muted"> / {p.gymPerWeek} séances</span>
          </div>
          <Dumbbell size={40} color="var(--lime)" style={{ filter: 'drop-shadow(0 0 10px rgba(182,255,59,.6))' }} />
        </div>
        <div className="week-dots">
          {week.map((k) => <i key={k} className={state.days[k]?.workout ? 'on' : ''} title={k} />)}
        </div>
        <div className="row between tiny dim" style={{ marginTop: 6 }}>{DOW.map((d, i) => <span key={i} style={{ flex: 1, textAlign: 'center' }}>{d}</span>)}</div>
        <p className="small muted" style={{ marginTop: 10 }}>
          {left === 0 ? '🏆 Objectif de la semaine atteint, respect !' : `Encore ${left} séance${left > 1 ? 's' : ''} pour atteindre ton objectif.`}
        </p>
      </div>

      {todayW ? (
        <button className="card row" style={{ width: '100%', textAlign: 'left' }} onClick={() => setSheetDate(t)}>
          <span className="icon-btn" style={{ background: 'var(--g-sport)', color: '#0b1a03', border: 0 }}><Check /></span>
          <div className="grow">
            <b>Séance du jour validée</b>
            <p className="small muted">{todayW.type} • {todayW.duration} min</p>
          </div>
          <Pencil size={18} className="dim" />
        </button>
      ) : (
        <button className="btn lime block" style={{ minHeight: 60, fontSize: 17 }} onClick={() => setSheetDate(t)}>
          <Dumbbell /> J'ai fait ma séance aujourd'hui
        </button>
      )}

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
              onClick={() => setSheetDate(c.key)} aria-label={relativeLabel(c.key)}
              style={c.key > t ? { opacity: c.out ? 0.15 : 0.4 } : undefined}>
              {c.n}
            </button>
          ))}
        </div>
        <p className="tiny dim" style={{ marginTop: 10 }}>Touche un jour pour ajouter ou modifier une séance oubliée.</p>
      </div>

      <div className="grid2">
        <div className="stat"><b className="grad-lime">{history.length}</b><span>séances au total</span></div>
        <div className="stat"><b className="grad-lime">{Math.round(totalMin / 60)} h</b><span>passées à la salle</span></div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 6 }}>Historique</h3>
        <div className="list">
          {history.slice(0, 30).map(([k, d]) => (
            <button key={k} className="item clickable" style={{ textAlign: 'left' }} onClick={() => setSheetDate(k)}>
              <span className="ico"><Dumbbell size={18} color="var(--lime)" /></span>
              <div className="grow">
                <div className="row between"><b>{d.workout.type}</b><span className="tiny muted">{shortDate(k)}</span></div>
                <div className="macro"><span><Clock size={12} style={{ verticalAlign: -2 }} /> {d.workout.duration} min</span>
                  {d.workout.notes && <span className="ellipsis">{d.workout.notes}</span>}</div>
              </div>
            </button>
          ))}
          {!history.length && <p className="empty">Aucune séance pour l'instant. La première est la plus importante 💪</p>}
        </div>
      </div>

      <WorkoutSheet open={!!sheetDate} date={sheetDate || t} onClose={() => setSheetDate(null)} />
    </div>
  )
}
