import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { AuthContext } from '@/hooks/authContext'
import { fetchProfile, signOut } from '@/features/auth/authService'

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined)
  const [profileState, setProfileState] = useState({ userId: null, profile: null })
  const userId = session?.user?.id ?? null

  useEffect(() => {
    let alive = true
    supabase.auth.getSession().then(({ data }) => alive && setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => {
      alive = false
      data.subscription.unsubscribe()
    }
  }, [])

  const loadProfile = useCallback(async (id) => {
    const profile = await fetchProfile(id).catch(() => null)
    setProfileState({ userId: id, profile })
  }, [])

  useEffect(() => {
    if (!userId) return undefined
    let alive = true
    fetchProfile(userId)
      .catch(() => null)
      .then((profile) => alive && setProfileState({ userId, profile }))
    return () => {
      alive = false
    }
  }, [userId])

  const refreshProfile = useCallback(() => loadProfile(userId), [loadProfile, userId])

  const value = useMemo(() => {
    const profileLoading = Boolean(userId) && profileState.userId !== userId
    return {
      session,
      user: session?.user ?? null,
      profile: userId && !profileLoading ? profileState.profile : null,
      loading: session === undefined || profileLoading,
      refreshProfile,
      signOut,
    }
  }, [session, userId, profileState, refreshProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
