import { getAdmin } from './supabaseAdmin.js'
import { badRequest, unauthorized } from './http.js'

export function extractBearerToken(req) {
  const header = req.headers?.authorization ?? req.headers?.Authorization ?? ''
  const match = /^Bearer\s+(.+)$/i.exec(header)
  return match ? match[1].trim() : null
}

export async function authenticate(req, injectedAdmin) {
  const token = extractBearerToken(req)
  if (!token) throw unauthorized()
  const admin = injectedAdmin ?? getAdmin()

  const { data, error } = await admin.auth.getUser(token)
  if (error || !data?.user) throw unauthorized()

  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('id, team_id, full_name, role')
    .eq('id', data.user.id)
    .maybeSingle()
  if (profileError) throw profileError
  if (!profile?.team_id) throw badRequest('Primero debes crear o unirte a un equipo')

  return { admin, user: data.user, profile }
}
