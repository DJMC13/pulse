import { downloadFile } from '@/lib/download'
import { formatDay } from '@/lib/dates'
import { itemsOfKind } from '@/lib/groupBy'

const SECTIONS = [
  ['done', 'Hizo'],
  ['planned', 'Hará'],
  ['blocker', 'Bloqueos'],
]

function checkinMarkdown(checkin) {
  const lines = [`### ${checkin.profile?.full_name ?? 'Alguien'}`]
  for (const [kind, label] of SECTIONS) {
    const items = itemsOfKind(checkin.checkin_items, kind)
    if (!items.length) continue
    lines.push(`**${label}**`, ...items.map((item) => `- ${item.content}`))
  }
  return lines.join('\n')
}

export function exportFeedMarkdown(days) {
  const body = days
    .map(
      ([date, list]) =>
        `## ${formatDay(date)}\n\n${list.map(checkinMarkdown).join('\n\n')}`,
    )
    .join('\n\n')
  downloadFile('feed-del-equipo.md', `# Feed del equipo\n\n${body}\n`, 'text/markdown')
}
