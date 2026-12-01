// Chrono de repos flottant (au-dessus de la barre du bas).
// Démarre tout seul quand tu valides une série ; vibre à la fin.
import { useEffect, useState } from 'react'
import { X, Timer } from 'lucide-react'
import { vibrate } from './Fx.jsx'

export default function RestTimer({ timer, setTimer, onEnd }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!timer) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [timer])

  const left = timer ? Math.max(0, Math.ceil((timer.end - now) / 1000)) : 0
  useEffect(() => {
    if (timer && left === 0) {
      vibrate([200, 100, 200, 100, 400])
      onEnd?.()
      const t = setTimeout(() => setTimer(null), 1200)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left === 0, timer?.end])

  if (!timer) return null
  const pct = left / timer.total
  const R = 20, C = 2 * Math.PI * R
  const add = (sec) => setTimer({ end: timer.end + sec * 1000, total: Math.max(1, timer.total + sec) })
  const mm = Math.floor(left / 60), ss = String(left % 60).padStart(2, '0')

  return (
    <div className={`rest ${left === 0 ? 'over' : ''}`} role="timer" aria-live="polite">
      <div className="rest-ring">
        <svg viewBox="0 0 48 48">
          <circle cx="24" cy="24" r={R} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="4" />
          <circle cx="24" cy="24" r={R} fill="none" stroke="url(#restG)" strokeWidth="4" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: 'stroke-dashoffset .25s linear' }} />
          <defs><linearGradient id="restG"><stop offset="0" stopColor="#00e5ff" /><stop offset="1" stopColor="#ff2bd6" /></linearGradient></defs>
        </svg>
        <Timer size={16} />
      </div>
      <div className="grow">
        <div className="num" style={{ fontSize: 22 }}>{left === 0 ? 'GO !' : `${mm}:${ss}`}</div>
        <div className="tiny muted">{left === 0 ? 'Série suivante 💪' : 'Repos'}</div>
      </div>
      <button className="btn sm" onClick={() => add(-15)}>−15</button>
      <button className="btn sm" onClick={() => add(15)}>+15</button>
      <button className="icon-btn sm" onClick={() => setTimer(null)} aria-label="Arrêter le chrono"><X size={16} /></button>
    </div>
  )
}
