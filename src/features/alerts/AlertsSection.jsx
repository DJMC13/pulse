import Card from '@/components/Card'
import ErrorState from '@/components/ErrorState'
import Eyebrow from '@/components/Eyebrow'
import { SkeletonList } from '@/components/Skeleton'
import AlertList from '@/features/alerts/AlertList'

export default function AlertsSection({ alerts, myAlerts }) {
  return (
    <section aria-labelledby="ai-alerts" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="ai-alerts" className="text-[13px] font-semibold">
          Alertas de la IA
        </h2>
        {alerts.data && (
          <Eyebrow className="normal-case tracking-normal">
            {myAlerts.length === 1 ? '1 abierta' : `${myAlerts.length} abiertas`}
          </Eyebrow>
        )}
      </div>
      {alerts.error && <ErrorState error={alerts.error} onRetry={alerts.reload} />}
      {alerts.loading && <SkeletonList count={1} className="h-48" />}
      {alerts.data && myAlerts.length === 0 && (
        <Card className="p-4">
          <p className="text-[13px] text-muted">
            Sin alertas. Si alguien trabaja en algo parecido a lo tuyo, la IA te avisará
            aquí.
          </p>
        </Card>
      )}
      {alerts.data && myAlerts.length > 0 && (
        <AlertList
          alerts={myAlerts}
          resolvingId={alerts.resolvingId}
          onResolve={alerts.resolve}
        />
      )}
    </section>
  )
}
