import { supabase } from '@/lib/supabase'
import { withStatusFallback } from '@/features/checkin/statusFallback'

export async function listCheckins(sinceDate) {
  const { data, error } = await withStatusFallback((withStatus) =>
    supabase
      .from('checkins')
      .select(
        `id, date, user_id, ai_status, created_at, profile:profiles(full_name, role), checkin_items(id, kind, content${withStatus ? ', status' : ''})`,
      )
      .gte('date', sinceDate)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false }),
  )
  if (error) throw error
  return data
}
