import { supabase } from '@/lib/supabase'

export async function fetchStreaks() {
  const { data, error } = await supabase.rpc('get_streaks')
  if (error) throw error
  return data
}
