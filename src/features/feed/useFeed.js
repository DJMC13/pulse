import { useState } from 'react'
import { useAsync } from '@/hooks/useAsync'
import { daysAgoISO } from '@/lib/dates'
import { groupBy } from '@/lib/groupBy'
import { listAlerts } from '@/features/alerts/alertsService'
import { listDecisions } from '@/features/decisions/decisionsService'
import { buildBadges } from '@/features/feed/checkinBadges'
import { listCheckins } from '@/features/feed/feedService'
import { listMembers } from '@/features/team/teamService'

const FEED_DAYS = 14

export function useFeed(teamId) {
  const checkins = useAsync(() => listCheckins(daysAgoISO(FEED_DAYS)), [])
  const members = useAsync(() => listMembers(teamId), [teamId])
  const badges = useAsync(async () => {
    const [alerts, decisions] = await Promise.all([
      listAlerts().catch(() => []),
      listDecisions('').catch(() => []),
    ])
    return buildBadges(alerts, decisions)
  }, [])
  const [personId, setPersonId] = useState('')

  const visible = (checkins.data ?? []).filter((c) => !personId || c.user_id === personId)
  const days = [...groupBy(visible, (c) => c.date).entries()]
  return {
    checkins,
    members: members.data ?? [],
    badges: badges.data ?? new Map(),
    personId,
    setPersonId,
    days,
  }
}
