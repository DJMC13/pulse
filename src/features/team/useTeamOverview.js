import { useAsync } from '@/hooks/useAsync'
import { daysAgoISO, todayISO } from '@/lib/dates'
import { listCheckins } from '@/features/feed/feedService'
import { fetchStreaks } from '@/features/team/streaksService'
import { listMembers } from '@/features/team/teamService'
import { activeBlockers, missingToday, streaksWithNames } from '@/features/team/metrics'

const BLOCKER_WINDOW_DAYS = 3

export function useTeamOverview(teamId) {
  return useAsync(async () => {
    const since = daysAgoISO(BLOCKER_WINDOW_DAYS)
    const [checkins, members, streaks] = await Promise.all([
      listCheckins(since),
      listMembers(teamId),
      fetchStreaks(),
    ])
    const missing = missingToday(members, checkins, todayISO())
    return {
      members,
      missing,
      checkedInToday: members.length - missing.length,
      blockers: activeBlockers(checkins, since),
      streaks: streaksWithNames(streaks, members),
    }
  }, [teamId])
}
