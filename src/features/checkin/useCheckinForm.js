import { useEffect, useRef, useState } from 'react'
import { clearDraft, loadDraft, saveDraft } from '@/lib/draftStorage'
import { emptyValues, itemsFromValues } from '@/features/checkin/formItems'

const AUTOSAVE_MS = 400

export function useCheckinForm(initialValues, draftKey) {
  const [baseline] = useState(() => initialValues ?? emptyValues())
  const [values, setValues] = useState(() => loadDraft(draftKey) ?? baseline)
  const [draftSaved, setDraftSaved] = useState(false)
  const pending = useRef(null)

  useEffect(() => {
    if (JSON.stringify(values) === JSON.stringify(baseline)) {
      clearDraft(draftKey)
      return undefined
    }
    pending.current = values
    const timer = setTimeout(() => {
      pending.current = null
      setDraftSaved(saveDraft(draftKey, values))
    }, AUTOSAVE_MS)
    return () => clearTimeout(timer)
  }, [values, baseline, draftKey])

  useEffect(
    () => () => {
      if (pending.current) saveDraft(draftKey, pending.current)
    },
    [draftKey],
  )

  function setKind(kind, list) {
    setDraftSaved(false)
    setValues((current) => ({ ...current, [kind]: list }))
  }

  function discardDraft() {
    pending.current = null
    clearDraft(draftKey)
    setDraftSaved(false)
  }

  const items = itemsFromValues(values)
  return {
    values,
    setKind,
    items,
    hasContent: items.length > 0,
    draftSaved,
    discardDraft,
  }
}
