import { supabase } from '@/lib/supabase'

export async function listDecisions(search) {
  let query = supabase
    .from('decisions')
    .select('id, summary, created_at, source_checkin_id, author:profiles(full_name)')
    .order('created_at', { ascending: false })
    .limit(100)
  const term = search.trim().replace(/[%,]/g, ' ')
  if (term) query = query.ilike('summary', `%${term}%`)
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function createDecision({ teamId, authorId, summary }) {
  const { error } = await supabase.from('decisions').insert({
    team_id: teamId,
    author_id: authorId,
    source_checkin_id: null,
    summary,
  })
  if (error) throw error
}
