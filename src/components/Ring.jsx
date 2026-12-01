// Anneau de progression animé (calories, protéines, eau, sport).
import { useEffect, useId, useState } from 'react'

export default function Ring({ value, goal, colors, label, display, unit, onClick }) {
  const id = useId().replace(/:/g, '')
  const pct = goal > 0 ? Math.min(value / goal, 1) : 0
  const R = 40
  const C = 2 * Math.PI * R
  // On part de 0 pour que l'anneau se "remplisse" à l'affichage.
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const t = requestAnimationFrame(() => setShown(pct))
    return () => cancelAnimationFrame(t)
  }, [pct])
  const done = value >= goal && goal > 0

  return (
    <button className="ring" onClick={onClick} type="button">
      <div className={`ring-wrap ${done ? 'done' : ''}`} style={{ color: colors[1] }}>
        <svg viewBox="0 0 100 100">
          <defs>
            <linearGradient id={`r${id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={colors[0]} />
              <stop offset="1" stopColor={colors[1]} />
            </linearGradient>
          </defs>
          <circle className="track" cx="50" cy="50" r={R} fill="none" strokeWidth="10" />
          <circle className="val" cx="50" cy="50" r={R} fill="none" strokeWidth="10" strokeLinecap="round"
            stroke={`url(#r${id})`} strokeDasharray={C} strokeDashoffset={C * (1 - shown)} />
        </svg>
        <div className="ring-center">
          <div><b>{display ?? Math.round(value)}</b><small>{done ? '✓ fait' : unit}</small></div>
        </div>
      </div>
      <span className="ring-label">{label}</span>
    </button>
  )
}
