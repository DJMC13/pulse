import { useState } from 'react'
import { useToast } from '@/hooks/useToast'
import { todayISO } from '@/lib/dates'
import { friendlyError } from '@/lib/errors'
import { analyzeCheckin, saveCheckin } from '@/features/checkin/checkinService'

export function useCheckinSubmit({ userId, teamId, onDone }) {
  const toast = useToast()
  const [phase, setPhase] = useState('idle')

  async function analyze(checkinId) {
    setPhase('analyzing')
    try {
      const outcome = await analyzeCheckin(checkinId)
      if (outcome.ai_status === 'failed') {
        toast(outcome.error || 'El análisis de IA falló. Puedes reintentarlo.', 'warn')
      } else if (outcome.alerts_created > 0) {
        toast('La IA encontró posible trabajo duplicado. Revisa las alertas.', 'warn')
      } else {
        toast('Análisis de IA completado.', 'ok')
      }
    } catch (error) {
      toast(friendlyError(error), 'error')
    } finally {
      setPhase('idle')
      onDone()
    }
  }

  async function submit(items) {
    setPhase('saving')
    let checkinId
    try {
      checkinId = await saveCheckin({ userId, teamId, date: todayISO(), items })
    } catch (error) {
      setPhase('idle')
      toast(friendlyError(error), 'error')
      return
    }
    toast('Check-in guardado.', 'ok')
    onDone()
    await analyze(checkinId)
  }

  return { phase, submit, retry: analyze }
}
