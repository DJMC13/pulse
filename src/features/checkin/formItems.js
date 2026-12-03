import { KINDS } from '@/features/checkin/checkinService'
import { itemsOfKind } from '@/lib/groupBy'

export function emptyValues() {
  return { done: [''], planned: [''], blocker: [''] }
}

export function valuesFromItems(items) {
  const values = emptyValues()
  for (const kind of KINDS) {
    const contents = itemsOfKind(items, kind).map((item) => item.content)
    if (contents.length) values[kind] = contents
  }
  return values
}

export function itemsFromValues(values) {
  return KINDS.flatMap((kind) =>
    values[kind]
      .map((content) => content.trim())
      .filter(Boolean)
      .map((content) => ({ kind, content })),
  )
}
