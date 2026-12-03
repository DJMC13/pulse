import { useState } from 'react'
import { useToast } from '@/hooks/useToast'
import { friendlyError } from '@/lib/errors'
import { updateItemStatus } from '@/features/checkin/itemStatusService'

export function useItemStatuses(items) {
  const toast = useToast()
  const [overrides, setOverrides] = useState({})
  const supported = items.length > 0 && items.every((item) => item.status !== undefined)

  const statusOf = (item) => overrides[item.id] ?? item.status ?? 'todo'

  async function change(item, status) {
    const previous = statusOf(item)
    if (previous === status) return
    setOverrides((current) => ({ ...current, [item.id]: status }))
    try {
      await updateItemStatus(item.id, status)
    } catch (error) {
      setOverrides((current) => ({ ...current, [item.id]: previous }))
      toast(friendlyError(error), 'error')
    }
  }

  return { supported, statusOf, change }
}
