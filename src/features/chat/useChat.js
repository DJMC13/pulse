import { useCallback, useEffect, useState } from 'react'
import { mergeMessages } from '@/features/chat/chatMessages'
import {
  fetchMessage,
  listMessages,
  sendMessage,
  subscribeToMessages,
} from '@/features/chat/chatService'

const INITIAL = { messages: [], loading: true, error: null }

export function useChat({ teamId, userId }) {
  const [state, setState] = useState(INITIAL)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!teamId) return undefined
    let alive = true

    function add(messages) {
      if (alive) {
        setState((current) => ({
          ...current,
          messages: mergeMessages(current.messages, messages),
        }))
      }
    }

    const unsubscribe = subscribeToMessages(teamId, 'chat', async (row) => {
      const full = row.alert_id ? await fetchMessage(row.id).catch(() => null) : null
      add([full ?? row])
    })
    listMessages().then(
      (messages) => {
        if (!alive) return
        setState((current) => ({
          messages: mergeMessages(messages, current.messages),
          loading: false,
          error: null,
        }))
      },
      (error) => alive && setState({ messages: [], loading: false, error }),
    )

    return () => {
      alive = false
      unsubscribe()
    }
  }, [teamId, tick])

  const reload = useCallback(() => {
    setState(INITIAL)
    setTick((value) => value + 1)
  }, [])

  const send = useCallback(
    async ({ body, mentions, alertId }) => {
      const sent = await sendMessage({ teamId, authorId: userId, body, mentions, alertId })
      setState((current) => ({
        ...current,
        messages: mergeMessages(current.messages, [sent]),
      }))
    },
    [teamId, userId],
  )

  return { ...state, reload, send }
}
