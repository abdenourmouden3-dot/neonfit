// Petites fonctions de dates. Les jours sont stockés en texte "AAAA-MM-JJ"
// en heure locale (pas UTC), pour que minuit corresponde bien à ton minuit.

export function toKey(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const today = () => toKey()

export function addDays(key, n) {
  const d = fromKey(key)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

export function diffDays(a, b) {
  return Math.round((fromKey(a) - fromKey(b)) / 86400000)
}

/** Lundi de la semaine qui contient la date. */
export function weekStart(key) {
  const d = fromKey(key)
  const dow = (d.getDay() + 6) % 7 // lundi = 0
  d.setDate(d.getDate() - dow)
  return toKey(d)
}

export function weekDays(key) {
  const s = weekStart(key)
  return Array.from({ length: 7 }, (_, i) => addDays(s, i))
}

const fmtLong = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
const fmtShort = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const fmtMonth = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })

export const longDate = (key) => fmtLong.format(fromKey(key))
export const shortDate = (key) => fmtShort.format(fromKey(key))
export const monthLabel = (d) => fmtMonth.format(d)

export function relativeLabel(key) {
  const t = today()
  if (key === t) return "Aujourd'hui"
  if (key === addDays(t, -1)) return 'Hier'
  if (key === addDays(t, 1)) return 'Demain'
  return longDate(key)
}
