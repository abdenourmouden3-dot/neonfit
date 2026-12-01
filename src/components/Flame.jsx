// Flamme de série : elle grandit avec le nombre de jours consécutifs.
export default function Flame({ days, lit = true }) {
  const scale = 0.7 + Math.min(days, 30) / 30 * 0.55
  return (
    <div className={`flame ${days === 0 ? 'off' : ''}`}>
      <svg viewBox="0 0 64 72" style={{ transform: `scale(${scale})`, transformOrigin: '50% 95%', transition: 'transform 1s' }}>
        <defs>
          <linearGradient id="flameG" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#ff2bd6" />
            <stop offset=".5" stopColor="#ff7a18" />
            <stop offset="1" stopColor="#ffe14d" />
          </linearGradient>
        </defs>
        <path className="f-outer" fill="url(#flameG)" style={{ filter: 'drop-shadow(0 0 8px rgba(255,122,24,.8))' }}
          d="M32 2c6 14 26 24 26 44a26 26 0 0 1-52 0c0-12 6-18 11-24 1 8 5 12 9 13-2-12 0-24 6-33z" />
        <path className="f-inner" fill="#fff3c4" opacity={lit ? 0.9 : 0.5}
          d="M32 34c4 7 12 11 12 21a12 12 0 0 1-24 0c0-7 5-12 12-21z" />
      </svg>
      <b>{days}</b>
    </div>
  )
}
