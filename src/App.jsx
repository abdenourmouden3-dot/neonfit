// Structure générale : navigation par onglets en bas + "surveillant de jeu"
// qui déclenche les récompenses (XP, objectifs, badges, niveaux).
import { useEffect, useRef, useState } from 'react'
import { Home as HomeIcon, Utensils, Dumbbell, Activity, LayoutGrid, Beef, Droplets, Award } from 'lucide-react'
import { useStore } from './store.jsx'
import { useFx } from './components/Fx.jsx'
import { today } from './lib/dates.js'
import { getDay, dayTotals, stageOf, XP } from './lib/calc.js'
import Home from './pages/Home.jsx'
import Food from './pages/Food.jsx'
import Sport from './pages/Sport.jsx'
import Body from './pages/Body.jsx'
import More from './pages/More.jsx'

const TABS = [
  { id: 'accueil', label: 'Accueil', Icon: HomeIcon, Page: Home },
  { id: 'repas', label: 'Repas', Icon: Utensils, Page: Food },
  { id: 'sport', label: 'Sport', Icon: Dumbbell, Page: Sport },
  { id: 'corps', label: 'Corps', Icon: Activity, Page: Body },
  { id: 'plus', label: 'Plus', Icon: LayoutGrid, Page: More },
]

// Navigation simple par "hash" (#repas, #sport/bilan…) → le bouton retour du téléphone marche.
function useHashRoute() {
  const read = () => {
    const [tab = 'accueil', sub = '', ...rest] = decodeURIComponent(window.location.hash.replace('#', '')).split('/')
    return { tab: TABS.some((t) => t.id === tab) ? tab : 'accueil', sub, param: rest.join('/') }
  }
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo({ top: 0 }) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const go = (tab, sub = '', param = '') => { window.location.hash = [tab, sub, param].filter(Boolean).join('/') }
  return [route, go]
}

/** Observe les données et déclenche confettis / toasts au bon moment. */
function GameWatcher() {
  const s = useStore()
  const fx = useFx()
  const prev = useRef(null)
  const ready = useRef(false)

  // On ne fête rien pendant le chargement initial.
  useEffect(() => { const t = setTimeout(() => { ready.current = true }, 2500); return () => clearTimeout(t) }, [])

  const day = getDay(s.state, today())
  const tot = dayTotals(day)
  const goals = {
    protein: tot.p >= s.targets.protein,
    water: (day.water || 0) >= s.state.profile.waterGoal,
    workout: !!day.workout,
  }

  useEffect(() => {
    const p = prev.current
    prev.current = { xp: s.xp, goals }
    if (!p || !ready.current) return
    const gain = s.xp - p.xp
    if (gain > 0 && gain <= 400) fx.xp(gain)
    if (goals.protein && !p.goals.protein) { fx.celebrate(); fx.toast('Objectif protéines atteint !', `+${XP.protein} XP • tes muscles disent merci`, Beef) }
    if (goals.water && !p.goals.water) { fx.celebrate(0.8); fx.toast("Objectif d'eau atteint !", `+${XP.waterGoal} XP • hydraté comme un champion`, Droplets) }
    if (goals.workout && !p.goals.workout) { fx.celebrate(); fx.toast('Séance validée !', `+${XP.workout} XP • la salle te remercie`, Dumbbell) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.xp, goals.protein, goals.water, goals.workout])

  // Niveaux et badges : comparés à ce qui a déjà été "vu" (synchronisé entre appareils).
  const badgeKey = s.badges.filter((b) => b.unlocked).map((b) => b.id).join(',')
  useEffect(() => {
    if (!s.authReady || !s.synced) return
    const seen = s.state.seen
    const patch = {}
    if (s.level > seen.level) {
      if (ready.current) {
        const before = stageOf(seen.level), after = stageOf(s.level)
        fx.showLevelUp({ level: s.level, stage: after.index, evolved: after.index > before.index, stageName: after.name })
      }
      patch.level = s.level
    }
    const newly = s.badges.filter((b) => b.unlocked && !seen.badges.includes(b.id))
    if (newly.length) {
      if (ready.current) {
        fx.celebrate(1.2)
        newly.slice(0, 3).forEach((b, i) => setTimeout(() => fx.toast(`Badge débloqué : ${b.name}`, b.desc, Award), i * 600))
      }
      patch.badges = [...seen.badges, ...newly.map((b) => b.id)]
    }
    if (Object.keys(patch).length) s.markSeen(patch)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.level, badgeKey, s.authReady, s.synced])

  return null
}

export default function App() {
  const [route, go] = useHashRoute()
  const { Page } = TABS.find((t) => t.id === route.tab)

  return (
    <div className="app">
      <div className="bg-fx" />
      <GameWatcher />
      <Page key={route.tab + route.sub + route.param} sub={route.sub} param={route.param} go={go} />
      <nav className="nav" aria-label="Navigation principale">
        {TABS.map(({ id, label, Icon }) => (
          <button key={id} className={route.tab === id ? 'on' : ''} onClick={() => go(id)} aria-current={route.tab === id}>
            <Icon size={23} strokeWidth={2.2} />
            {label}
          </button>
        ))}
      </nav>
    </div>
  )
}
