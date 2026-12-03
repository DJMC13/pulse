import Button from '@/components/Button'
import EmptyState from '@/components/EmptyState'
import ErrorState from '@/components/ErrorState'
import Eyebrow from '@/components/Eyebrow'
import PageHeader from '@/components/PageHeader'
import { SkeletonList } from '@/components/Skeleton'
import { useProfile } from '@/hooks/useProfile'
import { dayHeading } from '@/lib/dates'
import CheckinCard from '@/features/feed/CheckinCard'
import PersonFilter from '@/features/feed/PersonFilter'
import { exportFeedMarkdown } from '@/features/feed/exportFeed'
import { useFeed } from '@/features/feed/useFeed'

export default function FeedPage() {
  const { teamId } = useProfile()
  const { checkins, members, badges, personId, setPersonId, days } = useFeed(teamId)

  return (
    <>
      <PageHeader
        title="Feed del equipo"
        subtitle="Lo que reportó el equipo, día por día. Sin reuniones."
      >
        <Button
          variant="secondary"
          disabled={!days.length}
          onClick={() => exportFeedMarkdown(days)}
        >
          Exportar resumen
        </Button>
      </PageHeader>
      <div className="mb-6">
        <PersonFilter members={members} value={personId} onChange={setPersonId} />
      </div>
      {checkins.error && <ErrorState error={checkins.error} onRetry={checkins.reload} />}
      {checkins.loading && <SkeletonList count={3} className="h-28" />}
      {checkins.data && !days.length && (
        <EmptyState title="Sin check-ins">
          Nadie ha enviado check-ins en las últimas dos semanas para este filtro.
        </EmptyState>
      )}
      <div className="space-y-7">
        {days.map(([date, list]) => (
          <section key={date} aria-labelledby={`day-${date}`}>
            <h2 id={`day-${date}`} className="mb-3">
              <Eyebrow>{dayHeading(date)}</Eyebrow>
            </h2>
            <div className="space-y-3">
              {list.map((checkin) => (
                <CheckinCard
                  key={checkin.id}
                  checkin={checkin}
                  badge={badges.get(checkin.id)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
