import { supabase } from '@/lib/supabase'

const LIMIT = 100
const SELECT = `id, team_id, author_id, body, mentions, alert_id, created_at,
  author:profiles(full_name),
  alert:duplicate_alerts(ai_explanation, item:checkin_items!duplicate_alerts_item_a_fkey(content))`

export async function listMessages() {
  const { data, error } = await supabase
    .from('messages')
    .select(SELECT)
    .order('created_at', { ascending: false })
    .limit(LIMIT)
  if (error) throw error
  return data.reverse()
}

export async function fetchMessage(id) {
  const { data, error } = await supabase
    .from('messages')
    .select(SELECT)
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function sendMessage({ teamId, authorId, body, mentions, alertId }) {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      team_id: teamId,
      author_id: authorId,
      body,
      mentions,
      alert_id: alertId ?? null,
    })
    .select(SELECT)
    .single()
  if (error) throw error
  return data
}

export async function countUnreadMentions(userId, since) {
  const { count, error } = await supabase
    .from('messages')
    .select('id', { count: 'exact', head: true })
    .contains('mentions', [userId])
    .neq('author_id', userId)
    .gt('created_at', since)
  if (error) throw error
  return count ?? 0
}

export function subscribeToMessages(teamId, scope, onInsert) {
  const channel = supabase
    .channel(`messages:${scope}:${teamId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `team_id=eq.${teamId}`,
      },
      (payload) => onInsert(payload.new),
    )
    .subscribe()
  return () => supabase.removeChannel(channel)
}
