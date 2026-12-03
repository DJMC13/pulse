import { useState } from 'react'
import { useProfile } from '@/hooks/useProfile'
import { useToast } from '@/hooks/useToast'
import { daysAgoISO, todayISO } from '@/lib/dates'
import { friendlyError } from '@/lib/errors'
import { lastCheckinDateBefore, requestCatchup } from '@/features/catchup/catchupService'
import { staticPresetRange } from '@/features/catchup/presets'

const FALLBACK_VACATION_DAYS = 14

export function useCatchup() {
  const { userId } = useProfile()
  const toast = useToast()
  const [range, setRange] = useState(staticPresetRange('week'))
  const [preset, setPreset] = useState('week')
  const [state, setState] = useState({ status: 'idle', data: null, error: null })

  function changeRange(next) {
    setRange(next)
    setPreset(null)
  }

  async function choosePreset(id) {
    setPreset(id)
    if (id !== 'vacation') return setRange(staticPresetRange(id))
    const last = await lastCheckinDateBefore(userId, todayISO()).catch(() => null)
    if (!last)
      toast('No encontramos check-ins previos; usamos las últimas 2 semanas.', 'warn')
    setRange({ dateFrom: last ?? daysAgoISO(FALLBACK_VACATION_DAYS), dateTo: todayISO() })
  }

  async function run(refresh = false) {
    setState((current) => ({ ...current, status: 'loading', error: null }))
    try {
      const data = await requestCatchup({ ...range, refresh })
      setState({ status: 'done', data, error: null })
    } catch (error) {
      setState({ status: 'error', data: null, error: friendlyError(error) })
    }
  }

  const invalidRange = !range.dateFrom || !range.dateTo || range.dateFrom > range.dateTo
  return { range, changeRange, preset, choosePreset, state, run, invalidRange }
}
