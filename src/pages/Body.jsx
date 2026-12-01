// Corps : poids (graphique + moyenne 7 jours + IMC), eau, sommeil.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Plus, Minus, Scale, AlertTriangle, Trash2, Moon, GlassWater } from 'lucide-react'
import { useStore } from '../store.jsx'
import { vibrate } from '../components/Fx.jsx'
import WeightSheet from '../components/WeightSheet.jsx'
import { today, addDays, shortDate } from '../lib/dates.js'
import { weightStats, sortedWeights, avgWindow, bmiLabel, getDay } from '../lib/calc.js'

const fr = (n, d = 1) => (n == null ? '—' : Number(n).toFixed(d).replace('.', ','))

export default function Body({ sub }) {
  const s = useStore()
  const p = s.state.profile
  const ws = weightStats(s.state)
  const [open, setOpen] = useState(false)
  const sleepRef = useRef(null)

  useEffect(() => { if (sub === 'sommeil') sleepRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }, [sub])

  return (
    <div className="page">
      <div className="page-head">
        <h1>Ton <span>corps</span></h1>
        <button className="btn sm violet" onClick={() => setOpen(true)}><Scale size={16} /> Pesée</button>
      </div>

      <div className="card glow">
        <div className="row between" style={{ alignItems: 'flex-end' }}>
          <div>
            <h3>Poids actuel</h3>
            <span className="report-num grad-violet">{fr(ws.cur)}</span><span className="muted"> kg</span>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className={`report-num ${ws.lost >= 0 ? 'grad-lime' : ''}`} style={{ fontSize: 24 }}>
              {ws.lost >= 0 ? '−' : '+'}{fr(Math.abs(ws.lost))}
            </span>
            <p className="tiny muted">kg depuis le début</p>
          </div>
        </div>
        {p.goalWeight > 0 && (
          <>
            <div className="xpbar" style={{ marginTop: 14 }}><i style={{ width: `${ws.progress * 100}%`, background: 'var(--g-sport)', boxShadow: '0 0 14px rgba(182,255,59,.6)' }} /></div>
            <div className="row between tiny muted" style={{ marginTop: 6 }}>
              <span>{fr(p.startWeight)} kg</span>
              <span>{ws.toGoal > 0 ? `encore ${fr(ws.toGoal)} kg` : 'objectif atteint 🏆'}</span>
              <span>{fr(p.goalWeight)} kg</span>
            </div>
          </>
        )}
      </div>

      <div className="grid3">
        <div className="stat"><b>{fr(ws.avg7)}</b><span>moy. 7 jours</span></div>
        <div className="stat"><b>{fr(ws.bmi)}</b><span>IMC • {bmiLabel(ws.bmi)}</span></div>
        <div className="stat"><b>{ws.rates[0] == null ? '—' : `${fr(-ws.rates[0] * 100)} %`}</b><span>sur 7 jours</span></div>
      </div>

      {ws.tooFast && (
        <div className="warn">
          <AlertTriangle size={20} style={{ flex: 'none' }} />
          <span>Tu perds plus de <b>1 % de ton poids par semaine</b> depuis plusieurs semaines. C'est trop rapide :
            tu risques de perdre du muscle et de te fatiguer. <b>Mange un peu plus</b> (≈ +150 à 250 kcal/jour, par exemple
            une portion de féculents en plus).</span>
        </div>
      )}

      <WeightChart />

      <WaterCard />
      <div ref={sleepRef}><SleepCard /></div>

      <WeightList />

      <WeightSheet open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

// ---------- Graphique animé ----------
function WeightChart() {
  const { state } = useStore()
  const [range, setRange] = useState(30)
  const all = sortedWeights(state)
  const t = today()
  const data = useMemo(() => {
    const from = range ? addDays(t, -range) : '0000'
    return all.filter((w) => w.date >= from).map((w) => ({ ...w, avg: avgWindow(all, w.date) }))
  }, [all, range, t])

  const W = 340, H = 200, P = { l: 34, r: 10, t: 12, b: 24 }
  const goal = state.profile.goalWeight

  let content
  if (data.length < 2) {
    content = <p className="empty">Fais au moins 2 pesées pour voir ta courbe apparaître ✨</p>
  } else {
    const vals = data.flatMap((d) => [d.kg, d.avg])
    const min = Math.floor(Math.min(...vals) - 1)
    const max = Math.ceil(Math.max(...vals) + 1)
    const t0 = new Date(data[0].date).getTime()
    const t1 = new Date(data[data.length - 1].date).getTime()
    const x = (d) => P.l + ((new Date(d).getTime() - t0) / Math.max(1, t1 - t0)) * (W - P.l - P.r)
    const y = (v) => P.t + (1 - (v - min) / (max - min)) * (H - P.t - P.b)
    const line = (key) => data.map((d, i) => `${i ? 'L' : 'M'}${x(d.date).toFixed(1)} ${y(d[key]).toFixed(1)}`).join(' ')
    const area = `${line('avg')} L${x(data[data.length - 1].date)} ${H - P.b} L${x(data[0].date)} ${H - P.b} Z`
    const ticks = [min, (min + max) / 2, max]

    content = (
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} key={range + '-' + data.length}>
        <defs>
          <linearGradient id="wArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff2bd6" stopOpacity=".35" />
            <stop offset="1" stopColor="#ff2bd6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8b5cf6" /><stop offset=".5" stopColor="#ff2bd6" /><stop offset="1" stopColor="#ff7a18" />
          </linearGradient>
        </defs>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,.07)" />
            <text x={P.l - 6} y={y(v) + 4} textAnchor="end" fontSize="10" fill="#5f5885">{Math.round(v)}</text>
          </g>
        ))}
        {goal >= min && goal <= max && (
          <g>
            <line x1={P.l} x2={W - P.r} y1={y(goal)} y2={y(goal)} stroke="#b6ff3b" strokeDasharray="4 4" opacity=".7" />
            <text x={W - P.r} y={y(goal) - 4} textAnchor="end" fontSize="10" fill="#b6ff3b">objectif</text>
          </g>
        )}
        <path d={area} fill="url(#wArea)" className="pt" />
        <path d={line('kg')} fill="none" stroke="rgba(0,229,255,.45)" strokeWidth="1.5" pathLength="1" className="draw" style={{ '--len': 1 }} />
        <path d={line('avg')} fill="none" stroke="url(#wLine)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
          pathLength="1" className="draw" style={{ '--len': 1, filter: 'drop-shadow(0 0 6px rgba(255,43,214,.7))' }} />
        {data.map((d, i) => (
          <circle key={d.date} className="pt" cx={x(d.date)} cy={y(d.kg)} r="3" fill="#00e5ff" style={{ animationDelay: `${0.3 + i * 0.02}s` }} />
        ))}
        <text x={P.l} y={H - 6} fontSize="10" fill="#5f5885">{shortDate(data[0].date)}</text>
        <text x={W - P.r} y={H - 6} fontSize="10" fill="#5f5885" textAnchor="end">{shortDate(data[data.length - 1].date)}</text>
      </svg>
    )
  }

  return (
    <div className="card">
      <div className="card-title">
        <h3>Évolution</h3>
        <div className="chips">
          {[[30, '30 j'], [90, '90 j'], [0, 'Tout']].map(([v, l]) => (
            <button key={v} className={`chip ${range === v ? 'on' : ''}`} style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => setRange(v)}>{l}</button>
          ))}
        </div>
      </div>
      {content}
      {data.length >= 2 && (
        <div className="row small muted" style={{ gap: 14, marginTop: 6 }}>
          <span><i className="dot" style={{ background: '#00e5ff' }} />pesées</span>
          <span><i className="dot" style={{ background: '#ff2bd6' }} />moyenne 7 jours</span>
        </div>
      )}
    </div>
  )
}

