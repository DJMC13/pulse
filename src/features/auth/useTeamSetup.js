import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { friendlyError } from '@/lib/errors'
import { createTeam, joinTeam } from '@/features/auth/authService'

export function useTeamSetup() {
  const { refreshProfile } = useAuth()
  const toast = useToast()
  const [mode, setMode] = useState('create')
  const [fields, setFields] = useState({ fullName: '', teamName: '', code: '' })
  const [busy, setBusy] = useState(false)

  function setField(name, value) {
    setFields((current) => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    try {
      if (mode === 'create')
        await createTeam(fields.teamName.trim(), fields.fullName.trim())
      else await joinTeam(fields.code, fields.fullName.trim())
      await refreshProfile()
    } catch (error) {
      toast(friendlyError(error), 'error')
      setBusy(false)
    }
  }

  return { mode, setMode, fields, setField, busy, submit }
}
