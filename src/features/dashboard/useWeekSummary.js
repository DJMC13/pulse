import { useState } from 'react'
import { weekRange } from '@/lib/dates'
import { friendlyError } from '@/lib/errors'
import { requestCatchup } from '@/features/catchup/catchupService'

export function useWeekSummary() {
  const [state, setState] = useState({ status: 'idle', result: null, error: null })

  async function generate() {
    const { from, to } = weekRange()
    setState({ status: 'loading', result: null, error: null })
    try {
      const { result } = await requestCatchup({ dateFrom: from, dateTo: to })
      setState({ status: 'done', result, error: null })
    } catch (error) {
      setState({ status: 'error', result: null, error: friendlyError(error) })
    }
  }

  return { ...state, generate }
}
