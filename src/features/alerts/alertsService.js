import { supabase } from '@/lib/supabase'
import { apiRequest } from '@/lib/api'

const ITEM = 'content, user_id, checkin_id, profile:profiles(full_name)'
const SELECT = `id, similarity, ai_explanation, status, created_at,
  item_a:checkin_items!duplicate_alerts_item_a_fkey(${ITEM}),
  item_b:checkin_items!duplicate_alerts_item_b_fkey(${ITEM})`

export async function listAlerts() {
  const { data, error } = await supabase
    .from('duplicate_alerts')
    .select(SELECT)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export function resolveAlert(id, status) {
  return apiRequest(`/alerts/${id}`, { method: 'PATCH', body: { status } })
}
