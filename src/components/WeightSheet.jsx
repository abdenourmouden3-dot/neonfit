// Panneau "Nouvelle pesée".
import { useEffect, useState } from 'react'
import { Minus, Plus, Scale } from 'lucide-react'
import Sheet from './Sheet.jsx'
import { useStore } from '../store.jsx'
import { useFx, vibrate } from './Fx.jsx'
import { today } from '../lib/dates.js'

export default function WeightSheet({ open, onClose }) {
  const { weight, addWeight, state } = useStore()
  const fx = useFx()
  const [kg, setKg] = useState(weight)
  const [date, setDate] = useState(today())
  // À chaque ouverture, on repart du dernier poids connu.
  useEffect(() => { if (open) { setKg(weight); setDate(today()) } }, [open, weight])
  const step = (d) => { vibrate(8); setKg((v) => +(Number(v) + d).toFixed(1)) }

  const save = () => {
    const v = parseFloat(String(kg).replace(',', '.'))
    if (!v || v < 30 || v > 300) return
    const prev = weight
    addWeight(date, v)
    onClose()
    const diff = +(v - prev).toFixed(1)
    const lost = +(state.profile.startWeight - v).toFixed(1)
    fx.toast(
      diff < 0 ? `${diff} kg, bien joué !` : diff > 0 ? `+${diff} kg, pas de panique` : 'Pesée enregistrée',
      lost > 0 ? `${lost} kg perdus depuis le début 🔥` : 'Regarde la moyenne sur 7 jours, pas un seul jour.',
      Scale,
    )
  }

  return (
    <Sheet open={open} onClose={onClose} title="Nouvelle pesée">
      <div className="col" style={{ gap: 16 }}>
        <div className="stepper" style={{ justifyContent: 'center' }}>
          <button className="icon-btn" onClick={() => step(-0.1)} aria-label="moins 100 g"><Minus /></button>
          <input className="num" inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value)}
            style={{ width: 150, fontSize: 32, textAlign: 'center', padding: '8px' }} aria-label="Poids en kg" />
          <button className="icon-btn" onClick={() => step(0.1)} aria-label="plus 100 g"><Plus /></button>
        </div>
        <p className="center muted small">kg — pèse-toi le matin, à jeun, après les toilettes</p>
        <label className="field">
          <span className="label">Date</span>
          <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
        </label>
        <button className="btn primary block" onClick={save}>Enregistrer (+10 XP)</button>
      </div>
    </Sheet>
  )
}
