import { decisionsPrompt, duplicateCheckPrompt } from './ai/prompts.js'
import { buildCheckinText } from './checkinText.js'
import {
  getThreshold,
  pairKey,
  selectNewCandidates,
  toAlertRow,
  windowStart,
} from './duplicates.js'
import { decisionsSchema, duplicateVerdictSchema } from './schemas.js'
import { generateValidated } from './validate.js'

async function storeEmbeddings(admin, items, vectors) {
  const results = await Promise.all(
    items.map((item, i) =>
      admin.from('checkin_items').update({ embedding: vectors[i] }).eq('id', item.id),
    ),
  )
  const failed = results.find((r) => r.error)
  if (failed) throw failed.error
}

async function findMatches({ admin, checkin, items, vectors, threshold }) {
  const since = windowStart(checkin.date)
  const matches = []
  for (const [index, item] of items.entries()) {
    if (item.kind !== 'planned') continue
    const { data, error } = await admin.rpc('match_items', {
      query_embedding: vectors[index],
      p_team: checkin.team_id,
      p_exclude_user: checkin.user_id,
      p_since: since,
      p_threshold: threshold,
      p_limit: 3,
    })
    if (error) throw error
    for (const match of data ?? []) matches.push({ sourceItemId: item.id, sourceContent: item.content, match })
  }
  return matches
}

async function loadExistingPairKeys(admin, itemIds) {
  const list = itemIds.join(',')
  const { data, error } = await admin
    .from('duplicate_alerts')
    .select('item_a, item_b')
    .or(`item_a.in.(${list}),item_b.in.(${list})`)
  if (error) throw error
  return (data ?? []).map((row) => pairKey(row.item_a, row.item_b))
}

async function loadNames(admin, userIds) {
  const { data, error } = await admin.from('profiles').select('id, full_name').in('id', userIds)
  if (error) throw error
  return new Map((data ?? []).map((p) => [p.id, p.full_name]))
}

async function detectDuplicates({ admin, ai, checkin, items, vectors }) {
  const matches = await findMatches({ admin, checkin, items, vectors, threshold: getThreshold() })
  if (matches.length === 0) return 0

  const existing = await loadExistingPairKeys(admin, items.map((i) => i.id))
  const candidates = selectNewCandidates(matches, existing)
  if (candidates.length === 0) return 0

  const names = await loadNames(admin, [checkin.user_id, ...candidates.map((c) => c.match.user_id)])
  const rows = []
  for (const candidate of candidates) {
    const verdict = await generateValidated({
      schema: duplicateVerdictSchema,
      generateText: ai.generateText,
      ...duplicateCheckPrompt({
        nameA: names.get(checkin.user_id) ?? 'Miembro A',
        contentA: candidate.sourceContent,
        nameB: names.get(candidate.match.user_id) ?? 'Miembro B',
        contentB: candidate.match.content,
      }),
    })
    if (verdict.is_duplicate) {
      rows.push(
        toAlertRow({
          teamId: checkin.team_id,
          sourceItemId: candidate.sourceItemId,
          match: candidate.match,
          explanation: verdict.explanation,
        }),
      )
    }
  }
  if (rows.length === 0) return 0

  const { data, error } = await admin
    .from('duplicate_alerts')
    .upsert(rows, { onConflict: 'item_a,item_b', ignoreDuplicates: true })
    .select('id')
  if (error) throw error
  return data?.length ?? 0
}

async function extractDecisions({ admin, ai, checkin, items }) {
  const { decisions } = await generateValidated({
    schema: decisionsSchema,
    generateText: ai.generateText,
    ...decisionsPrompt(buildCheckinText(items)),
  })

  const { error: deleteError } = await admin
    .from('decisions')
    .delete()
    .eq('source_checkin_id', checkin.id)
  if (deleteError) throw deleteError
  if (decisions.length === 0) return 0

  const rows = decisions.map((d) => ({
    team_id: checkin.team_id,
    author_id: checkin.user_id,
    source_checkin_id: checkin.id,
    summary: d.summary,
  }))
  const { error } = await admin.from('decisions').insert(rows)
  if (error) throw error
  return rows.length
}

export async function analyzeCheckin({ admin, ai, checkin, extractDecisionsEnabled = true }) {
  const counts = { alerts_created: 0, decisions_created: 0 }
  const { data: items, error } = await admin
    .from('checkin_items')
    .select('id, kind, content')
    .eq('checkin_id', checkin.id)
    .order('created_at')
  if (error) throw error
  if (!items?.length) return counts

  const vectors = await ai.embed(items.map((i) => i.content))
  await storeEmbeddings(admin, items, vectors)

  counts.alerts_created = await detectDuplicates({ admin, ai, checkin, items, vectors })
  if (extractDecisionsEnabled) {
    counts.decisions_created = await extractDecisions({ admin, ai, checkin, items })
  }
  return counts
}
