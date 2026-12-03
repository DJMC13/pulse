const KIND_LABELS = { done: 'Hice', planned: 'Haré', blocker: 'Bloqueos' }
const KINDS = ['done', 'planned', 'blocker']

export function itemsByKind(items) {
  return Object.fromEntries(KINDS.map((kind) => [kind, items.filter((i) => i.kind === kind)]))
}

export function buildCheckinText(items) {
  const grouped = itemsByKind(items)
  return KINDS.filter((kind) => grouped[kind].length > 0)
    .map((kind) => `${KIND_LABELS[kind]}:\n${grouped[kind].map((i) => `- ${i.content}`).join('\n')}`)
    .join('\n')
}

const clip = (text, max) => (text.length > max ? `${text.slice(0, max - 1)}…` : text)

function formatCheckin({ date, author, items }, maxItemChars) {
  const grouped = itemsByKind(items)
  const parts = KINDS.filter((kind) => grouped[kind].length > 0).map(
    (kind) => `${KIND_LABELS[kind]}: ${grouped[kind].map((i) => clip(i.content, maxItemChars)).join('; ')}`,
  )
  return `[${date}] ${author} | ${parts.join(' | ')}`
}

// Shrinks item length first, then drops the oldest check-ins, until it fits.
export function formatCheckinsForPrompt(checkins, maxChars = 24000) {
  const sorted = [...checkins].sort((a, b) => a.date.localeCompare(b.date))
  for (const maxItemChars of [400, 200, 120, 80]) {
    const lines = sorted.map((c) => formatCheckin(c, maxItemChars))
    if (lines.join('\n').length <= maxChars) return lines.join('\n')
  }
  const lines = sorted.map((c) => formatCheckin(c, 80))
  while (lines.length > 1 && lines.join('\n').length > maxChars) lines.shift()
  return lines.join('\n')
}

export function formatDecisionsForPrompt(decisions) {
  if (decisions.length === 0) return 'Ninguna'
  return decisions.map((d) => `- [${d.date}] ${d.author}: ${d.summary}`).join('\n')
}
