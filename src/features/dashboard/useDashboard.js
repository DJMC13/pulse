import { daysSince } from '@/lib/dates'
import { detectorPrecision } from '@/features/alerts/alertFilters'
import { useAlerts } from '@/features/alerts/useAlerts'
import { useTeamOverview } from '@/features/team/useTeamOverview'

const ALERT_WINDOW_DAYS = 7

export function useDashboard(teamId) {
  const overview = useTeamOverview(teamId)
  const alerts = useAlerts()
  const all = alerts.data ?? []
  return {
    overview,
    alerts,
    openCount: all.filter((alert) => alert.status === 'open').length,
    recentAlerts: all.filter(
      (alert) =>
        alert.status === 'open' ||
        daysSince(alert.created_at.slice(0, 10)) <= ALERT_WINDOW_DAYS,
    ),
    precision: detectorPrecision(all),
  }
}
