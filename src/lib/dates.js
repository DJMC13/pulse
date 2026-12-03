export function toISODate(date) {
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

export function todayISO() {
  return toISODate(new Date())
}

export function daysAgoISO(days) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return toISODate(date)
}

export function formatDay(iso) {
  const date = new Date(`${iso}T00:00:00`)
  const label = date.toLocaleDateString('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function formatShortDate(isoTimestamp) {
  return new Date(isoTimestamp).toLocaleDateString('es', {
    day: 'numeric',
    month: 'short',
  })
}

export function daysSince(isoDate) {
  const start = new Date(`${isoDate}T00:00:00`)
  const today = new Date(`${todayISO()}T00:00:00`)
  return Math.round((today - start) / 86400000)
}

export function formatTime(isoTimestamp) {
  return new Date(isoTimestamp).toLocaleTimeString('es', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function dayHeading(iso) {
  const diff = daysSince(iso)
  const date = new Date(`${iso}T00:00:00`)
  const short = date
    .toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' })
    .replace(/[.,]/g, '')
    .toUpperCase()
  if (diff === 0) return `HOY · ${short}`
  if (diff === 1) return `AYER · ${short}`
  return short
}

export function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Buenos días'
  if (hour < 20) return 'Buenas tardes'
  return 'Buenas noches'
}

export function weekRange() {
  const now = new Date()
  const monday = new Date(now)
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7))
  const friday = new Date(monday)
  friday.setDate(monday.getDate() + 4)
  return { from: toISODate(monday), to: toISODate(friday) }
}

export function formatWeekLabel({ from, to }) {
  const start = new Date(`${from}T00:00:00`)
  const end = new Date(`${to}T00:00:00`)
  const month = end.toLocaleDateString('es', { month: 'long' })
  return `semana del ${start.getDate()} al ${end.getDate()} de ${month}`
}

export function formatLongDay(date = new Date()) {
  const label = date.toLocaleDateString('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return label.charAt(0).toUpperCase() + label.slice(1)
}
