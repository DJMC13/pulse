import { catchupPrompt } from './_lib/ai/prompts.js'
import { defaultAi } from './_lib/ai/provider.js'
import { authenticate } from './_lib/auth.js'
import { formatCheckinsForPrompt, formatDecisionsForPrompt } from './_lib/checkinText.js'
import { readBody, route } from './_lib/http.js'
import { enforceRateLimit } from './_lib/rateLimit.js'
import { catchupBodySchema, catchupResultSchema } from './_lib/schemas.js'
import { generateValidated, parseInput } from './_lib/validate.js'

const CACHE_TTL_MINUTES = Number(process.env.CATCHUP_TTL_MINUTES) || 360
const EMPTY_RESULT = catchupResultSchema.parse({})

async function readCache(admin, userId, from, to) {
  const since = new Date(Date.now() - CACHE_TTL_MINUTES * 60_000).toISOString()
  const { data, error } = await admin
    .from('catchup_cache')
    .select('result')
    .eq('user_id', userId)
    .eq('date_from', from)
    .eq('date_to', to)
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data?.result ?? null
}

async function writeCache(admin, userId, from, to, result) {
  await admin.from('catchup_cache').delete().eq('user_id', userId).eq('date_from', from).eq('date_to', to)
  const { error } = await admin
    .from('catchup_cache')
    .insert({ user_id: userId, date_from: from, date_to: to, result })
  if (error) throw error
}

async function loadActivity(admin, teamId, from, to) {
  const [checkinsRes, decisionsRes] = await Promise.all([
    admin
      .from('checkins')
      .select('date, profiles(full_name), checkin_items(kind, content)')
      .eq('team_id', teamId)
      .gte('date', from)
      .lte('date', to),
    admin
      .from('decisions')
      .select('summary, created_at, profiles(full_name)')
      .eq('team_id', teamId)
      .gte('created_at', `${from}T00:00:00Z`)
      .lte('created_at', `${to}T23:59:59.999Z`)
      .order('created_at'),
  ])
  if (checkinsRes.error) throw checkinsRes.error
  if (decisionsRes.error) throw decisionsRes.error

  const checkins = checkinsRes.data.map((c) => ({
    date: c.date,
    author: c.profiles?.full_name ?? 'Alguien',
    items: c.checkin_items ?? [],
  }))
  const decisions = decisionsRes.data.map((d) => ({
    date: d.created_at.slice(0, 10),
    author: d.profiles?.full_name ?? 'Alguien',
    summary: d.summary,
  }))
  return { checkins, decisions }
}

export async function catchupHandler(req, ai = defaultAi) {
  const { admin, profile } = await authenticate(req)
  const body = parseInput(catchupBodySchema, readBody(req))
  const { date_from: from, date_to: to } = body

  if (!body.refresh) {
    const cached = await readCache(admin, profile.id, from, to)
    if (cached) return { cached: true, result: cached }
  }

  const { checkins, decisions } = await loadActivity(admin, profile.team_id, from, to)
  if (checkins.length === 0 && decisions.length === 0) return { cached: false, result: EMPTY_RESULT }

  await enforceRateLimit({ userId: profile.id, key: 'ai' })
  const result = await generateValidated({
    schema: catchupResultSchema,
    generateText: ai.generateText,
    ...catchupPrompt({
      name: profile.full_name,
      from,
      to,
      checkinsText: formatCheckinsForPrompt(checkins),
      decisionsText: formatDecisionsForPrompt(decisions),
    }),
  })
  await writeCache(admin, profile.id, from, to, result)
  return { cached: false, result }
}

export default route('POST', (req) => catchupHandler(req))
