import { daysAgoISO, todayISO } from '@/lib/dates'

export const PRESETS = [
  { id: 'vacation', label: 'Mis vacaciones' },
  { id: 'week', label: 'Última semana' },
  { id: 'yesterday', label: 'Ayer' },
]

export function staticPresetRange(id) {
  if (id === 'yesterday') return { dateFrom: daysAgoISO(1), dateTo: daysAgoISO(1) }
  return { dateFrom: daysAgoISO(7), dateTo: todayISO() }
}
