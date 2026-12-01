// Journal alimentaire : repas du jour, ajout rapide, favoris, aliments perso.
import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, X, Star, Search, Trash2, Zap, Coffee, Sun, Moon, Cookie, ScanBarcode } from 'lucide-react'
import { useStore } from '../store.jsx'
import { useFx, vibrate } from '../components/Fx.jsx'
import Sheet from '../components/Sheet.jsx'
import BarcodeScanner from '../components/BarcodeScanner.jsx'
import { FOODS, portion, normalize } from '../data/foods.js'
import { today, addDays, relativeLabel } from '../lib/dates.js'
import { getDay, dayTotals } from '../lib/calc.js'

export const SLOTS = [
  { id: 'matin', label: 'Petit-déjeuner', Icon: Coffee },
  { id: 'midi', label: 'Déjeuner', Icon: Sun },
  { id: 'collation', label: 'Collation', Icon: Cookie },
  { id: 'soir', label: 'Dîner', Icon: Moon },
]

/** Repas proposé selon l'heure. */
function defaultSlot() {
  const h = new Date().getHours() + new Date().getMinutes() / 60
  if (h < 10.5) return 'matin'
  if (h < 15) return 'midi'
  if (h < 18.5) return 'collation'
  return 'soir'
}

export default function Food({ sub }) {
  const s = useStore()
  const fx = useFx()
  const [date, setDate] = useState(today())
  const [sheet, setSheet] = useState(sub === 'ajout' ? { slot: defaultSlot() } : null)
  const day = getDay(s.state, date)
  const tot = dayTotals(day)
  const tg = s.targets

  const addFavorite = (fav) => {
    s.addMeals(date, fav.items.map((it) => ({ ...it, slot: defaultSlot() })))
    vibrate(15)
    fx.toast(`${fav.name} ajouté`, `${fav.items.reduce((a, b) => a + b.kcal, 0)} kcal`, Star)
  }

  const saveAsFavorite = (slot) => {
    const items = day.meals.filter((m) => m.slot === slot).map(({ id, slot: _s, ...rest }) => rest)
    if (!items.length) return
    const name = prompt('Nom du repas favori ?', SLOTS.find((x) => x.id === slot).label)
    if (!name) return
    s.addFavorite({ name: name.trim(), items })
    fx.toast('Favori enregistré', 'Ajoute-le en un clic la prochaine fois', Star)
  }

  return (
    <div className="page">
      <div className="page-head">
        <button className="icon-btn" onClick={() => setDate(addDays(date, -1))} aria-label="Jour précédent"><ChevronLeft /></button>
        <h1 style={{ textAlign: 'center', fontSize: 18, textTransform: 'capitalize' }}>{relativeLabel(date)}</h1>
        <button className="icon-btn" onClick={() => setDate(addDays(date, 1))} aria-label="Jour suivant"><ChevronRight /></button>
      </div>

      {/* Totaux */}
      <div className="card glow">
        <div className="row between" style={{ alignItems: 'flex-end' }}>
          <div>
            <span className="report-num grad-fire">{tot.kcal}</span>
            <span className="muted"> / {tg.kcal} kcal</span>
          </div>
          <span className="small muted">{tot.kcal <= tg.kcal ? `${tg.kcal - tot.kcal} restantes` : `${tot.kcal - tg.kcal} en trop`}</span>
        </div>
        <div className="bar" style={{ margin: '10px 0 14px' }}>
          <i style={{ width: `${Math.min(100, (tot.kcal / tg.kcal) * 100)}%`, background: tot.kcal > tg.kcal * 1.1 ? 'var(--red)' : 'var(--g-kcal)' }} />
        </div>
        <div className="grid3">
          <MacroBar label="Protéines" v={tot.p} g={tg.protein} color="var(--g-prot)" />
          <MacroBar label="Glucides" v={tot.c} g={tg.carbs} color="linear-gradient(90deg,#ffe14d,#ff7a18)" />
          <MacroBar label="Lipides" v={tot.f} g={tg.fat} color="linear-gradient(90deg,#ff2bd6,#ff4d6d)" />
        </div>
      </div>

      {/* Raccourci scanner */}
      <button className="btn cyan block" onClick={() => setSheet({ slot: defaultSlot(), tab: 'scan' })}>
        <ScanBarcode size={20} /> Scanner un produit
      </button>

      {/* Favoris en un clic */}
      {s.state.favorites.length > 0 && (
        <div>
          <h3 style={{ marginBottom: 8 }}>Favoris en un clic</h3>
          <div className="chips">
            {s.state.favorites.map((f) => (
              <button key={f.id} className="chip" onClick={() => addFavorite(f)}>
                <Star size={13} style={{ verticalAlign: -2, color: 'var(--yellow)' }} /> {f.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Repas par moment de la journée */}
      {SLOTS.map(({ id, label, Icon }) => {
        const items = day.meals.filter((m) => (m.slot || 'midi') === id)
        const kcal = items.reduce((a, m) => a + m.kcal, 0)
        return (
          <div key={id} className="card">
            <div className="card-title" style={{ marginBottom: items.length ? 6 : 0 }}>
              <div className="row"><Icon size={18} className="muted" /><h2>{label}</h2></div>
              <div className="row" style={{ gap: 6 }}>
                {kcal > 0 && <span className="small muted">{kcal} kcal</span>}
                {items.length > 0 && <button className="icon-btn sm" onClick={() => saveAsFavorite(id)} aria-label="Enregistrer comme favori"><Star size={16} /></button>}
                <button className="icon-btn sm" style={{ background: 'var(--g-kcal)', color: '#1a0612', border: 0 }}
                  onClick={() => setSheet({ slot: id })} aria-label={`Ajouter au ${label}`}><Plus size={18} /></button>
              </div>
            </div>
            {items.length > 0 && (
              <div className="list">
                {items.map((m) => (
                  <div key={m.id} className="item">
                    <div className="grow">
                      <div className="ellipsis">{m.name}</div>
                      <div className="macro">
                        {m.grams ? <span>{m.grams} g</span> : null}
                        <span><b>{m.kcal}</b> kcal</span><span><b>{Math.round(m.p)}</b> g prot.</span>
                      </div>
                    </div>
                    <button className="icon-btn sm" onClick={() => s.removeMeal(date, m.id)} aria-label="Supprimer"><X size={16} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })}

      <AddFoodSheet open={!!sheet} slot={sheet?.slot} initialTab={sheet?.tab} date={date} onClose={() => setSheet(null)} />
    </div>
  )
}

function MacroBar({ label, v, g, color }) {
  return (
    <div className="col" style={{ gap: 4 }}>
      <span className="tiny muted">{label}</span>
      <span className="small"><b>{v}</b><span className="muted"> / {g} g</span></span>
      <div className="bar" style={{ height: 6 }}><i style={{ width: `${Math.min(100, (v / g) * 100)}%`, background: color }} /></div>
    </div>
  )
}

// ---------------------------------------------------------------
// Panneau d'ajout : recherche d'aliments, favoris, saisie rapide, création.
// ---------------------------------------------------------------
function AddFoodSheet({ open, onClose, slot: initialSlot, date, initialTab = 'aliments' }) {
  const s = useStore()
  const fx = useFx()
  const [tab, setTab] = useState(initialTab)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) { setWasOpen(open); if (open) setTab(initialTab) }
  const [q, setQ] = useState('')
  const [picked, setPicked] = useState(null)
  const [grams, setGrams] = useState(100)
  const [slot, setSlot] = useState(initialSlot)
  const [lastSlotProp, setLastSlotProp] = useState(initialSlot)
  if (initialSlot !== lastSlotProp) { setLastSlotProp(initialSlot); setSlot(initialSlot) }

  const all = useMemo(() => [...s.state.customFoods, ...FOODS], [s.state.customFoods])
  const results = useMemo(() => {
    const n = normalize(q.trim())
    return n ? all.filter((f) => normalize(f.name).includes(n)) : all
  }, [q, all])

  const close = () => { setPicked(null); setQ(''); setTab('aliments'); onClose() }

  const add = () => {
    const g = Number(grams) || 0
    if (!picked || g <= 0) return
    const v = portion(picked, g)
    s.addMeal(date, { slot, name: picked.name, foodId: picked.id, grams: g, ...v })
    vibrate(15)
    fx.toast(`${picked.name} ajouté`, `${g} g • ${v.kcal} kcal • ${v.p} g prot.`)
    setPicked(null); setQ('')
  }

  const slotChips = (
    <div className="chips">
      {SLOTS.map((x) => <button key={x.id} className={`chip ${slot === x.id ? 'on' : ''}`} onClick={() => setSlot(x.id)}>{x.label}</button>)}
    </div>
  )

  return (
    <Sheet open={open} onClose={close} title="Ajouter un aliment">
      <div className="col" style={{ gap: 14 }}>
        {slotChips}
        <div className="tabs">
          {[['aliments', 'Aliments'], ['scan', 'Scan'], ['favoris', 'Favoris'], ['rapide', 'Rapide'], ['creer', 'Créer']].map(([id, l]) => (
            <button key={id} className={tab === id ? 'on' : ''} onClick={() => { setTab(id); setPicked(null) }}>{l}</button>
          ))}
        </div>

        {tab === 'aliments' && !picked && (
          <>
            <div style={{ position: 'relative' }}>
              <Search size={18} className="dim" style={{ position: 'absolute', left: 14, top: 14 }} />
              <input placeholder="Poulet, riz, œuf…" value={q} onChange={(e) => setQ(e.target.value)} style={{ paddingLeft: 42 }} />
            </div>
            <div className="list" style={{ maxHeight: '46dvh', overflowY: 'auto' }}>
              {results.map((f) => (
                <button key={f.id} className="item clickable" style={{ textAlign: 'left' }}
                  onClick={() => { setPicked(f); setGrams(f.unit?.g || 100) }}>
                  <div className="grow">
                    <div className="ellipsis">{f.name}</div>
                    <div className="macro"><span><b>{f.k}</b> kcal</span><span><b>{f.p}</b> g prot.</span><span className="dim">/100 g</span></div>
                  </div>
                  <span className="tiny dim">{f.cat}</span>
                </button>
              ))}
              {!results.length && <p className="empty">Aucun aliment trouvé. Crée-le dans l'onglet « Créer ».</p>}
            </div>
          </>
        )}

        {(tab === 'aliments' || tab === 'scan') && picked && (
          <PortionPicker food={picked} grams={grams} setGrams={setGrams} onBack={() => setPicked(null)} onAdd={add} />
        )}

        {tab === 'scan' && !picked && (
          <BarcodeScanner onFound={(f) => { setPicked(f); setGrams(f.unit?.g || 100) }} />
        )}

        {tab === 'favoris' && (
          <div className="list">
            {s.state.favorites.map((f) => {
              const kcal = f.items.reduce((a, b) => a + b.kcal, 0)
              const prot = f.items.reduce((a, b) => a + b.p, 0)
              return (
                <div key={f.id} className="item">
                  <div className="grow">
                    <b>{f.name}</b>
                    <div className="macro"><span><b>{kcal}</b> kcal</span><span><b>{Math.round(prot)}</b> g prot.</span><span>{f.items.length} aliment(s)</span></div>
                  </div>
                  <button className="icon-btn sm" onClick={() => s.removeFavorite(f.id)} aria-label="Supprimer le favori"><Trash2 size={15} /></button>
                  <button className="btn sm primary" onClick={() => {
                    s.addMeals(date, f.items.map((it) => ({ ...it, slot })))
                    vibrate(15); fx.toast(`${f.name} ajouté`, `${kcal} kcal`, Star)
                  }}>Ajouter</button>
                </div>
              )
            })}
            {!s.state.favorites.length && (
              <p className="empty">Pas encore de favoris.<br />Ajoute des aliments à un repas puis touche l'étoile ⭐ à côté du repas.</p>
            )}
          </div>
        )}

        {tab === 'rapide' && <QuickAdd onAdd={(m) => { s.addMeal(date, { ...m, slot }); vibrate(15); fx.toast(`${m.name} ajouté`, `${m.kcal} kcal`, Zap); close() }} />}

        {tab === 'creer' && <CreateFood />}
      </div>
    </Sheet>
  )
}

function PortionPicker({ food, grams, setGrams, onBack, onAdd }) {
  const v = portion(food, Number(grams) || 0)
  const presets = [50, 100, 150, 200, 250]
  return (
    <div className="col" style={{ gap: 14 }}>
      <div className="row">
        <button className="icon-btn sm" onClick={onBack} aria-label="Retour"><ChevronLeft size={18} /></button>
        <b className="grow">{food.name}</b>
      </div>
      <div className="row" style={{ justifyContent: 'center' }}>
        <input className="num" inputMode="numeric" value={grams} onChange={(e) => setGrams(e.target.value.replace(/[^\d]/g, ''))}
          style={{ width: 130, fontSize: 28, textAlign: 'center' }} aria-label="Quantité en grammes" />
        <span className="muted">grammes</span>
      </div>
      <div className="chips" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
        {food.unit && [1, 2, 3].map((n) => (
          <button key={n} className={`chip ${Number(grams) === food.unit.g * n ? 'on cyan' : ''}`} onClick={() => setGrams(food.unit.g * n)}>
            {n} {food.unit.label}{n > 1 && !food.unit.label.endsWith('s') && !food.unit.label.includes(' ') ? 's' : ''}
          </button>
        ))}
        {presets.map((g) => <button key={g} className={`chip ${Number(grams) === g ? 'on cyan' : ''}`} onClick={() => setGrams(g)}>{g} g</button>)}
      </div>
      <div className="grid4">
        <Mini label="kcal" v={v.kcal} cls="grad-fire" />
        <Mini label="prot." v={v.p} cls="grad-violet" />
        <Mini label="gluc." v={v.c} />
        <Mini label="lip." v={v.f} />
      </div>
      <button className="btn primary block" onClick={onAdd}><Plus size={18} /> Ajouter (+5 XP)</button>
    </div>
  )
}

const Mini = ({ label, v, cls = '' }) => (
  <div className="stat center" style={{ padding: 8 }}><b className={cls} style={{ fontSize: 17 }}>{Math.round(v)}</b><span>{label}</span></div>
)

function QuickAdd({ onAdd }) {
  const [f, setF] = useState({ name: '', kcal: '', p: '', c: '', f: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const ok = f.kcal !== '' && Number(f.kcal) >= 0
  return (
    <div className="col">
      <p className="small muted">Pour un plat dont tu connais juste les calories (resto, cantine…).</p>
      <input placeholder="Nom (ex : Menu cantine)" value={f.name} onChange={set('name')} />
      <div className="grid2">
        <input inputMode="numeric" placeholder="kcal *" value={f.kcal} onChange={set('kcal')} />
        <input inputMode="decimal" placeholder="Protéines (g)" value={f.p} onChange={set('p')} />
        <input inputMode="decimal" placeholder="Glucides (g)" value={f.c} onChange={set('c')} />
        <input inputMode="decimal" placeholder="Lipides (g)" value={f.f} onChange={set('f')} />
      </div>
      <button className="btn primary block" disabled={!ok} onClick={() => onAdd({
        name: f.name.trim() || 'Ajout rapide', kcal: Math.round(+f.kcal), p: +f.p || 0, c: +f.c || 0, f: +f.f || 0,
      })}>Ajouter</button>
    </div>
  )
}

function CreateFood() {
  const s = useStore()
  const fx = useFx()
  const empty = { name: '', k: '', p: '', c: '', f: '', unitLabel: '', unitG: '' }
  const [f, setF] = useState(empty)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const num = (v) => +String(v).replace(',', '.') || 0
  const ok = f.name.trim() && f.k !== ''
  const save = () => {
    s.addCustomFood({
      name: f.name.trim(), k: num(f.k), p: num(f.p), c: num(f.c), f: num(f.f),
      ...(f.unitLabel && num(f.unitG) ? { unit: { label: f.unitLabel.trim(), g: num(f.unitG) } } : {}),
    })
    fx.toast('Aliment créé', f.name)
    setF(empty)
  }
  return (
    <div className="col">
      <p className="small muted">Valeurs <b>pour 100 g</b> (regarde l'étiquette du paquet).</p>
      <input placeholder="Nom (ex : Pâtes Lidl complètes)" value={f.name} onChange={set('name')} />
      <div className="grid2">
        <input inputMode="decimal" placeholder="kcal / 100 g *" value={f.k} onChange={set('k')} />
        <input inputMode="decimal" placeholder="Protéines / 100 g" value={f.p} onChange={set('p')} />
        <input inputMode="decimal" placeholder="Glucides / 100 g" value={f.c} onChange={set('c')} />
        <input inputMode="decimal" placeholder="Lipides / 100 g" value={f.f} onChange={set('f')} />
        <input placeholder="Portion (ex : pot)" value={f.unitLabel} onChange={set('unitLabel')} />
        <input inputMode="decimal" placeholder="Poids portion (g)" value={f.unitG} onChange={set('unitG')} />
      </div>
      <button className="btn primary block" disabled={!ok} onClick={save}>Créer l'aliment</button>
      {s.state.customFoods.length > 0 && (
        <>
          <h3 style={{ marginTop: 8 }}>Mes aliments</h3>
          <div className="list">
            {s.state.customFoods.map((x) => (
              <div key={x.id} className="item">
                <div className="grow"><div>{x.name}</div><div className="macro"><span><b>{x.k}</b> kcal</span><span><b>{x.p}</b> g prot.</span></div></div>
                <button className="icon-btn sm" onClick={() => s.removeCustomFood(x.id)} aria-label="Supprimer"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
