import Avatar from '@/components/Avatar'
import Card from '@/components/Card'
import Chip from '@/components/Chip'
import Eyebrow from '@/components/Eyebrow'
import StatusTag from '@/features/checkin/StatusTag'
import { formatTime } from '@/lib/dates'
import { itemsOfKind } from '@/lib/groupBy'
import { roleLabel } from '@/lib/labels'

const BLOCKS = [
  { kind: 'done', label: 'Hice', dot: 'bg-dot-done', empty: 'Sin ítems' },
  { kind: 'planned', label: 'Haré', dot: 'bg-dot-planned', empty: 'Sin ítems' },
  { kind: 'blocker', label: 'Bloqueos', dot: 'bg-dot-blocker', empty: 'Sin bloqueos' },
]

function Badges({ badge }) {
  if (!badge) return null
  return (
    <>
      {badge.duplicateWith && (
        <Chip tone="red">Posible duplicidad con {badge.duplicateWith.split(' ')[0]}</Chip>
      )}
      {badge.decisions > 0 && (
        <Chip tone="blue">
          {badge.decisions === 1
            ? '1 decisión detectada'
            : `${badge.decisions} decisiones detectadas`}
        </Chip>
      )}
    </>
  )
}

export default function CheckinCard({ checkin, badge }) {
  const name = checkin.profile?.full_name
  return (
    <Card as="article" className="p-4 md:px-5">
      <header className="mb-4 flex flex-wrap items-center gap-3">
        <Avatar name={name} size="lg" />
        <div className="min-w-0 flex-1 leading-tight">
          <h3 className="text-[13px] font-semibold">{name ?? 'Alguien'}</h3>
          <p className="text-[11px] text-muted">{roleLabel(checkin.profile?.role)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badges badge={badge} />
          <span className="font-mono text-[11px] text-muted">
            {formatTime(checkin.created_at)}
          </span>
        </div>
      </header>
      <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
        {BLOCKS.map(({ kind, label, dot, empty }) => {
          const items = itemsOfKind(checkin.checkin_items, kind)
          return (
            <div key={kind}>
              <h4 className="mb-1.5 flex items-center gap-1.5">
                <span aria-hidden="true" className={`size-1.5 rounded-full ${dot}`} />
                <Eyebrow>{label}</Eyebrow>
              </h4>
              {items.length ? (
                <ul className="space-y-1 text-[13px] leading-snug">
                  {items.map((item) => (
                    <li key={item.id} className="flex flex-wrap items-center gap-x-2">
                      <span>{item.content}</span>
                      {kind === 'planned' && <StatusTag status={item.status} />}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-muted">{empty}</p>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
