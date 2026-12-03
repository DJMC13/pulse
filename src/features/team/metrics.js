import { itemsOfKind } from '@/lib/groupBy'
import { daysSince } from '@/lib/dates'

export function activeBlockers(checkins, sinceDate) {
  return checkins
    .filter((checkin) => checkin.date >= sinceDate)
    .flatMap((checkin) =>
      itemsOfKind(checkin.checkin_items, 'blocker').map((item) => ({
        id: item.id,
        content: item.content,
        date: checkin.date,
        age: daysSince(checkin.date),
        who: checkin.profile?.full_name ?? 'Alguien',
      })),
    )
}

export function ageLabel(age) {
  if (age <= 0) return 'hoy'
  return age === 1 ? '1 día' : `${age} días`
}

export function missingToday(members, checkins, today) {
  const done = new Set(checkins.filter((c) => c.date === today).map((c) => c.user_id))
  return members.filter((member) => !done.has(member.id))
}

export function streaksWithNames(streaks, members) {
  const names = new Map(members.map((member) => [member.id, member.full_name]))
  return streaks
    .map((row) => ({
      userId: row.user_id,
      streak: row.streak,
      name: names.get(row.user_id) ?? '—',
    }))
    .sort((a, b) => b.streak - a.streak)
}
