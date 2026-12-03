import { supabase } from '@/lib/supabase'

export async function updateItemStatus(id, status) {
  const { error } = await supabase.from('checkin_items').update({ status }).eq('id', id)
  if (error) throw error
}
