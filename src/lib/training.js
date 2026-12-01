// Logique du carnet de musculation : séries, volume, records, progression.
//
// Une séance (day.workout) ressemble à :
// { type, duration, notes, startedAt?,
//   exercises: [{ uid, exId, name, group, mode, sets: [{ kg, reps, sec, min, km, done }] }] }
import { EXERCISES, groupOf } from '../data/exercises.js'

export const allExercises = (state) => [...(state.customExercises || []), ...EXERCISES]
export const findExercise = (state, id) => allExercises(state).find((e) => e.id === id)

const num = (v) => Number(String(v ?? '').replace(',', '.')) || 0

/** 1RM estimé (formule d'Epley) : la charge max théorique pour 1 répétition. */
export const e1rm = (kg, reps) => (kg > 0 && reps > 0 ? kg * (1 + Math.min(reps, 15) / 30) : 0)

/**
 * "Score" d'une série selon le type d'exercice, pour détecter les records :
 * charge → 1RM estimé • poids du corps → répétitions (ou 1RM si lesté) • gainage → secondes • cardio → km ou minutes
 */
export function setScore(mode, s) {
  if (mode === 'temps') return num(s.sec)
  if (mode === 'cardio') return num(s.km) * 100 || num(s.min)
  if (mode === 'pdc') return num(s.kg) > 0 ? e1rm(num(s.kg), num(s.reps)) + 1000 : num(s.reps)
  return e1rm(num(s.kg), num(s.reps))
}

/** Texte lisible d'une série : "60 kg × 8", "12 reps", "45 s", "20 min • 3,5 km". */
export function setLabel(mode, s) {
  const f = (n) => String(+num(n).toFixed(2)).replace('.', ',')
  if (mode === 'temps') return `${f(s.sec)} s`
  if (mode === 'cardio') return `${f(s.min)} min${num(s.km) ? ` • ${f(s.km)} km` : ''}`
  if (mode === 'pdc') return num(s.kg) ? `${f(s.reps)} reps +${f(s.kg)} kg` : `${f(s.reps)} reps`
  return `${f(s.kg)} kg × ${f(s.reps)}`
}

export const doneSets = (ex) => (ex.sets || []).filter((s) => s.done)
export const setVolume = (mode, s) => (mode === 'charge' || mode === 'pdc' ? num(s.kg) * num(s.reps) : 0)

/** Statistiques d'une séance (séries validées uniquement). */
export function sessionStats(w) {
  let sets = 0, volume = 0
  for (const ex of w?.exercises || []) {
    for (const s of doneSets(ex)) { sets++; volume += setVolume(ex.mode, s) }
  }
  return { exercises: (w?.exercises || []).length, sets, volume: Math.round(volume) }
}

/**
 * Historique complet par exercice + liste des records battus.
 * Un record = une séance dont la meilleure série dépasse toutes les séances précédentes
 * (la toute première fois ne compte pas comme record).
 */
export function trainingHistory(state) {
  const byEx = {}
  const records = []
  let totalSets = 0, totalVolume = 0
  for (const date of Object.keys(state.days).sort()) {
    const w = state.days[date]?.workout
    if (!w?.exercises) continue
    for (const ex of w.exercises) {
      const sets = doneSets(ex)
      if (!sets.length) continue
      let best = null, bestScore = 0, volume = 0
      for (const s of sets) {
        const sc = setScore(ex.mode, s)
        if (sc > bestScore) { bestScore = sc; best = s }
        volume += setVolume(ex.mode, s)
      }
      totalSets += sets.length
      totalVolume += volume
      const h = (byEx[ex.exId] ||= { exId: ex.exId, name: ex.name, group: ex.group, mode: ex.mode, sessions: [], best: 0, bestSet: null })
      if (h.sessions.length && bestScore > h.best) records.push({ date, exId: ex.exId, name: ex.name, mode: ex.mode, set: best })
      if (bestScore > h.best) { h.best = bestScore; h.bestSet = best; h.bestDate = date }
      h.sessions.push({ date, sets, bestScore, bestSet: best, volume: Math.round(volume) })
      h.name = ex.name
    }
  }
  return { byEx, records, totalSets, totalVolume: Math.round(totalVolume) }
}

/** Dernière séance d'un exercice avant une date (pour pré-remplir et comparer). */
export function lastPerformance(state, exId, beforeDate) {
  const dates = Object.keys(state.days).filter((d) => d < beforeDate).sort().reverse()
  for (const d of dates) {
    const ex = state.days[d]?.workout?.exercises?.find((e) => e.exId === exId && doneSets(e).length)
    if (ex) return { date: d, sets: doneSets(ex) }
  }
  return null
}

/** Meilleur score d'un exercice avant une date (pour savoir si une série est un record). */
export function bestBefore(state, exId, beforeDate) {
  let best = 0
  for (const [d, day] of Object.entries(state.days)) {
    if (d >= beforeDate) continue
    for (const ex of day.workout?.exercises || []) {
      if (ex.exId !== exId) continue
      for (const s of doneSets(ex)) best = Math.max(best, setScore(ex.mode, s))
    }
  }
  return best
}

/** Dernière séance du même type (Push, Pull…) pour la "reprendre" en un clic. */
export function lastSessionOfType(state, type, beforeDate) {
  const dates = Object.keys(state.days).filter((d) => d < beforeDate).sort().reverse()
  for (const d of dates) {
    const w = state.days[d]?.workout
    if (w?.type === type && w.exercises?.length) return { date: d, workout: w }
  }
  return null
}

/** Groupes musculaires travaillés dans une séance (pour les pastilles de couleur). */
export function sessionGroups(w) {
  return [...new Set((w?.exercises || []).map((e) => e.group))].map(groupOf)
}

export const formatVolume = (kg) => (kg >= 1000 ? `${String((kg / 1000).toFixed(1)).replace('.', ',')} t` : `${kg} kg`)
