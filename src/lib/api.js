import { supabase } from '@/lib/supabase'
import { ApiError } from '@/lib/errors'

async function accessToken() {
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token
}

export async function apiRequest(path, { method = 'POST', body } = {}) {
  const token = await accessToken()
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('No hay conexión con el servidor.', { code: 'network' })
  }
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new ApiError(payload.error || 'La solicitud falló.', {
      status: response.status,
      code: payload.code,
    })
  }
  return payload
}
