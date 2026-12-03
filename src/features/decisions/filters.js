export const FILTERS = [
  { id: 'all', label: 'Todas' },
  { id: 'month', label: 'Este mes' },
  { id: 'ai', label: 'Detectadas por IA' },
  { id: 'manual', label: 'Manuales' },
]

export function isManual(decision) {
  return !decision.source_checkin_id
}

function sameMonth(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
}

export function applyFilter(decisions, filter) {
  if (filter === 'month') return decisions.filter((d) => sameMonth(d.created_at))
  if (filter === 'ai') return decisions.filter((d) => !isManual(d))
  if (filter === 'manual') return decisions.filter(isManual)
  return decisions
}
