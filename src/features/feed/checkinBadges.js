export function buildBadges(alerts, decisions) {
  const badges = new Map()
  const entry = (id) => {
    if (!badges.has(id)) badges.set(id, { duplicateWith: null, decisions: 0 })
    return badges.get(id)
  }
  for (const alert of alerts) {
    if (alert.status !== 'open') continue
    const [a, b] = [alert.item_a, alert.item_b]
    if (a?.checkin_id) entry(a.checkin_id).duplicateWith ??= b?.profile?.full_name
    if (b?.checkin_id) entry(b.checkin_id).duplicateWith ??= a?.profile?.full_name
  }
  for (const decision of decisions) {
    if (decision.source_checkin_id) entry(decision.source_checkin_id).decisions += 1
  }
  return badges
}
