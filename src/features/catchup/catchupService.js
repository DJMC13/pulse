import { supabase } from '@/lib/supabase'
import { apiRequest } from '@/lib/api'

export function requestCatchup({ dateFrom, dateTo, refresh = false }) {
  return apiRequest('/catchup', {
    body: { date_from: dateFrom, date_to: dateTo, refresh },
  })
}

export async function lastCheckinDateBefore(userId, date) {
  const { data, error } = await supabase
    .from('checkins')
    .select('date')
    .eq('user_id', userId)
    .lt('date', date)
    .order('date', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data?.date ?? null
}
