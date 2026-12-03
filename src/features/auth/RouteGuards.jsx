import { Navigate, Outlet } from 'react-router-dom'
import { SkeletonList } from '@/components/Skeleton'
import { useAuth } from '@/hooks/useAuth'

function Loading() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <SkeletonList count={2} />
    </div>
  )
}

export function RequireTeam() {
  const { user, profile, loading } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  if (!profile?.team_id) return <Navigate to="/onboarding" replace />
  return <Outlet />
}

export function RequireLead() {
  const { profile } = useAuth()
  if (profile?.role !== 'lead') return <Navigate to="/" replace />
  return <Outlet />
}

export function RequireSession() {
  const { user, profile, loading } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  if (profile?.team_id) return <Navigate to="/" replace />
  return <Outlet />
}

export function RedirectIfSignedIn() {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  if (user) return <Navigate to="/" replace />
  return <Outlet />
}
