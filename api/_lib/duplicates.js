export const DEFAULT_THRESHOLD = 0.8
export const DEFAULT_WINDOW_DAYS = 7
export const MAX_CANDIDATES_PER_CHECKIN = 10

export function getThreshold(env = process.env) {
  const value = Number(env.DUP_THRESHOLD)
  return Number.isFinite(value) && value > 0 && value <= 1 ? value : DEFAULT_THRESHOLD
}

export function normalizePair(idA, idB) {
  return idA < idB ? [idA, idB] : [idB, idA]
}

export const pairKey = (idA, idB) => normalizePair(idA, idB).join('|')

export function windowStart(dateIso, days = DEFAULT_WINDOW_DAYS) {
  const start = new Date(`${dateIso}T00:00:00Z`)
  start.setUTCDate(start.getUTCDate() - days)
  return start.toISOString()
}

// matches: [{ sourceItemId, match: { id, user_id, content, similarity } }]
export function selectNewCandidates(matches, existingPairKeys, limit = MAX_CANDIDATES_PER_CHECKIN) {
  const seen = new Set(existingPairKeys)
  const candidates = []
  const ranked = [...matches].sort((a, b) => b.match.similarity - a.match.similarity)
  for (const entry of ranked) {
    const key = pairKey(entry.sourceItemId, entry.match.id)
    if (seen.has(key)) continue
    seen.add(key)
    candidates.push(entry)
    if (candidates.length >= limit) break
  }
  return candidates
}

export function toAlertRow({ teamId, sourceItemId, match, explanation }) {
  const [itemA, itemB] = normalizePair(sourceItemId, match.id)
  return {
    team_id: teamId,
    item_a: itemA,
    item_b: itemB,
    similarity: match.similarity,
    ai_explanation: explanation,
  }
}
