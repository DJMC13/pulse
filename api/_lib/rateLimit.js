import { getAdmin } from './supabaseAdmin.js'
import { rateLimited } from './http.js'

export function createRpcStore(admin = getAdmin()) {
  return async ({ userId, key, max, windowSeconds }) => {
    const { data, error } = await admin.rpc('hit_rate_limit', {
      p_user: userId,
      p_key: key,
      p_max: max,
      p_window_seconds: windowSeconds,
    })
    if (error) throw error
    return data === true
  }
}

export function createMemoryStore(now = () => Date.now()) {
  const hits = new Map()
  return async ({ userId, key, max, windowSeconds }) => {
    const id = `${userId}:${key}`
    const cutoff = now() - windowSeconds * 1000
    const recent = (hits.get(id) ?? []).filter((t) => t > cutoff)
    if (recent.length >= max) {
      hits.set(id, recent)
      return false
    }
    hits.set(id, [...recent, now()])
    return true
  }
}

// Fail open: a broken limiter must not block the check-in flow.
export async function enforceRateLimit(
  { userId, key = 'ai', max = 30, windowSeconds = 600 },
  store = createRpcStore(),
) {
  let allowed
  try {
    allowed = await store({ userId, key, max, windowSeconds })
  } catch (error) {
    console.error('rate limit store failed', error)
    return
  }
  if (!allowed) throw rateLimited()
}
