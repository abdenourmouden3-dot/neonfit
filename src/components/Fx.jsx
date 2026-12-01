// Effets de "récompense" : confettis, vibrations, notifications, "+XP" flottants,
// et l'écran de passage de niveau. Accessibles partout via useFx().
import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Sparkles } from 'lucide-react'
import Avatar from './Avatar.jsx'

const FxCtx = createContext(null)
export const useFx = () => useContext(FxCtx)

export const vibrate = (pattern = 15) => { try { navigator.vibrate?.(pattern) } catch { /* non supporté */ } }

/** Petit moteur de confettis sur <canvas> (sans librairie). */
function launchConfetti(power = 1) {
  const canvas = document.createElement('canvas')
  canvas.className = 'confetti'
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const W = (canvas.width = innerWidth * dpr)
  const H = (canvas.height = innerHeight * dpr)
  const colors = ['#ff2bd6', '#ff7a18', '#ffe14d', '#00e5ff', '#b6ff3b', '#8b5cf6']
  const N = Math.round(140 * power)
  const parts = Array.from({ length: N }, (_, i) => {
    const fromLeft = i % 2 === 0
    const angle = (fromLeft ? -60 : -120) + (Math.random() - 0.5) * 50
    const speed = (14 + Math.random() * 14) * dpr
    return {
      x: fromLeft ? 0 : W, y: H * 0.75,
      vx: Math.cos((angle * Math.PI) / 180) * speed,
      vy: Math.sin((angle * Math.PI) / 180) * speed,
      w: (6 + Math.random() * 6) * dpr, h: (3 + Math.random() * 5) * dpr,
      rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
      color: colors[i % colors.length], life: 0,
    }
  })
  let frame = 0
  const tick = () => {
    frame++
    ctx.clearRect(0, 0, W, H)
    for (const p of parts) {
      p.vy += 0.45 * dpr; p.vx *= 0.985; p.vy *= 0.985
      p.x += p.vx; p.y += p.vy; p.rot += p.vr
      ctx.save()
      ctx.translate(p.x, p.y); ctx.rotate(p.rot)
      ctx.globalAlpha = Math.max(0, 1 - frame / 160)
      ctx.fillStyle = p.color
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 2)))
      ctx.restore()
    }
    if (frame < 160) requestAnimationFrame(tick)
    else canvas.remove()
  }
  requestAnimationFrame(tick)
}

export function FxProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [floats, setFloats] = useState([])
  const [levelUp, setLevelUp] = useState(null)
  const n = useRef(0)

  const toast = useCallback((text, sub, Icon = Sparkles) => {
    const id = ++n.current
    setToasts((t) => [...t.slice(-2), { id, text, sub, Icon }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3700)
  }, [])

  const xp = useCallback((amount) => {
    const id = ++n.current
    setFloats((f) => [...f, { id, amount }])
    setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 1500)
  }, [])

  const celebrate = useCallback((power = 1) => {
    launchConfetti(power)
    vibrate([30, 40, 60])
  }, [])

  const showLevelUp = useCallback((info) => {
    setLevelUp(info)
    launchConfetti(1.6)
    vibrate([60, 50, 60, 50, 140])
  }, [])

  return (
    <FxCtx.Provider value={{ toast, xp, celebrate, showLevelUp }}>
      {children}
      {createPortal(
        <>
          <div className="toasts">
            {toasts.map(({ id, text, sub, Icon }) => (
              <div key={id} className="toast">
                <div className="ti"><Icon size={22} /></div>
                <div><b>{text}</b>{sub && <div className="small muted">{sub}</div>}</div>
              </div>
            ))}
          </div>
          {floats.map(({ id, amount }) => <div key={id} className="xp-float">+{amount} XP</div>)}
          {levelUp && (
            <div className="levelup" onClick={() => setLevelUp(null)}>
              <div className="levelup-card">
                <div style={{ width: 180, height: 180, margin: '0 auto' }}><Avatar stage={levelUp.stage} /></div>
                <p className="muted" style={{ letterSpacing: '.2em', fontWeight: 700 }}>NIVEAU SUPÉRIEUR</p>
                <div className="big">{levelUp.level}</div>
                {levelUp.evolved
                  ? <p style={{ marginTop: 10, fontSize: 18 }}>Ton avatar évolue : <b className="grad-fire">{levelUp.stageName}</b> !</p>
                  : <p style={{ marginTop: 10 }} className="muted">Continue comme ça, la flamme grandit 🔥</p>}
                <button className="btn primary" style={{ marginTop: 22 }}>Trop bien !</button>
              </div>
            </div>
          )}
        </>,
        document.body,
      )}
    </FxCtx.Provider>
  )
}
