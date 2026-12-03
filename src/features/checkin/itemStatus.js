export const STATUSES = [
  { value: 'todo', label: 'Por hacer', dot: 'bg-faint' },
  { value: 'in_progress', label: 'En curso', dot: 'bg-warn' },
  { value: 'done', label: 'Listo', dot: 'bg-ok' },
]

export function statusMeta(value) {
  return STATUSES.find((status) => status.value === value) ?? STATUSES[0]
}

export function countDone(items, statusOf) {
  return items.filter((item) => statusOf(item) === 'done').length
}
