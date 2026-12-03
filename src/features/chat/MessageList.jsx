import { Fragment, useEffect, useRef } from 'react'
import Eyebrow from '@/components/Eyebrow'
import { dayHeading, toISODate } from '@/lib/dates'
import MessageBubble from '@/features/chat/MessageBubble'

const STICK_THRESHOLD = 80

export default function MessageList({ messages, members, userId }) {
  const box = useRef(null)
  const stuck = useRef(true)
  const names = new Map(members.map((member) => [member.id, member.full_name]))
  const last = messages[messages.length - 1]

  useEffect(() => {
    const node = box.current
    if (!node) return
    if (stuck.current || last?.author_id === userId) {
      node.scrollTo({ top: node.scrollHeight })
      stuck.current = true
    }
  }, [last?.id, last?.author_id, userId])

  function handleScroll() {
    const node = box.current
    stuck.current = node.scrollHeight - node.scrollTop - node.clientHeight < STICK_THRESHOLD
  }

  return (
    <div
      ref={box}
      onScroll={handleScroll}
      role="log"
      aria-live="polite"
      aria-label="Mensajes del equipo"
      className="min-h-0 flex-1 overflow-y-auto p-4"
    >
      <ul className="space-y-3">
        {messages.map((message, index) => {
          const day = toISODate(new Date(message.created_at))
          const previous = messages[index - 1]
          const newDay = !previous || toISODate(new Date(previous.created_at)) !== day
          return (
            <Fragment key={message.id}>
              {newDay && (
                <li className="py-2 text-center">
                  <Eyebrow>{dayHeading(day)}</Eyebrow>
                </li>
              )}
              <MessageBubble
                message={message}
                authorName={names.get(message.author_id) ?? message.author?.full_name ?? 'Alguien'}
                members={members}
                userId={userId}
              />
            </Fragment>
          )
        })}
      </ul>
    </div>
  )
}
