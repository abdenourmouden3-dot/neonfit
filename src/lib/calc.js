// Toute la "logique métier" : objectifs nutritionnels, totaux, séries,
// XP, niveaux, badges, statistiques de poids et bilan hebdomadaire.
// Tout est CALCULÉ à partir des données brutes (rien n'est stocké en double),
// donc tout reste cohérent entre téléphone et ordinateur.
import { today, addDays, weekDays, diffDays, shortDate } from './dates.js'
import { sessionStats, trainingHistory, formatVolume, setLabel } from './training.js'

// ---------- Objectifs nutritionnels ----------

export const ACTIVITY_LEVELS = [
  { value: 1.2, label: 'Sédentaire' },
  { value: 1.375, label: 'Légèrement actif' },
  { value: 1.55, label: 'Actif' },
  { value: 1.725, label: 'Très actif' },
  { value: 1.9, label: 'Extrêmement actif' },
]

/**
 * Calcule les objectifs du jour à partir du profil et du poids actuel.
 * - Métabolisme de base : formule de Mifflin-St Jeor
 * - Dépense totale = métabolisme × niveau d'activité
 * - Calories = dépense − déficit (≈ 500), jamais sous le plancher (1800)
 * - Protéines = 2 g/kg du poids cible
 * - Lipides = au moins 0,8 g/kg du poids cible (et au moins 25 % des calories)
 * - Glucides = le reste
 */
export function computeTargets(profile, weight) {
  const { sex, age, height, activity, deficit, minKcal, goalWeight } = profile
  const bmr = 10 * weight + 6.25 * height - 5 * age + (sex === 'f' ? -161 : 5)
  const tdee = bmr * activity
  const kcal = Math.max(minKcal, Math.round((tdee - deficit) / 10) * 10)
  const ref = goalWeight || weight
  const protein = Math.round(2 * ref)
  const fat = Math.round(Math.max(0.8 * ref, (kcal * 0.25) / 9))
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4))
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, protein, fat, carbs }
}

// ---------- Journées ----------

export const emptyDay = () => ({ meals: [], water: 0, sleep: null, workout: null })
export const getDay = (state, key) => state.days[key] || emptyDay()

export function dayTotals(day) {
  const t = { kcal: 0, p: 0, c: 0, f: 0 }
  for (const m of day?.meals || []) {
    t.kcal += m.kcal || 0; t.p += m.p || 0; t.c += m.c || 0; t.f += m.f || 0
  }
  t.p = Math.round(t.p); t.c = Math.round(t.c); t.f = Math.round(t.f)
  return t
}

/** Un jour "actif" = au moins un repas noté ou une séance. */
const isActive = (day) => !!day && ((day.meals?.length || 0) > 0 || !!day.workout)

// ---------- Poids ----------

export function sortedWeights(state) {
  return [...(state.weights || [])].sort((a, b) => a.date.localeCompare(b.date))
}

export function currentWeight(state) {
  const w = sortedWeights(state)
  return w.length ? w[w.length - 1].kg : state.profile.startWeight
}

/** Moyenne des pesées sur les 7 jours qui finissent à `end`. */
export function avgWindow(weights, end, len = 7) {
  const start = addDays(end, -(len - 1))
  const vals = weights.filter((w) => w.date >= start && w.date <= end).map((w) => w.kg)
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null
}

