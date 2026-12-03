import { useAsync } from '@/hooks/useAsync'
import { todayISO } from '@/lib/dates'
import { getCheckinByDate } from '@/features/checkin/checkinService'

export function useTodayCheckin(userId) {
  return useAsync(() => getCheckinByDate(userId, todayISO()), [userId])
}
