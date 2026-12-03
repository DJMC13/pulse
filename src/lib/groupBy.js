export function groupBy(list, getKey) {
  const groups = new Map()
  for (const item of list) {
    const key = getKey(item)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(item)
  }
  return groups
}

export function itemsOfKind(items, kind) {
  return (items ?? []).filter((item) => item.kind === kind)
}
