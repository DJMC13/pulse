import { csvCell, downloadFile } from '@/lib/download'

export function exportDashboardCsv({ blockers, alerts, streaks }) {
  const rows = [
    ['seccion', 'persona', 'detalle', 'valor'],
    ...blockers.map((b) => ['bloqueo', b.who, b.content, b.date]),
    ...alerts.map((a) => [
      'alerta',
      [a.item_a, a.item_b].map((i) => i?.profile?.full_name ?? '').join(' / '),
      a.ai_explanation ?? '',
      `${Math.round(a.similarity * 100)}% ${a.status}`,
    ]),
    ...streaks.map((s) => ['racha', s.name, 'dias habiles', s.streak]),
  ]
  const csv = rows.map((row) => row.map(csvCell).join(',')).join('\n')
  downloadFile('dashboard-del-equipo.csv', csv, 'text/csv')
}
