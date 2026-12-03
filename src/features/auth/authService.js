import { supabase } from '@/lib/supabase'

function unwrap({ data, error }) {
  if (error) throw error
  return data
}

export async function signIn(email, password) {
  return unwrap(await supabase.auth.signInWithPassword({ email, password }))
}

export async function signUp(email, password) {
  return unwrap(await supabase.auth.signUp({ email, password }))
}

export async function signOut() {
  unwrap(await supabase.auth.signOut())
}

export async function fetchProfile(userId) {
  const result = await supabase
    .from('profiles')
    .select('*, team:teams(id, name, invite_code)')
    .eq('id', userId)
    .maybeSingle()
  return unwrap(result)
}

export async function createTeam(teamName, fullName) {
  return unwrap(
    await supabase.rpc('create_team', { p_name: teamName, p_full_name: fullName }),
  )
}

export async function joinTeam(code, fullName) {
  return unwrap(
    await supabase.rpc('join_team', {
      p_code: code.trim().toUpperCase(),
      p_full_name: fullName,
    }),
  )
}