export function weightStats(state) {
  const ws = sortedWeights(state)
  const p = state.profile
  const cur = ws.length ? ws[ws.length - 1].kg : p.startWeight
  const bmi = cur / (p.height / 100) ** 2
  const lost = p.startWeight - cur
  const avg7 = ws.length ? avgWindow(ws, ws[ws.length - 1].date) : null

  // Vitesse de perte semaine par semaine (moyennes 7 jours glissantes).
  const t = today()
  const rates = []
  for (let i = 0; i < 4; i++) {
    const a = avgWindow(ws, addDays(t, -7 * i))
    const b = avgWindow(ws, addDays(t, -7 * (i + 1)))
    rates.push(a && b ? (b - a) / b : null)
  }
  // Plus de 1 % par semaine, 2 semaines de suite → trop rapide.
  const tooFast = rates[0] !== null && rates[1] !== null && rates[0] > 0.01 && rates[1] > 0.01
  const toGoal = p.goalWeight ? cur - p.goalWeight : null
  const progress = p.goalWeight && p.startWeight > p.goalWeight
    ? Math.min(1, Math.max(0, lost / (p.startWeight - p.goalWeight))) : 0
  return { cur, bmi, lost, avg7, rates, tooFast, toGoal, progress, count: ws.length }
}

export function bmiLabel(bmi) {
  if (bmi < 18.5) return 'Maigreur'
  if (bmi < 25) return 'Normal'
  if (bmi < 30) return 'Surpoids'
  if (bmi < 35) return 'Obésité modérée'
  if (bmi < 40) return 'Obésité sévère'
  return 'Obésité massive'
}

// ---------- Séries (streaks) ----------

export function streaks(state) {
  const t = today()
  let cur = 0
  let d = isActive(state.days[t]) ? t : addDays(t, -1)
  while (isActive(state.days[d])) { cur++; d = addDays(d, -1) }

  let best = 0, run = 0, prev = null
  for (const k of Object.keys(state.days).sort()) {
    if (!isActive(state.days[k])) continue
    run = prev && diffDays(k, prev) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = k
  }
  return { current: cur, best: Math.max(best, cur), activeToday: isActive(state.days[t]) }
}

// ---------- XP & niveaux ----------

export const XP = {
  meal: 5, mealMax: 6, protein: 25, workout: 50, glass: 2, set: 2, setMax: 40, record: 30,
  waterGoal: 15, sleep: 10, weighIn: 10, onTarget: 20,
}

/** XP gagnés sur une journée (+ détail pour l'affichage). */
export function dayXp(day, tg, profile) {
  if (!day) return 0
  const tot = dayTotals(day)
  let xp = Math.min(day.meals?.length || 0, XP.mealMax) * XP.meal
  if (tot.p >= tg.protein) xp += XP.protein
  if ((day.meals?.length || 0) >= 2 && Math.abs(tot.kcal - tg.kcal) <= tg.kcal * 0.1) xp += XP.onTarget
  if (day.workout) xp += XP.workout + Math.min(sessionStats(day.workout).sets * XP.set, XP.setMax)
  const glasses = Math.floor((day.water || 0) / 250)
  xp += Math.min(glasses, Math.ceil(profile.waterGoal / 250)) * XP.glass
  if ((day.water || 0) >= profile.waterGoal) xp += XP.waterGoal
  if (day.sleep && day.sleep >= profile.sleepGoal) xp += XP.sleep
  return xp
}

export function totalXp(state, tg) {
  let xp = (state.weights?.length || 0) * XP.weighIn
  xp += trainingHistory(state).records.length * XP.record
  for (const day of Object.values(state.days)) xp += dayXp(day, tg, state.profile)
  return xp
}

/** Coût pour passer du niveau L au niveau L+1. */
const levelCost = (L) => 150 + 50 * (L - 1)

export function levelFromXp(xp) {
  let level = 1, rest = xp
  while (rest >= levelCost(level)) { rest -= levelCost(level); level++ }
  return { level, into: rest, need: levelCost(level), pct: rest / levelCost(level) }
}

// Les stades d'évolution de l'avatar.
export const STAGES = [
  { min: 1, name: 'Étincelle', desc: "Tout commence par une petite lueur." },
  { min: 3, name: 'Braise', desc: 'La chaleur monte, tu prends le rythme.' },
  { min: 6, name: 'Flamme', desc: 'Tu brûles pour de vrai. Rien ne t\'arrête.' },
  { min: 10, name: 'Brasier', desc: 'Une force qui grandit à chaque séance.' },
  { min: 15, name: 'Phénix', desc: 'Tu renais, plus fort qu\'avant.' },
  { min: 22, name: 'Supernova', desc: 'Légende. Tu éclaires tout autour de toi.' },
]

