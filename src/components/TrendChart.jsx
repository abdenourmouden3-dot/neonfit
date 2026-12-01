// Petite courbe néon animée (progression d'un exercice, mini-graphiques).
import { useId } from 'react'

export default function TrendChart({ points, color = '#ff2bd6', height = 160, mini = false, format = (v) => Math.round(v) }) {
  const id = useId().replace(/:/g, '')
  if (points.length < 2) return mini ? null : <p className="empty">Fais cet exercice au moins 2 fois pour voir ta courbe ✨</p>
  const W = 340, H = height
  const P = mini ? { l: 2, r: 2, t: 4, b: 4 } : { l: 34, r: 12, t: 14, b: 22 }
  const vals = points.map((p) => p.v)
  const min = Math.min(...vals), max = Math.max(...vals)
  const pad = (max - min) * 0.15 || 1
  const lo = min - pad, hi = max + pad
  const x = (i) => P.l + (i / (points.length - 1)) * (W - P.l - P.r)
  const y = (v) => P.t + (1 - (v - lo) / (hi - lo)) * (H - P.t - P.b)
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ')
  const area = `${d} L${x(points.length - 1)} ${H - P.b} L${x(0)} ${H - P.b} Z`
  const best = Math.max(...vals)

  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} style={{ height: mini ? 38 : height }} preserveAspectRatio={mini ? 'none' : undefined}>
      <defs>
        <linearGradient id={`a${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".35" /><stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {!mini && [lo + pad, hi - pad].map((v) => (
        <g key={v}>
          <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,.07)" />
          <text x={P.l - 6} y={y(v) + 4} textAnchor="end" fontSize="10" fill="#5f5885">{format(v)}</text>
        </g>
      ))}
      <path d={area} fill={`url(#a${id})`} className="pt" />
      <path d={d} fill="none" stroke={color} strokeWidth={mini ? 2.5 : 3.5} strokeLinecap="round" strokeLinejoin="round"
        pathLength="1" className="draw" style={{ '--len': 1, filter: `drop-shadow(0 0 6px ${color})` }} vectorEffect={mini ? 'non-scaling-stroke' : undefined} />
      {!mini && points.map((p, i) => (
        <circle key={i} className="pt" cx={x(i)} cy={y(p.v)} r={p.v === best ? 5 : 3}
          fill={p.v === best ? '#ffe14d' : color} style={{ animationDelay: `${0.3 + i * 0.03}s` }} />
      ))}
    </svg>
  )
}
