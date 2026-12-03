import { useEffect, useRef, useState } from 'react'
import { useToast } from '@/hooks/useToast'
import { friendlyError } from '@/lib/errors'
import { loadChatDraft, saveChatDraft } from '@/features/chat/chatStorage'
import {
  extractMentions,
  filterMembers,
  findActiveMention,
  insertMention,
} from '@/features/chat/mentions'

export const MAX_LENGTH = 1000

function initialDraft(userId, initial) {
  if (initial?.prefill) {
    return { text: initial.prefill.slice(0, MAX_LENGTH), alertId: initial.alertId ?? null }
  }
  return loadChatDraft(userId) ?? { text: '', alertId: null }
}

export function useChatComposer({ field, userId, members, initial, onSend }) {
  const toast = useToast()
  const [draft, setDraft] = useState(() => initialDraft(userId, initial))
  const [caret, setCaret] = useState(draft.text.length)
  const [dismissed, setDismissed] = useState(-1)
  const [index, setIndex] = useState(0)
  const [sending, setSending] = useState(false)
  const pendingCaret = useRef(null)

  const others = members.filter((member) => member.id !== userId)
  const active = findActiveMention(draft.text, caret)
  const matches = active && active.start !== dismissed ? filterMembers(others, active.query) : []
  const open = matches.length > 0
  const selected = Math.min(index, matches.length - 1)
  const body = draft.text.trim()

  useEffect(() => {
    saveChatDraft(userId, draft)
  }, [userId, draft])

  useEffect(() => {
    const target = pendingCaret.current
    if (target === null || !field.current) return
    pendingCaret.current = null
    field.current.focus()
    field.current.setSelectionRange(target, target)
  }, [draft.text, field])

  useEffect(() => {
    const node = field.current
    if (!node) return
    node.focus()
    node.setSelectionRange(node.value.length, node.value.length)
  }, [field])

  function change(event) {
    const { value, selectionStart } = event.target
    setDraft((current) => ({ text: value, alertId: value.trim() ? current.alertId : null }))
    setCaret(selectionStart)
    setIndex(0)
    setDismissed(-1)
  }

  function pick(member) {
    const next = insertMention(draft.text, active, caret, member)
    pendingCaret.current = next.caret
    setDraft((current) => ({ ...current, text: next.text.slice(0, MAX_LENGTH) }))
    setCaret(next.caret)
    setIndex(0)
  }

  async function submit() {
    if (!body || body.length > MAX_LENGTH || sending) return
    setSending(true)
    try {
      await onSend({
        body,
        mentions: extractMentions(body, others),
        alertId: draft.alertId,
      })
      setDraft({ text: '', alertId: null })
      setCaret(0)
    } catch (error) {
      toast(friendlyError(error), 'error')
    } finally {
      setSending(false)
    }
  }

  function navigateMenu(event) {
    const last = matches.length - 1
    if (event.key === 'ArrowDown') setIndex(selected >= last ? 0 : selected + 1)
    else if (event.key === 'ArrowUp') setIndex(selected <= 0 ? last : selected - 1)
    else if (event.key === 'Enter' || event.key === 'Tab') pick(matches[selected])
    else if (event.key === 'Escape') setDismissed(active.start)
    else return false
    event.preventDefault()
    return true
  }

  function keyDown(event) {
    if (event.nativeEvent.isComposing) return
    if (open && navigateMenu(event)) return
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  return {
    text: draft.text,
    alertId: draft.alertId,
    matches,
    open,
    selected,
    sending,
    canSend: Boolean(body) && !sending,
    change,
    keyDown,
    pick,
    submit,
    syncCaret: (event) => setCaret(event.target.selectionStart),
    removeAlert: () => setDraft((current) => ({ ...current, alertId: null })),
  }
}
