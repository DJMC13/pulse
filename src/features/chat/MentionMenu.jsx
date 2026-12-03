import Avatar from '@/components/Avatar'
import { cx } from '@/lib/cx'

export const MENU_ID = 'chat-mention-menu'

export function optionId(index) {
  return `${MENU_ID}-${index}`
}

export default function MentionMenu({ members, selected, onPick }) {
  return (
    <ul
      id={MENU_ID}
      role="listbox"
      aria-label="Mencionar a un miembro"
      className="absolute bottom-full left-0 z-10 mb-2 w-64 max-w-full overflow-hidden rounded-control border border-line-strong bg-surface py-1 shadow-lg"
    >
      {members.map((member, index) => (
        <li
          key={member.id}
          id={optionId(index)}
          role="option"
          aria-selected={index === selected}
          onMouseDown={(event) => {
            event.preventDefault()
            onPick(member)
          }}
          className={cx(
            'flex cursor-pointer items-center gap-2.5 px-3 py-2 text-[13px]',
            index === selected ? 'bg-sunken' : 'hover:bg-sunken',
          )}
        >
          <Avatar name={member.full_name} size="sm" />
          <span className="truncate">{member.full_name}</span>
        </li>
      ))}
    </ul>
  )
}
