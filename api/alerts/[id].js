import { authenticate } from '../_lib/auth.js'
import { badRequest, readBody, route } from '../_lib/http.js'
import { alertBodySchema, alertIdSchema } from '../_lib/schemas.js'
import { parseInput } from '../_lib/validate.js'

export async function updateAlertHandler(req) {
  const { admin, profile } = await authenticate(req)
  const id = parseInput(alertIdSchema, req.query?.id)
  const { status } = parseInput(alertBodySchema, readBody(req))

  const { data, error } = await admin
    .from('duplicate_alerts')
    .update({ status })
    .eq('id', id)
    .eq('team_id', profile.team_id)
    .select('id, status')
    .maybeSingle()
  if (error) throw error
  if (!data) throw badRequest('Alerta no encontrada')
  return data
}

export default route('PATCH', updateAlertHandler)
