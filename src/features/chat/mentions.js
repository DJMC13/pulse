const MAX_SUGGESTIONS = 6

export function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

export function findActiveMention(text, caret) {
  const head = text.slice(0, caret)
  const match = /(^|\s)@([^\s@]{0,30})$/.exec(head)
  if (!match) return null
  const query = match[2]
  return { start: head.length - query.length - 1, query }
}

export function filterMembers(members, query) {
  const needle = normalize(query)
  return members
    .map((member) => ({ member, at: normalize(member.full_name).indexOf(needle) }))
    .filter((entry) => entry.at !== -1)
    .sort((a, b) => a.at - b.at)
    .slice(0, MAX_SUGGESTIONS)
    .map((entry) => entry.member)
}

export function insertMention(text, active, caret, member) {
  const label = `@${member.full_name} `
  return {
    text: text.slice(0, active.start) + label + text.slice(caret),
    caret: active.start + label.length,
  }
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildPattern(members) {
  const names = members
    .map((member) => member.full_name)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
  if (!names.length) return null
  return new RegExp(`@(${names.join('|')})(?![\\p{L}\\d])`, 'gu')
}

export function splitByMentions(body, members) {
  const pattern = buildPattern(members)
  if (!pattern) return [{ text: body }]
  const byName = new Map(members.map((member) => [member.full_name, member]))
  const parts = []
  let last = 0
  for (const match of body.matchAll(pattern)) {
    if (match.index > last) parts.push({ text: body.slice(last, match.index) })
    parts.push({ text: match[0], member: byName.get(match[1]) })
    last = match.index + match[0].length
  }
  if (last < body.length) parts.push({ text: body.slice(last) })
  return parts
}

export function extractMentions(body, members) {
  const ids = splitByMentions(body, members)
    .filter((part) => part.member)
    .map((part) => part.member.id)
  return [...new Set(ids)]
}
