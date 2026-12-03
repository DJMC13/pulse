import Avatar from '@/components/Avatar'
import Chip from '@/components/Chip'
import Eyebrow from '@/components/Eyebrow'
import { isManual } from '@/features/decisions/filters'
import { formatShortDate } from '@/lib/dates'

const COLUMNS = 'md:grid-cols-[minmax(0,1fr)_170px_70px_110px]'

export default function DecisionList({ decisions }) {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      <div
        aria-hidden="true"
        className={`hidden gap-4 border-b border-line px-5 py-3 md:grid ${COLUMNS}`}
      >
        <Eyebrow>Decisión</Eyebrow>
        <Eyebrow>Autor</Eyebrow>
        <Eyebrow>Fecha</Eyebrow>
        <Eyebrow>Origen</Eyebrow>
      </div>
      <ul>
        {decisions.map((decision) => {
          const author = decision.author?.full_name
          return (
            <li
              key={decision.id}
              className={`grid items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3.5 last:border-b-0 ${COLUMNS}`}
            >
              <p className="text-[13px] leading-snug">{decision.summary}</p>
              <p className="flex items-center gap-2 text-xs">
                <Avatar name={author} size="xs" />
                {author ?? 'Autor desconocido'}
              </p>
              <p className="font-mono text-[11px] text-muted">
                {formatShortDate(decision.created_at).replace('.', '')}
              </p>
              <p>
                {isManual(decision) ? (
                  <Chip tone="green">Manual</Chip>
                ) : (
                  <Chip tone="blue">IA · check-in</Chip>
                )}
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
