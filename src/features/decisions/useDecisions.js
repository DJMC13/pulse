import { useState } from 'react'
import { useAsync } from '@/hooks/useAsync'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useProfile } from '@/hooks/useProfile'
import { useToast } from '@/hooks/useToast'
import { friendlyError } from '@/lib/errors'
import { createDecision, listDecisions } from '@/features/decisions/decisionsService'
import { applyFilter } from '@/features/decisions/filters'

export function useDecisions() {
  const { teamId, userId } = useProfile()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [saving, setSaving] = useState(false)
  const term = useDebouncedValue(search)
  const query = useAsync(() => listDecisions(term), [term])

  async function add(summary) {
    setSaving(true)
    try {
      await createDecision({ summary: summary.trim(), teamId, authorId: userId })
      toast('Decisión registrada.', 'ok')
      query.reload()
      return true
    } catch (error) {
      toast(friendlyError(error), 'error')
      return false
    } finally {
      setSaving(false)
    }
  }

  const visible = query.data ? applyFilter(query.data, filter) : null
  return { ...query, visible, search, setSearch, term, filter, setFilter, add, saving }
}
