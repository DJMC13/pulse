import { useAuth } from '@/hooks/useAuth'

export function useProfile() {
  const { profile } = useAuth()
  return {
    profile,
    team: profile?.team ?? null,
    teamId: profile?.team_id ?? null,
    userId: profile?.id ?? null,
    isLead: profile?.role === 'lead',
  }
}
