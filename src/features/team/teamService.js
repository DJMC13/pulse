import { supabase } from '@/lib/supabase'

export async function listMembers(teamId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .eq('team_id', teamId)
    .order('full_name')
  if (error) throw error
  return data
}