export function stageOf(level) {
  let i = 0
  STAGES.forEach((s, idx) => { if (level >= s.min) i = idx })
  return { index: i, ...STAGES[i], next: STAGES[i + 1] || null }
}

// ---------- Badges ----------

function counts(state, tg) {
  let meals = 0, workouts = 0, proteinDays = 0, waterDays = 0, sleepDays = 0, perfectWeeks = 0
  const weeks = {}
  for (const [k, d] of Object.entries(state.days)) {
    meals += d.meals?.length || 0
    if (d.workout) {
      workouts++
      const w = weekDays(k)[0]
      weeks[w] = (weeks[w] || 0) + 1
    }
    if (dayTotals(d).p >= tg.protein) proteinDays++
    if ((d.water || 0) >= state.profile.waterGoal) waterDays++
    if (d.sleep && d.sleep >= state.profile.sleepGoal) sleepDays++
  }
  perfectWeeks = Object.values(weeks).filter((n) => n >= state.profile.gymPerWeek).length
  const th = trainingHistory(state)
  return {
    meals, workouts, proteinDays, waterDays, sleepDays, perfectWeeks,
    records: th.records.length, totalSets: th.totalSets, tonnes: th.totalVolume / 1000,
  }
}

// icon = nom d'icône lucide ; get = valeur actuelle ; goal = seuil
const BADGE_DEFS = [
  { id: 'first-meal', name: 'Première bouchée', desc: 'Noter ton premier repas', icon: 'Utensils', key: 'meals', goal: 1 },
  { id: 'streak-3', name: 'Ça chauffe', desc: '3 jours de suite', icon: 'Flame', key: 'streak', goal: 3 },
  { id: 'streak-7', name: '7 jours de suite', desc: 'Une semaine sans lâcher', icon: 'Flame', key: 'streak', goal: 7 },
  { id: 'streak-14', name: 'Inarrêtable', desc: '14 jours de suite', icon: 'Flame', key: 'streak', goal: 14 },
  { id: 'streak-30', name: 'Mois de feu', desc: '30 jours de suite', icon: 'Flame', key: 'streak', goal: 30 },
  { id: 'gym-1', name: 'Premier pas', desc: 'Ta première séance', icon: 'Dumbbell', key: 'workouts', goal: 1 },
  { id: 'gym-20', name: '20 séances', desc: '20 séances au compteur', icon: 'Dumbbell', key: 'workouts', goal: 20 },
  { id: 'gym-50', name: 'Habitué de la salle', desc: '50 séances', icon: 'Dumbbell', key: 'workouts', goal: 50 },
  { id: 'gym-100', name: 'Centurion', desc: '100 séances', icon: 'Trophy', key: 'workouts', goal: 100 },
  { id: 'week-perfect', name: 'Semaine parfaite', desc: 'Atteindre ton objectif de séances sur une semaine', icon: 'CalendarCheck', key: 'perfectWeeks', goal: 1 },
  { id: 'pr-1', name: 'Premier record', desc: 'Battre un record perso', icon: 'Trophy', key: 'records', goal: 1 },
  { id: 'pr-10', name: 'Collectionneur de records', desc: '10 records battus', icon: 'Medal', key: 'records', goal: 10 },
  { id: 'pr-50', name: 'Machine de guerre', desc: '50 records battus', icon: 'Crown', key: 'records', goal: 50 },
  { id: 'sets-100', name: '100 séries', desc: '100 séries validées', icon: 'Dumbbell', key: 'totalSets', goal: 100 },
  { id: 'tonnes-10', name: '10 tonnes', desc: '10 t soulevées au total', icon: 'Zap', key: 'tonnes', goal: 10 },
  { id: 'tonnes-100', name: '100 tonnes', desc: '100 t soulevées au total', icon: 'Gem', key: 'tonnes', goal: 100 },
  { id: 'kg-1', name: 'Premier kilo', desc: '−1 kg', icon: 'TrendingDown', key: 'lost', goal: 1 },
  { id: 'kg-5', name: '−5 kg', desc: 'Cinq kilos envolés', icon: 'TrendingDown', key: 'lost', goal: 5 },
  { id: 'kg-10', name: '−10 kg', desc: 'Dix kilos ! Énorme.', icon: 'Medal', key: 'lost', goal: 10 },
  { id: 'kg-20', name: '−20 kg', desc: 'Transformation en cours', icon: 'Crown', key: 'lost', goal: 20 },
  { id: 'kg-30', name: '−30 kg', desc: 'Légendaire', icon: 'Gem', key: 'lost', goal: 30 },
  { id: 'protein-7', name: 'Machine à protéines', desc: 'Objectif protéines atteint 7 jours', icon: 'Beef', key: 'proteinDays', goal: 7 },
  { id: 'water-7', name: 'Hydro-héros', desc: "Objectif d'eau atteint 7 jours", icon: 'Droplets', key: 'waterDays', goal: 7 },
  { id: 'sleep-7', name: 'Roi du dodo', desc: '7 bonnes nuits de sommeil', icon: 'Moon', key: 'sleepDays', goal: 7 },
  { id: 'level-5', name: 'Niveau 5', desc: 'Atteindre le niveau 5', icon: 'Zap', key: 'level', goal: 5 },
  { id: 'level-10', name: 'Niveau 10', desc: 'Atteindre le niveau 10', icon: 'Zap', key: 'level', goal: 10 },
  { id: 'level-20', name: 'Niveau 20', desc: 'Atteindre le niveau 20', icon: 'Sparkles', key: 'level', goal: 20 },
]

