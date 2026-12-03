import Button from '@/components/Button'
import Chip from '@/components/Chip'
import ErrorState from '@/components/ErrorState'
import PageHeader from '@/components/PageHeader'
import { SkeletonList } from '@/components/Skeleton'
import { useProfile } from '@/hooks/useProfile'
import { formatWeekLabel, weekRange } from '@/lib/dates'
import { plural } from '@/lib/labels'
import AlertsPanel from '@/features/dashboard/AlertsPanel'
import BlockersPanel from '@/features/dashboard/BlockersPanel'
import StatCard from '@/features/dashboard/StatCard'
import StreaksPanel from '@/features/dashboard/StreaksPanel'
import WeekSummaryCard from '@/features/dashboard/WeekSummaryCard'
import { exportDashboardCsv } from '@/features/dashboard/exportDashboard'
import { useDashboard } from '@/features/dashboard/useDashboard'
import { useWeekSummary } from '@/features/dashboard/useWeekSummary'

function precisionLabel(precision) {
  if (precision.rate === null) return '—'
  return `${Math.round(precision.rate * 100)}%`
}

export default function DashboardPage() {
  const { teamId, team } = useProfile()
  const { overview, alerts, openCount, recentAlerts, precision } = useDashboard(teamId)
  const summary = useWeekSummary()
  const data = overview.data
  const total = data?.members.length ?? 0

  return (
    <>
      <PageHeader
        title="Dashboard del equipo"
        subtitle={`Vista del tech lead · ${formatWeekLabel(weekRange())}`}
      >
        {data && (
          <>
            <Chip tone="blue">
              {team?.name ?? 'Equipo'} · {plural(total, 'persona', 'personas')}
            </Chip>
            <Button
              variant="secondary"
              onClick={() =>
                exportDashboardCsv({
                  blockers: data.blockers,
                  alerts: alerts.data ?? [],
                  streaks: data.streaks,
                })
              }
            >
              Exportar
            </Button>
          </>
        )}
      </PageHeader>
      {overview.error && <ErrorState error={overview.error} onRetry={overview.reload} />}
      {overview.loading && <SkeletonList count={2} className="h-32" />}
      {data && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="Check-ins hoy"
              value={`${data.checkedInToday}/${total}`}
              hint={plural(data.missing.length, 'pendiente', 'pendientes')}
            />
            <StatCard
              label="Bloqueos activos"
              value={data.blockers.length}
              hint="últimos 3 días"
              tone="text-warn"
            />
            <StatCard
              label="Alertas de duplicidad"
              value={openCount}
              hint={openCount === 1 ? 'abierta' : 'abiertas'}
              tone="text-danger"
            />
            <StatCard
              label="Precisión del detector"
              value={precisionLabel(precision)}
              hint={`${precision.confirmed} de ${precision.reviewed} confirmadas`}
              tone="text-ok"
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <BlockersPanel blockers={data.blockers} />
            {alerts.error && <ErrorState error={alerts.error} onRetry={alerts.reload} />}
            {alerts.data && (
              <AlertsPanel
                alerts={recentAlerts}
                resolvingId={alerts.resolvingId}
                onResolve={alerts.resolve}
              />
            )}
          </div>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <StreaksPanel streaks={data.streaks} />
            <WeekSummaryCard summary={summary} />
          </div>
        </div>
      )}
    </>
  )
}
