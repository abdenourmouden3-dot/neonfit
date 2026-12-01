// Panneau "Séance" : type, durée, notes.
import { useEffect, useState } from 'react'
import Sheet from './Sheet.jsx'
import { useStore } from '../store.jsx'
import { vibrate } from './Fx.jsx'
import { relativeLabel } from '../lib/dates.js'
import { getDay } from '../lib/calc.js'

export const WORKOUT_TYPES = ['Push', 'Pull', 'Jambes', 'Haut du corps', 'Bas du corps', 'Full body', 'Cardio', 'Autre']
const DURATIONS = [30, 45, 60, 75, 90]

export default function WorkoutSheet({ open, onClose, date }) {
  const { state, setWorkout } = useStore()
  const existing = getDay(state, date).workout
  const [type, setType] = useState('Push')
  const [duration, setDuration] = useState(60)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!open) return
    setType(existing?.type || 'Push')
    setDuration(existing?.duration || 60)
    setNotes(existing?.notes || '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, date])

  const save = () => {
    setWorkout(date, { type, duration: Number(duration) || 0, notes: notes.trim() })
    vibrate([20, 30, 40])
    onClose()
  }
  const remove = () => { setWorkout(date, null); onClose() }

  return (
    <Sheet open={open} onClose={onClose} title={`Séance — ${relativeLabel(date)}`}>
      <div className="col" style={{ gap: 16 }}>
        <div>
          <span className="label">Type</span>
          <div className="chips" style={{ flexWrap: 'wrap' }}>
            {WORKOUT_TYPES.map((t) => (
              <button key={t} className={`chip ${type === t ? 'on lime' : ''}`} onClick={() => setType(t)}>{t}</button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">Durée (minutes)</span>
          <div className="row">
            <div className="chips grow">
              {DURATIONS.map((d) => (
                <button key={d} className={`chip ${Number(duration) === d ? 'on lime' : ''}`} onClick={() => setDuration(d)}>{d}</button>
              ))}
            </div>
            <input inputMode="numeric" value={duration} onChange={(e) => setDuration(e.target.value.replace(/\D/g, ''))}
              style={{ width: 72, textAlign: 'center' }} aria-label="Durée personnalisée" />
          </div>
        </div>
        <label className="field">
          <span className="label">Notes (exercices, charges, ressenti…)</span>
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex : développé couché 4×8 à 60 kg, bonne énergie" />
        </label>
        <button className="btn lime block" onClick={save}>{existing ? 'Mettre à jour' : 'Valider la séance (+50 XP)'}</button>
        {existing && <button className="btn danger block" onClick={remove}>Supprimer la séance</button>}
      </div>
    </Sheet>
  )
}