/** Liste des badges avec leur progression ; "unlocked" reste vrai une fois débloqué. */
export function badges(state, tg, level) {
  const c = counts(state, tg)
  const values = {
    ...c,
    streak: streaks(state).best,
    lost: Math.max(0, weightStats(state).lost),
    level,
  }
  const seen = new Set(state.seen?.badges || [])
  return BADGE_DEFS.map((b) => {
    const value = values[b.key]
    const unlocked = value >= b.goal || seen.has(b.id)
    return { ...b, value, unlocked, pct: Math.min(1, value / b.goal) }
  })
}

/** Le badge non débloqué le plus proche d'être obtenu. */
export function nextBadge(list) {
  return list.filter((b) => !b.unlocked).sort((a, b) => b.pct - a.pct)[0] || null
}

// ---------- Bilan hebdomadaire ----------

export function weeklyReport(state, tg, anyDayOfWeek) {
  const days = weekDays(anyDayOfWeek)
  const p = state.profile
  const logged = days.filter((k) => state.days[k]?.meals?.length)
  const tots = logged.map((k) => dayTotals(state.days[k]))
  const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0)
  const ws = sortedWeights(state)
  const inWeek = ws.filter((w) => w.date >= days[0] && w.date <= days[6])
  const before = ws.filter((w) => w.date < days[0])
  const startW = before.length ? before[before.length - 1].kg : inWeek[0]?.kg ?? null
  const endW = inWeek.length ? inWeek[inWeek.length - 1].kg : null
  const workouts = days.map((k) => state.days[k]?.workout).filter(Boolean)
  const sleeps = days.map((k) => state.days[k]?.sleep).filter(Boolean)
  const waters = days.map((k) => state.days[k]?.water || 0)
  const xp = days.reduce((s, k) => s + dayXp(state.days[k], tg, p), 0) + inWeek.length * XP.weighIn

  return {
    days, from: days[0], to: days[6],
    loggedDays: logged.length,
    avgKcal: Math.round(avg(tots.map((t) => t.kcal))),
    avgProtein: Math.round(avg(tots.map((t) => t.p))),
    proteinHit: tots.filter((t) => t.p >= tg.protein).length,
    kcalOnTarget: tots.filter((t) => Math.abs(t.kcal - tg.kcal) <= tg.kcal * 0.1).length,
    workouts, workoutCount: workouts.length,
    workoutMinutes: workouts.reduce((s, w) => s + (Number(w.duration) || 0), 0),
    sets: workouts.reduce((s, w) => s + sessionStats(w).sets, 0),
    volume: workouts.reduce((s, w) => s + sessionStats(w).volume, 0),
    weekRecords: trainingHistory(state).records.filter((x) => x.date >= days[0] && x.date <= days[6]),
    avgWater: Math.round(avg(waters)),
    waterHit: waters.filter((w) => w >= p.waterGoal).length,
    avgSleep: sleeps.length ? +avg(sleeps).toFixed(1) : null,
    startW, endW, delta: startW != null && endW != null ? +(endW - startW).toFixed(1) : null,
    avg7: endW != null ? avgWindow(ws, inWeek[inWeek.length - 1].date) : null,
    xp,
  }
}

