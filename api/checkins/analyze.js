import { analyzeCheckin } from '../_lib/analysis.js'
import { defaultAi } from '../_lib/ai/provider.js'
import { authenticate } from '../_lib/auth.js'
import { badRequest, readBody, route } from '../_lib/http.js'
import { enforceRateLimit } from '../_lib/rateLimit.js'
import { analyzeBodySchema } from '../_lib/schemas.js'
import { AiUnavailableError } from '../_lib/ai/errors.js'
import { parseInput } from '../_lib/validate.js'

const FRIENDLY_FAILURE = 'No se pudo completar el análisis de IA. Tu check-in se guardó; puedes reintentar.'

async function loadOwnCheckin(admin, profile, checkinId) {
  const { data, error } = await admin
    .from('checkins')
    .select('id, team_id, user_id, date')
    .eq('id', checkinId)
    .eq('team_id', profile.team_id)
    .eq('user_id', profile.id)
    .maybeSingle()
  if (error) throw error
  if (!data) throw badRequest('Check-in no encontrado')
  return data
}

const setStatus = (admin, id, ai_status) => admin.from('checkins').update({ ai_status }).eq('id', id)

export async function analyzeHandler(req, ai = defaultAi) {
  const { admin, profile } = await authenticate(req)
  const { checkin_id } = parseInput(analyzeBodySchema, readBody(req))
  const checkin = await loadOwnCheckin(admin, profile, checkin_id)
  await enforceRateLimit({ userId: profile.id, key: 'ai' })

  try {
    const counts = await analyzeCheckin({ admin, ai, checkin })
    await setStatus(admin, checkin.id, 'done')
    return { ai_status: 'done', ...counts }
  } catch (error) {
    if (!(error instanceof AiUnavailableError)) {
      console.error('analyze failed', error)
    }
    await setStatus(admin, checkin.id, 'failed')
    return { ai_status: 'failed', alerts_created: 0, decisions_created: 0, error: FRIENDLY_FAILURE }
  }
}

export default route('POST', (req) => analyzeHandler(req))
