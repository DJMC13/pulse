import { cx } from '@/lib/cx'
import { splitByMentions } from '@/features/chat/mentions'

export default function MentionText({ body, members, mine, userId }) {
  return (
    <p className="whitespace-pre-wrap break-words text-[13px] leading-snug">
      {splitByMentions(body, members).map((part, index) =>
        part.member ? (
          <span
            key={index}
            className={cx(
              'rounded px-1 font-medium',
              mine ? 'bg-white/20' : 'bg-info-soft text-info',
              part.member.id === userId && !mine && 'bg-warn-soft text-warn',
            )}
          >
            {part.text}
          </span>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </p>
  )
}
