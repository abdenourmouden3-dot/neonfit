// Choix d'un exercice : recherche, filtres par muscle, exercices perso.
import { useMemo, useState } from 'react'
import { Search, Plus, Trash2, Star } from 'lucide-react'
import Sheet from './Sheet.jsx'
import ExerciseImage from './ExerciseImage.jsx'
import { useStore } from '../store.jsx'
import { GROUPS, groupOf, MODES } from '../data/exercises.js'
import { allExercises, trainingHistory } from '../lib/training.js'
import { normalize } from '../data/foods.js'

export default function ExercisePicker({ open, onClose, onPick, exclude = [] }) {
  const s = useStore()
  const [q, setQ] = useState('')
  const [group, setGroup] = useState('')
  const [creating, setCreating] = useState(false)
  const list = allExercises(s.state)
  // Les exercices déjà faits remontent en premier ("Mes exos").
  const done = useMemo(() => trainingHistory(s.state).byEx, [s.state])

  const results = useMemo(() => {
    const n = normalize(q.trim())
    return list
      .filter((e) => (!group || e.group === group) && (!n || normalize(e.name).includes(n)))
      .sort((a, b) => (done[b.id]?.sessions.length || 0) - (done[a.id]?.sessions.length || 0))
  }, [q, group, list, done])

  const close = () => { setQ(''); setCreating(false); onClose() }
  // On ferme d'abord le clavier (sur téléphone il décale l'écran), puis on ajoute.
  // En cas de problème, on le dit au lieu de ne rien faire.
  const pick = (e) => {
    document.activeElement?.blur?.()
    try { onPick(e) } catch (err) {
      console.error(err)
      alert(`Impossible d'ajouter l'exercice : ${err.message}`)
    }
    close()
  }

  return (
    <Sheet open={open} onClose={close} title="Ajouter un exercice">
      {creating ? <CreateExercise onDone={(e) => { setCreating(false); if (e) pick(e) }} /> : (
        <div className="col" style={{ gap: 12 }}>
          <div className="picker-top col" style={{ gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <Search size={18} className="dim" style={{ position: 'absolute', left: 14, top: 14 }} />
            <input placeholder="Développé, squat, curl…" value={q} onChange={(e) => setQ(e.target.value)} style={{ paddingLeft: 42 }} />
          </div>
          <div className="chips">
            <button className={`chip ${!group ? 'on' : ''}`} onClick={() => setGroup('')}>Tous</button>
            {GROUPS.map((g) => (
              <button key={g.id} className={`chip ${group === g.id ? 'on' : ''}`} onClick={() => setGroup(g.id)}
                style={group === g.id ? { background: g.color, color: '#120a1c' } : undefined}>{g.label}</button>
            ))}
          </div>
          </div>
          <div className="list">
            {results.map((e) => {
              const taken = exclude.includes(e.id)
              const h = done[e.id]
              return (
                <button key={e.id} type="button" className="item clickable pick-item" style={{ textAlign: 'left', opacity: taken ? 0.4 : 1 }} disabled={taken} onClick={() => pick(e)}>
                  <ExerciseImage ex={e} size={48} animate={false} />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="ellipsis">{e.name}</div>
                    <div className="macro">
                      <span style={{ color: groupOf(e.group).color }}>{groupOf(e.group).label}</span>
                      {h && <span><Star size={11} style={{ verticalAlign: -1, color: 'var(--yellow)' }} /> {h.sessions.length} séance{h.sessions.length > 1 ? 's' : ''}</span>}
                      {taken && <span>déjà dans la séance</span>}
                    </div>
                  </div>
                  {e.custom && <span className="tiny dim">perso</span>}
                  {!taken && <span className="pick-plus" aria-hidden="true"><Plus size={18} /></span>}
                </button>
              )
            })}
            {!results.length && <p className="empty">Aucun exercice trouvé.</p>}
          </div>
          <button className="btn block" onClick={() => setCreating(true)}><Plus size={18} /> Créer mon exercice</button>
        </div>
      )}
    </Sheet>
  )
}

function CreateExercise({ onDone }) {
  const s = useStore()
  const [name, setName] = useState('')
  const [group, setGroup] = useState('pecs')
  const [mode, setMode] = useState('charge')
  const mine = s.state.customExercises || []
  return (
    <div className="col" style={{ gap: 12 }}>
      <input placeholder="Nom (ex : Développé machine Technogym)" value={name} onChange={(e) => setName(e.target.value)} />
      <div>
        <span className="label">Muscle</span>
        <div className="chips" style={{ flexWrap: 'wrap' }}>
          {GROUPS.map((g) => <button key={g.id} className={`chip ${group === g.id ? 'on' : ''}`} onClick={() => setGroup(g.id)}>{g.label}</button>)}
        </div>
      </div>
      <div>
        <span className="label">Type</span>
        <div className="tabs">
          {Object.entries(MODES).map(([id, m]) => <button key={id} className={mode === id ? 'on' : ''} onClick={() => setMode(id)}>{m.label}</button>)}
        </div>
      </div>
      <button className="btn primary block" disabled={!name.trim()}
        onClick={() => onDone(s.addCustomExercise({ name: name.trim(), group, mode, muscles: groupOf(group).label }))}>
        Créer et ajouter
      </button>
      <button className="btn ghost block" onClick={() => onDone(null)}>Annuler</button>
      {mine.length > 0 && (
        <>
          <h3>Mes exercices</h3>
          <div className="list">
            {mine.map((e) => (
              <div key={e.id} className="item">
                <div className="grow">{e.name} <span className="tiny dim">• {groupOf(e.group).label}</span></div>
                <button className="icon-btn sm" onClick={() => s.removeCustomExercise(e.id)} aria-label="Supprimer"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
