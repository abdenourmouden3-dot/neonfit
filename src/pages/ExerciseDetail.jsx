// Fiche d'un exercice : images, record, courbe de progression, historique.
import { useMemo } from 'react'
import { ChevronLeft, Trophy, TrendingUp } from 'lucide-react'
import { useStore } from '../store.jsx'
import ExerciseImage from '../components/ExerciseImage.jsx'
import TrendChart from '../components/TrendChart.jsx'
import { groupOf } from '../data/exercises.js'
import { trainingHistory, findExercise, setLabel, e1rm, formatVolume } from '../lib/training.js'
import { shortDate } from '../lib/dates.js'

const fr = (n) => String(Math.round(n * 10) / 10).replace('.', ',')

export default function ExerciseDetail({ exId, go }) {
  const s = useStore()
  const h = useMemo(() => trainingHistory(s.state).byEx[exId], [s.state, exId])
  const ex = findExercise(s.state, exId) || (h && { id: exId, name: h.name, group: h.group, mode: h.mode })
  if (!ex) return <div className="page"><button className="btn" onClick={() => go('sport')}>Retour</button></div>
  const g = groupOf(ex.group)
  const mode = h?.mode || ex.mode
  const points = (h?.sessions || []).map((x) => ({ v: x.bestScore > 1000 ? x.bestScore - 1000 : x.bestScore, date: x.date }))
  const unit = mode === 'charge' ? 'kg (1RM estimé)' : mode === 'temps' ? 's' : mode === 'cardio' ? '' : 'reps'
  const first = points[0]?.v, lastV = points[points.length - 1]?.v
  const gain = first && lastV ? ((lastV - first) / first) * 100 : null

  return (
    <div className="page">
      <div className="page-head">
        <button className="icon-btn" onClick={() => history.back()} aria-label="Retour"><ChevronLeft /></button>
        <h1 className="grow" style={{ fontSize: 18 }}>{ex.name}</h1>
      </div>

      <div className="card glow row" style={{ gap: 16 }}>
        <ExerciseImage ex={ex} size={120} rounded={20} />
        <div className="col" style={{ gap: 6 }}>
          <span className="group-pill" style={{ '--g': g.color }}>{g.label}</span>
          <p className="small muted">{ex.muscles}</p>
          {h && <p className="small">{h.sessions.length} séance{h.sessions.length > 1 ? 's' : ''}</p>}
        </div>
      </div>

      {h?.bestSet && (
        <div className="grid2">
          <div className="stat"><span><Trophy size={13} style={{ verticalAlign: -2, color: 'var(--yellow)' }} /> Record</span>
            <b className="grad-fire" style={{ fontSize: 18 }}>{setLabel(mode, h.bestSet)}</b><span>le {shortDate(h.bestDate)}</span></div>
          {mode === 'charge'
            ? <div className="stat"><span>1RM estimé</span><b className="grad-violet">{fr(e1rm(+String(h.bestSet.kg).replace(',', '.'), +h.bestSet.reps))} kg</b><span>charge max théorique</span></div>
            : <div className="stat"><span><TrendingUp size={13} style={{ verticalAlign: -2 }} /> Progression</span><b className="grad-lime">{gain == null ? '—' : `${gain >= 0 ? '+' : ''}${Math.round(gain)} %`}</b><span>depuis le début</span></div>}
        </div>
      )}

      <div className="card">
        <div className="card-title"><h3>Progression</h3>{gain != null && <span className={`small ${gain >= 0 ? 'grad-lime' : ''}`}>{gain >= 0 ? '+' : ''}{Math.round(gain)} %</span>}</div>
        <TrendChart points={points} color={g.color} format={(v) => fr(v)} />
        {points.length >= 2 && <p className="tiny dim" style={{ marginTop: 6 }}>Meilleure série de chaque séance, en {unit}. Point jaune = record.</p>}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 6 }}>Historique</h3>
        <div className="list">
          {(h?.sessions || []).slice().reverse().map((x) => (
            <button key={x.date} className="item clickable" style={{ textAlign: 'left' }} onClick={() => go('sport', 'carnet', x.date)}>
              <div className="grow">
                <div className="row between"><b className="small">{shortDate(x.date)}</b>{x.volume > 0 && <span className="tiny muted">{formatVolume(x.volume)}</span>}</div>
                <div className="tiny muted">{x.sets.map((st) => setLabel(mode, st)).join(' · ')}</div>
              </div>
            </button>
          ))}
          {!h && <p className="empty">Pas encore fait. Ajoute-le à ta prochaine séance 💪</p>}
        </div>
      </div>
    </div>
  )
}
