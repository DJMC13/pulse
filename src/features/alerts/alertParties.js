export function alertParties(alert, userId) {
  const sides = [alert.item_a, alert.item_b].map((item) => ({
    userId: item?.user_id,
    name: item?.profile?.full_name ?? 'Alguien',
    content: item?.content ?? '',
  }))
  const mine = sides.findIndex((side) => side.userId === userId)
  const ordered = mine === 1 ? [sides[1], sides[0]] : sides
  const [first, second] = ordered.map((side) => ({
    ...side,
    label: side.userId === userId ? 'Tú' : side.name.split(' ')[0],
  }))
  return { first, second, involvesMe: mine !== -1 }
}
