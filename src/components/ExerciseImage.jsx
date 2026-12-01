// Image animée d'un exercice : alterne position de départ / position d'arrivée,
// comme un petit GIF. Si pas d'image (hors ligne, exercice perso), on affiche
// une pastille avec la couleur du groupe musculaire.
import { useEffect, useState } from 'react'
import { Dumbbell } from 'lucide-react'
import { exerciseImages, groupOf } from '../data/exercises.js'

export default function ExerciseImage({ ex, size = 56, animate = true, rounded = 14 }) {
  const imgs = exerciseImages(ex)
  const [i, setI] = useState(0)
  const [failed, setFailed] = useState(false)
  const color = groupOf(ex?.group).color

  useEffect(() => {
    if (!animate || imgs.length < 2) return
    const t = setInterval(() => setI((v) => (v + 1) % 2), 900)
    return () => clearInterval(t)
  }, [animate, imgs.length])

  const box = {
    width: size, height: size, borderRadius: rounded, flex: 'none', overflow: 'hidden', position: 'relative',
    background: `linear-gradient(135deg, ${color}33, ${color}0d)`, border: `1px solid ${color}55`,
    display: 'grid', placeItems: 'center',
  }
  if (!imgs.length || failed) return <div style={box}><Dumbbell size={size * 0.42} color={color} /></div>

  return (
    <div style={{ ...box, background: '#fff' }}>
      {imgs.map((src, k) => (
        <img key={src} src={src} alt="" loading="lazy" onError={() => setFailed(true)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: k === i ? 1 : 0, transition: 'opacity .35s' }} />
      ))}
    </div>
  )
}
