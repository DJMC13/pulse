import { useState } from 'react'
import { useAsync } from '@/hooks/useAsync'
import { useToast } from '@/hooks/useToast'
import { friendlyError } from '@/lib/errors'
import { listAlerts, resolveAlert } from '@/features/alerts/alertsService'

export function useAlerts() {
  const query = useAsync(listAlerts, [])
  const toast = useToast()
  const [resolvingId, setResolvingId] = useState(null)

  async function resolve(id, status) {
    setResolvingId(id)
    try {
      await resolveAlert(id, status)
      toast(
        status === 'confirmed' ? 'Alerta confirmada.' : 'Marcada como falso positivo.',
        'ok',
      )
      query.reload()
      return true
    } catch (error) {
      toast(friendlyError(error), 'error')
      return false
    } finally {
      setResolvingId(null)
    }
  }

  return { ...query, resolvingId, resolve }
}