export function reportText(r, state, tg, extra) {
  const p = state.profile
  const ws = weightStats(state)
  const f = (n, d = 1) => (n == null ? '—' : Number(n).toFixed(d).replace('.', ','))
  const lines = [
    `📊 Mon bilan de la semaine (${shortDate(r.from)} → ${shortDate(r.to)})`,
    '',
    `👤 Profil : ${p.sex === 'f' ? 'femme' : 'homme'}, ${p.age} ans, ${p.height} cm — poids de départ ${f(p.startWeight)} kg, objectif ${f(p.goalWeight)} kg`,
    `🎯 Objectifs quotidiens : ${tg.kcal} kcal • ${tg.protein} g protéines • ${tg.fat} g lipides • ${tg.carbs} g glucides`,
    '',
    `⚖️ Poids : ${f(r.startW)} → ${f(r.endW)} kg (${r.delta == null ? '—' : (r.delta > 0 ? '+' : '') + f(r.delta)} kg) • moyenne 7 j : ${f(r.avg7)} kg`,
    `   Total perdu depuis le début : ${f(ws.lost)} kg • IMC ${f(ws.bmi)}`,
    `🍽️ Jours notés : ${r.loggedDays}/7 • moyenne ${r.avgKcal} kcal/j • ${r.avgProtein} g protéines/j`,
    `   Objectif protéines atteint ${r.proteinHit}/7 j • calories dans la cible (±10 %) ${r.kcalOnTarget}/7 j`,
    `🏋️ Séances : ${r.workoutCount}/${p.gymPerWeek} (${r.workoutMinutes} min, ${r.sets} séries, ${formatVolume(r.volume)} soulevés)` +
      (r.workouts.length ? ' — ' + r.workouts.map((w) => w.type).join(', ') : ''),
    ...(r.weekRecords.length ? ['🏆 Records battus : ' + r.weekRecords.map((x) => `${x.name} (${setLabel(x.mode, x.set)})`).join(', ')] : []),
    `💧 Eau : ${f(r.avgWater / 1000)} L/j en moyenne • objectif atteint ${r.waterHit}/7 j`,
    `😴 Sommeil moyen : ${r.avgSleep == null ? '—' : f(r.avgSleep) + ' h'}`,
    `🔥 Série actuelle : ${extra.streak} j • niveau ${extra.level} • +${r.xp} XP cette semaine`,
  ]
  if (ws.tooFast) lines.push('', '⚠️ Je perds plus de 1 % de mon poids par semaine depuis 2 semaines.')
  lines.push('', "Peux-tu analyser ma semaine et me donner 3 conseils concrets pour la semaine prochaine (petit budget étudiant) ?")
  return lines.join('\n')
}
