// L'avatar : une créature-flamme qui évolue selon ton niveau.
// Stade 0 Étincelle → 1 Braise → 2 Flamme (petits bras) → 3 Brasier (anneau)
// → 4 Phénix (ailes) → 5 Supernova (couronne + rayons).
import { useId } from 'react'

const PALETTES = [
  ['#ffe14d', '#ff9a3c'],
  ['#ffb347', '#ff3d6e'],
  ['#ff7a18', '#ff2bd6'],
  ['#ff2bd6', '#8b5cf6'],
  ['#00e5ff', '#ff2bd6'],
  ['#b6ff3b', '#00e5ff'],
]
export const auraColor = (stage) => PALETTES[stage][1] + '88'

export default function Avatar({ stage = 0, happy = true, size = '100%' }) {
  const id = useId().replace(/:/g, '')
  const [c1, c2] = PALETTES[stage]
  const r = [34, 37, 40, 43, 45, 47][stage]
  const tip = [6, 16, 30, 38, 44, 50][stage]
  const cy = 124
  const top = cy - r - tip

  // Corps en forme de flamme : bas arrondi, pointe en haut.
  const body = `M100 ${top}
    C ${100 + r * 0.45} ${cy - r - tip * 0.45} ${100 + r} ${cy - r * 0.55} ${100 + r} ${cy}
    A ${r} ${r} 0 0 1 ${100 - r} ${cy}
    C ${100 - r} ${cy - r * 0.55} ${100 - r * 0.45} ${cy - r - tip * 0.45} 100 ${top} Z`

  const eyeY = cy - 4
  const eyeDx = r * 0.36
  const sparks = 2 + stage * 2

  return (
    <svg className="avatar" viewBox="0 0 200 200" style={{ width: size, height: size }} aria-label={`Avatar stade ${stage + 1}`}>
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={c2} />
          <stop offset="1" stopColor={c1} />
        </linearGradient>
        <radialGradient id={`c${id}`} cx=".5" cy=".6" r=".5">
          <stop offset="0" stopColor="#fff" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <filter id={`g${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Rayons de Supernova */}
      {stage >= 5 && (
        <g className="rays" opacity=".5">
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x="98" y="20" width="4" height="26" rx="2" fill={i % 2 ? c1 : c2}
              transform={`rotate(${i * 30} 100 110)`} />
          ))}
        </g>
      )}

      {/* Étincelles qui montent */}
      {Array.from({ length: sparks }, (_, i) => (
        <circle key={i} className="spark" cx={60 + ((i * 37) % 80)} cy={150 - (i % 3) * 10} r={1.5 + (i % 3)}
          fill={i % 2 ? c1 : c2} style={{ animationDelay: `${(i * 0.45) % 2.8}s` }} />
      ))}

      <g className="float">
        {/* Ailes de Phénix */}
        {stage >= 4 && (
          <g filter={`url(#g${id})`} opacity=".9">
            <path className="wingL" fill={`url(#b${id})`}
              d={`M${100 - r + 6} ${cy - 6} C ${40} ${cy - 50} ${18} ${cy - 30} ${14} ${cy - 54} C ${30} ${cy - 8} ${36} ${cy + 6} ${100 - r + 6} ${cy + 14} Z`} />
            <path className="wingR" fill={`url(#b${id})`}
              d={`M${100 + r - 6} ${cy - 6} C ${160} ${cy - 50} ${182} ${cy - 30} ${186} ${cy - 54} C ${170} ${cy - 8} ${164} ${cy + 6} ${100 + r - 6} ${cy + 14} Z`} />
          </g>
        )}

        {/* Anneau d'énergie */}
        {stage >= 3 && (
          <g className="orbit">
            <ellipse cx="100" cy="118" rx={r + 20} ry="12" fill="none" stroke={c1} strokeWidth="2.5" opacity=".7"
              transform="rotate(-18 100 118)" strokeDasharray="8 10" />
          </g>
        )}

        <g className="flick">
          <path d={body} fill={`url(#b${id})`} filter={`url(#g${id})`} />
          <ellipse cx="100" cy={cy + 8} rx={r * 0.6} ry={r * 0.55} fill={`url(#c${id})`} />
        </g>

        {/* Petits bras musclés */}
        {stage >= 2 && (
          <g stroke={c2} strokeWidth="7" strokeLinecap="round" fill="none">
            <path d={`M${100 - r + 2} ${cy + 10} q -14 -2 -14 -16`} />
            <path d={`M${100 + r - 2} ${cy + 10} q 14 -2 14 -16`} />
            <circle cx={100 - r - 12} cy={cy - 8} r="5" fill={c2} stroke="none" />
            <circle cx={100 + r + 12} cy={cy - 8} r="5" fill={c2} stroke="none" />
          </g>
        )}

        {/* Visage */}
        <g>
          <g className="blink">
            <ellipse cx={100 - eyeDx} cy={eyeY} rx="7" ry="8.5" fill="#fff" />
            <ellipse cx={100 + eyeDx} cy={eyeY} rx="7" ry="8.5" fill="#fff" />
            <circle cx={100 - eyeDx + 1.5} cy={eyeY + 1.5} r="4" fill="#1a0b2e" />
            <circle cx={100 + eyeDx + 1.5} cy={eyeY + 1.5} r="4" fill="#1a0b2e" />
            <circle cx={100 - eyeDx + 3} cy={eyeY - 1} r="1.4" fill="#fff" />
            <circle cx={100 + eyeDx + 3} cy={eyeY - 1} r="1.4" fill="#fff" />
          </g>
          {stage >= 2 && (
            <g stroke="#1a0b2e" strokeWidth="2.5" strokeLinecap="round">
              <line x1={100 - eyeDx - 7} y1={eyeY - 13} x2={100 - eyeDx + 5} y2={eyeY - 10} />
              <line x1={100 + eyeDx + 7} y1={eyeY - 13} x2={100 + eyeDx - 5} y2={eyeY - 10} />
            </g>
          )}
          <ellipse cx={100 - eyeDx - 6} cy={eyeY + 12} rx="5" ry="3" fill="#ff2b6e" opacity=".45" />
          <ellipse cx={100 + eyeDx + 6} cy={eyeY + 12} rx="5" ry="3" fill="#ff2b6e" opacity=".45" />
          {happy
            ? <path d={`M${92} ${eyeY + 13} q 8 9 16 0`} stroke="#1a0b2e" strokeWidth="3" fill="#1a0b2e" strokeLinecap="round" />
            : <path d={`M${93} ${eyeY + 16} h 14`} stroke="#1a0b2e" strokeWidth="3" strokeLinecap="round" />}
        </g>

        {/* Couronne de Supernova */}
        {stage >= 5 && (
          <path d={`M84 ${top + 4} l4 -16 l7 9 l5 -13 l5 13 l7 -9 l4 16 z`} fill="#ffe14d"
            stroke="#ff7a18" strokeWidth="1.5" filter={`url(#g${id})`} />
        )}
      </g>

      {/* Ombre au sol */}
      <ellipse cx="100" cy="186" rx={r * 0.8} ry="5" fill={c2} opacity=".25" />
    </svg>
  )
}
