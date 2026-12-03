import Avatar from '@/components/Avatar'
import Chip from '@/components/Chip'
import { cx } from '@/lib/cx'
import { formatTime } from '@/lib/dates'
import { alertTopic } from '@/features/chat/chatMessages'
import MentionText from '@/features/chat/MentionText'

function AlertContext({ topic, mine }) {
  return (
    <p
      className={cx(
        'mb-2 rounded-md px-2.5 py-1.5 text-xs leading-snug',
        mine ? 'bg-white/10 text-white/80' : 'bg-sunken text-muted',
      )}
    >
      <span className="font-medium">Sobre la alerta:</span> {topic}
    </p>
  )
}

export default function MessageBubble({ message, authorName, members, userId }) {
  const mine = message.author_id === userId
  const mentionsMe = !mine && Boolean(message.mentions?.includes(userId))
  const topic = message.alert_id ? (alertTopic(message) ?? 'Alerta de duplicidad') : null

  return (
    <li className={cx('flex items-end gap-2.5', mine && 'flex-row-reverse')}>
      <Avatar name={authorName} />
      <div className={cx('flex min-w-0 max-w-[85%] flex-col sm:max-w-[70%]', mine && 'items-end')}>
        <div className="mb-1 flex items-center gap-2 text-[11px] text-muted">
          <span className="font-medium text-ink">{mine ? 'Tú' : authorName}</span>
          <span className="font-mono">{formatTime(message.created_at)}</span>
          {mentionsMe && <Chip tone="amber">Te mencionó</Chip>}
        </div>
        <div
          className={cx(
            'rounded-card px-3.5 py-2.5',
            mine ? 'bg-ink text-white' : 'border border-line bg-surface',
            mentionsMe && 'border-warn ring-2 ring-warn/30',
          )}
        >
          {topic && <AlertContext topic={topic} mine={mine} />}
          <MentionText body={message.body} members={members} mine={mine} userId={userId} />
        </div>
      </div>
    </li>
  )
}
