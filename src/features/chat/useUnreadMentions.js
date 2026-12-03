import { useEffect, useState } from 'react'
import { countUnreadMentions, subscribeToMessages } from '@/features/chat/chatService'
import { getLastSeenChatAt, markChatSeen } from '@/features/chat/chatStorage'

export function useUnreadMentions({ userId, teamId, onChat }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!userId || !onChat) return undefined
    markChatSeen(userId)
    return () => markChatSeen(userId)
  }, [userId, onChat])

  useEffect(() => {
    if (!userId || !teamId || onChat) return undefined
    let alive = true
    let since = getLastSeenChatAt(userId)
    if (!since) {
      markChatSeen(userId)
      since = getLastSeenChatAt(userId) ?? new Date().toISOString()
    }
    countUnreadMentions(userId, since).then(
      (total) => alive && setCount(total),
      () => alive && setCount(0),
    )
    const unsubscribe = subscribeToMessages(teamId, 'unread', (row) => {
      if (row.author_id !== userId && row.mentions?.includes(userId)) {
        setCount((current) => current + 1)
      }
    })
    return () => {
      alive = false
      unsubscribe()
    }
  }, [userId, teamId, onChat])

  return onChat ? 0 : count
}
