import { useState } from 'react'
import { useToast } from '@/hooks/useToast'
import { friendlyError } from '@/lib/errors'
import { signIn, signUp } from '@/features/auth/authService'

export function useCredentialsForm() {
  const toast = useToast()
  const [mode, setMode] = useState('login')
  const [fields, setFields] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  function setField(name, value) {
    setFields((current) => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setNotice('')
    try {
      if (mode === 'login') {
        await signIn(fields.email, fields.password)
      } else {
        const { session } = await signUp(fields.email, fields.password)
        if (!session)
          setNotice('Revisa tu correo para confirmar la cuenta y luego inicia sesión.')
      }
    } catch (error) {
      toast(friendlyError(error), 'error')
    } finally {
      setBusy(false)
    }
  }

  return { mode, setMode, fields, setField, busy, notice, submit }
}