function WeightList() {
  const { state, removeWeight } = useStore()
  const ws = sortedWeights(state).reverse()
  if (!ws.length) return null
  return (
    <div className="card">
      <h3 style={{ marginBottom: 6 }}>Pesées</h3>
      <div className="list">
        {ws.slice(0, 20).map((w, i) => {
          const prev = ws[i + 1]
          const d = prev ? +(w.kg - prev.kg).toFixed(1) : null
          return (
            <div key={w.date} className="item">
              <div className="grow"><b className="num">{fr(w.kg)} kg</b> <span className="small muted">• {shortDate(w.date)}</span></div>
              {d != null && <span className="small" style={{ color: d <= 0 ? 'var(--lime)' : 'var(--orange)' }}>{d > 0 ? '+' : ''}{fr(d)}</span>}
              <button className="icon-btn sm" onClick={() => removeWeight(w.date)} aria-label="Supprimer la pesée"><Trash2 size={15} /></button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------- Eau ----------
function WaterCard() {
  const s = useStore()
  const t = today()
  const water = getDay(s.state, t).water || 0
  const goal = s.state.profile.waterGoal
  const pct = Math.min(1, water / goal)
  const set = (ml) => { vibrate(12); s.setWater(t, ml) }
  const level = 120 - pct * 100

  return (
    <div className="card">
      <div className="row" style={{ gap: 16 }}>
        <div className="glass">
          <svg viewBox="0 0 92 130">
            <defs>
              <clipPath id="glassClip"><path d="M10 8 L82 8 L74 122 Q73 126 69 126 L23 126 Q19 126 18 122 Z" /></clipPath>
              <linearGradient id="waterG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#00e5ff" /><stop offset="1" stopColor="#3d7bff" /></linearGradient>
            </defs>
            <g clipPath="url(#glassClip)">
              <g style={{ transform: `translateY(${level}px)`, transition: 'transform 1s cubic-bezier(.2,.8,.2,1)' }}>
                <path className="wave" fill="url(#waterG)" d="M0 6 Q20 0 40 6 T80 6 T120 6 T160 6 T200 6 V200 H0 Z" />
              </g>
            </g>
            <path d="M10 8 L82 8 L74 122 Q73 126 69 126 L23 126 Q19 126 18 122 Z" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2.5" />
          </svg>
        </div>
        <div className="grow col" style={{ gap: 8 }}>
          <h3><GlassWater size={14} style={{ verticalAlign: -2 }} /> Eau aujourd'hui</h3>
          <div><span className="report-num grad-cyan">{fr(water / 1000)}</span><span className="muted"> / {fr(goal / 1000)} L</span></div>
          <p className="small muted">{Math.floor(water / 250)} verre{water >= 500 ? 's' : ''} de 25 cl</p>
          <div className="row" style={{ gap: 8 }}>
            <button className="icon-btn" onClick={() => set(Math.max(0, water - 250))} aria-label="Retirer un verre"><Minus size={18} /></button>
            <button className="btn cyan grow" style={{ padding: '0 10px' }} onClick={() => set(water + 250)}><Plus size={18} /> 250 ml</button>
            <button className="btn sm" onClick={() => set(water + 500)}>+500</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ---------- Sommeil ----------
function SleepCard() {
  const s = useStore()
  const t = today()
  const goal = s.state.profile.sleepGoal
  const cur = getDay(s.state, t).sleep
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)).map((k) => ({ k, h: s.state.days[k]?.sleep || 0 }))
  const set = (h) => { vibrate(8); s.setSleep(t, Math.max(0, Math.min(14, +h.toFixed(1)))) }
  const v = cur ?? goal

  return (
    <div className="card">
      <h3 style={{ marginBottom: 10 }}><Moon size={14} style={{ verticalAlign: -2 }} /> Sommeil de cette nuit</h3>
      <div className="stepper" style={{ justifyContent: 'space-between' }}>
        <button className="icon-btn" onClick={() => set(v - 0.5)} aria-label="Moins 30 min"><Minus /></button>
        <div className="center">
          <div className="v" style={{ color: cur == null ? 'var(--dim)' : v >= goal ? '#b9a4ff' : 'var(--text)' }}>{fr(v)} h</div>
          <p className="tiny muted">{cur == null ? 'pas encore noté' : v >= goal ? 'nuit réparatrice ✓ (+10 XP)' : `objectif ${goal} h`}</p>
        </div>
        <button className="icon-btn" onClick={() => set(v + 0.5)} aria-label="Plus 30 min"><Plus /></button>
      </div>
      {cur == null && <button className="btn violet block" style={{ marginTop: 12 }} onClick={() => set(goal)}>Valider {goal} h</button>}
      <div className="row" style={{ alignItems: 'flex-end', gap: 6, height: 70, marginTop: 14 }}>
        {last7.map(({ k, h }) => (
          <div key={k} className="grow col" style={{ alignItems: 'center', gap: 4 }}>
            <div style={{
              width: '100%', maxWidth: 26, height: `${Math.max(4, (h / 12) * 50)}px`, borderRadius: 8,
              background: h >= goal ? 'var(--g-prot)' : h ? 'rgba(139,92,246,.35)' : 'rgba(255,255,255,.06)', transition: 'height .6s',
            }} />
            <span className="tiny dim">{shortDate(k).split(' ')[0]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
