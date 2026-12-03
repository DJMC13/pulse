import Chip from '@/components/Chip'
import ErrorState from '@/components/ErrorState'
import PageHeader from '@/components/PageHeader'
import { SkeletonList } from '@/components/Skeleton'
import { useProfile } from '@/hooks/useProfile'
import { formatLongDay, greeting, todayISO } from '@/lib/dates'
import { involvesUser } from '@/features/alerts/alertFilters'
import AlertsSection from '@/features/alerts/AlertsSection'
import { useAlerts } from '@/features/alerts/useAlerts'
import ActivitiesCard from '@/features/checkin/ActivitiesCard'
import AiStatusBanner from '@/features/checkin/AiStatusBanner'
import CheckinForm from '@/features/checkin/CheckinForm'
import { valuesFromItems } from '@/features/checkin/formItems'
import { useCheckinSubmit } from '@/features/checkin/useCheckinSubmit'
import { useTodayCheckin } from '@/features/checkin/useTodayCheckin'
import PendingCheckinsCard from '@/features/team/PendingCheckinsCard'
import TeamBlockersCard from '@/features/team/TeamBlockersCard'
import { useTeamOverview } from '@/features/team/useTeamOverview'

function subtitleFor(snapshot) {
  const day = formatLongDay()
  if (!snapshot || !snapshot.members.length) return day
  const { checkedInToday, members } = snapshot
  return `${day} · ${checkedInToday} de ${members.length} personas ya hicieron su check-in`
}

export default function TodayPage() {
  const { profile, userId, teamId } = useProfile()
  const today = useTodayCheckin(userId)
  const alerts = useAlerts()
  const snapshot = useTeamOverview(teamId)
  const { phase, submit, retry } = useCheckinSubmit({
    userId,
    teamId,
    onDone: () => {
      today.reload()
      alerts.reload()
      snapshot.reload()
    },
  })

  const checkin = today.data
  const myAlerts = (alerts.data ?? []).filter(
    (alert) => alert.status === 'open' && involvesUser(alert, userId),
  )
  const streak = snapshot.data?.streaks.find((row) => row.userId === userId)?.streak ?? 0

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${profile.full_name.split(' ')[0]}`}
        subtitle={subtitleFor(snapshot.data)}
      >
        {streak > 0 && (
          <Chip tone="green">Racha de {streak === 1 ? '1 día' : `${streak} días`}</Chip>
        )}
      </PageHeader>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          {today.error && <ErrorState error={today.error} onRetry={today.reload} />}
          {today.loading && <SkeletonList count={1} className="h-96" />}
          {!today.loading && !today.error && (
            <>
              {checkin && (
                <AiStatusBanner
                  aiStatus={checkin.ai_status}
                  analyzing={phase === 'analyzing'}
                  onRetry={() => retry(checkin.id)}
                />
              )}
              {checkin && (
                <ActivitiesCard key={checkin.id} items={checkin.checkin_items} />
              )}
              <CheckinForm
                key={checkin?.id ?? 'new'}
                draftKey={`${userId}:${todayISO()}`}
                initialValues={
                  checkin ? valuesFromItems(checkin.checkin_items) : undefined
                }
                isUpdate={Boolean(checkin)}
                busy={phase !== 'idle'}
                onSubmit={submit}
              />
            </>
          )}
        </div>
        <div className="space-y-5">
          <AlertsSection alerts={alerts} myAlerts={myAlerts} />
          {snapshot.error && (
            <ErrorState error={snapshot.error} onRetry={snapshot.reload} />
          )}
          {snapshot.data && (
            <>
              <TeamBlockersCard blockers={snapshot.data.blockers} />
              <PendingCheckinsCard
                missing={snapshot.data.missing}
                total={snapshot.data.members.length}
              />
            </>
          )}
        </div>
      </div>
    </>
  )
}
