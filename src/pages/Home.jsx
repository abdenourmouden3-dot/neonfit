// Écran d'accueil "tableau de bord de jeu".
import { useState } from 'react'
import { GlassWater, Utensils, Dumbbell, Scale, ChevronRight, Moon, Rocket, Zap } from 'lucide-react'
import { badgeIcon } from '../components/badgeIcons.js'
import { useStore } from '../store.jsx'
import { vibrate } from '../components/Fx.jsx'
import Avatar, { auraColor } from '../components/Avatar.jsx'
import Ring from '../components/Ring.jsx'
import Flame from '../components/Flame.jsx'
import WeightSheet from '../components/WeightSheet.jsx'
import { today, longDate, weekDays, diffDays } from '../lib/dates.js'
import { getDay, dayTotals, stageOf, nextBadge } from '../lib/calc.js'
import { quoteOfDay } from '../data/quotes.js'

export default function Home({ go }) {
  const s = useStore()
  const { state, targets, level, into, need, pct, xp, streak } = s
  const p = state.profile
  const t = today()
  const day = getDay(state, t)
  const tot = dayTotals(day)
  const stage = stageOf(level)
  const week = weekDays(t)
  const sessions = week.filter((k) => state.days[k]?.workout).length
  const nb = nextBadge(s.badges)
  const NbIcon = nb ? badgeIcon(nb.icon) : null
  const [weighOpen, setWeighOpen] = useState(false)
  const untilStart = diffDays(p.startDate, t)

  const addWater = () => { vibrate(12); s.setWater(t, (day.water || 0) + 250) }

  const hour = new Date().getHours()
  const hello = hour < 6 ? 'Encore debout' : hour < 12 ? 'Bonjour' : hour < 18 ? 'Salut' : 'Bonsoir'

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="muted small" style={{ textTransform: 'capitalize' }}>{longDate(t)}</p>
          <h1>{hello}{p.name ? `, ${p.name}` : ''} <span>⚡</span></h1>
        </div>
        <SyncDot />
      </div>

      {untilStart > 0 && (
        <div className="info"><Rocket size={20} style={{ flex: 'none' }} />
          <span>Ton régime commence {untilStart === 1 ? 'demain' : `dans ${untilStart} jours`}. Tu peux déjà explorer l'app et faire ta première pesée !</span>
        </div>
      )}

      {/* Avatar + niveau */}
      <div className="card glow hero" style={{ '--aura': auraColor(stage.index) }}>
        <div className="hero-avatar"><Avatar stage={stage.index} happy={streak.activeToday} /></div>
        <div className="col" style={{ gap: 8 }}>
          <div className="row" style={{ gap: 8 }}>
            <span className="lvl-pill"><Zap size={13} /> NIV. {level}</span>
            <span className="small muted">{stage.name}</span>
          </div>
          <div className="xpbar"><i style={{ width: `${pct * 100}%` }} /></div>
          <div className="row between tiny muted">
            <span>{into} / {need} XP</span><span>{xp} XP au total</span>
          </div>
          <p className="small" style={{ color: '#d9d2ff' }}>{stage.desc}</p>
          {stage.next && <p className="tiny dim">Prochaine évolution : {stage.next.name} au niveau {stage.next.min}</p>}
        </div>
      </div>

      {/* Anneaux du jour */}
      <div className="card">
        <div className="card-title"><h3>Aujourd'hui</h3><span className="small muted">{tot.kcal} / {targets.kcal} kcal</span></div>
        <div className="rings">
          <Ring label="Calories" value={tot.kcal} goal={targets.kcal} colors={['#ff7a18', '#ff2bd6']}
            display={Math.max(0, targets.kcal - tot.kcal)} unit="restantes" onClick={() => go('repas')} />
          <Ring label="Protéines" value={tot.p} goal={targets.protein} colors={['#00e5ff', '#8b5cf6']}
            display={`${tot.p}`} unit={`/ ${targets.protein} g`} onClick={() => go('repas')} />
          <Ring label="Eau" value={day.water || 0} goal={p.waterGoal} colors={['#00e5ff', '#3d7bff']}
            display={((day.water || 0) / 1000).toFixed(1).replace('.', ',')} unit={`/ ${(p.waterGoal / 1000).toString().replace('.', ',')} L`} onClick={addWater} />
          <Ring label="Sport" value={sessions} goal={p.gymPerWeek} colors={['#b6ff3b', '#22f5a0']}
            display={`${sessions}/${p.gymPerWeek}`} unit="semaine" onClick={() => go('sport')} />
        </div>
      </div>

      {/* Actions rapides */}
      <div className="quick">
        <button onClick={addWater}><span className="qi" style={{ background: 'var(--g-water)', color: '#031421' }}><GlassWater size={20} /></span>+250 ml</button>
        <button onClick={() => go('repas', 'ajout')}><span className="qi" style={{ background: 'var(--g-kcal)', color: '#1a0612' }}><Utensils size={20} /></span>Repas</button>
        <button onClick={() => go('sport', 'carnet', t)}><span className="qi" style={{ background: 'var(--g-sport)', color: '#0b1a03' }}><Dumbbell size={20} /></span>Séance</button>
        <button onClick={() => setWeighOpen(true)}><span className="qi" style={{ background: 'var(--g-prot)', color: '#fff' }}><Scale size={20} /></span>Pesée</button>
      </div>

      {/* Série */}
      <div className="card streak">
        <Flame days={streak.current} lit={streak.activeToday} />
        <div className="grow">
          <h2>{streak.current} jour{streak.current > 1 ? 's' : ''} de suite</h2>
          <p className="small muted">
            {streak.activeToday
              ? 'Flamme nourrie pour aujourd\'hui. Reviens demain !'
              : streak.current > 0 ? 'Note un repas ou une séance pour garder ta flamme 🔥' : 'Note un repas pour allumer ta flamme.'}
          </p>
          <p className="tiny dim">Record : {streak.best} jours</p>
        </div>
      </div>

      {/* Prochain badge */}
      {nb && (
        <button className="card row" style={{ textAlign: 'left', width: '100%' }} onClick={() => go('plus', 'badges')}>
          <div className="badge" style={{ padding: 0, border: 0, background: 'none' }}>
            <div className="bi"><NbIcon size={24} /></div>
          </div>
          <div className="grow col" style={{ gap: 6 }}>
            <div className="row between"><span className="small muted">Prochain badge</span><span className="tiny muted">{Math.floor(nb.value)}/{nb.goal}</span></div>
            <b>{nb.name}</b>
            <div className="bar"><i style={{ width: `${nb.pct * 100}%`, background: 'var(--g-fire)' }} /></div>
          </div>
          <ChevronRight className="dim" />
        </button>
      )}

      {/* Phrase du jour */}
      <div className="card">
        <h3 style={{ marginBottom: 10 }}>Phrase du jour</h3>
        <p className="quote">{quoteOfDay()}</p>
      </div>

      {/* Sommeil rapide */}
      <button className="card row" style={{ width: '100%', textAlign: 'left' }} onClick={() => go('corps', 'sommeil')}>
        <span className="qi icon-btn" style={{ background: 'rgba(139,92,246,.2)' }}><Moon size={20} color="#b9a4ff" /></span>
        <div className="grow">
          <b>Sommeil</b>
          <p className="small muted">{day.sleep ? `${String(day.sleep).replace('.', ',')} h cette nuit` : 'Combien d\'heures as-tu dormi ?'}</p>
        </div>
        <ChevronRight className="dim" />
      </button>

      <WeightSheet open={weighOpen} onClose={() => setWeighOpen(false)} />
    </div>
  )
}

function SyncDot() {
  const { user, cloudEnabled, online } = useStore()
  if (!cloudEnabled) return <span className="sync"><i /> local</span>
  if (!user) return <a className="sync" href="#plus/compte"><i className="off" /> non connecté</a>
  return <span className="sync"><i className={online ? 'ok' : 'off'} /> {online ? 'synchro' : 'hors ligne'}</span>
}
