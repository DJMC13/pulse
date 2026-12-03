import Avatar from '@/components/Avatar'
import Card from '@/components/Card'
import Chip from '@/components/Chip'
import { ageLabel } from '@/features/team/metrics'

export default function BlockersPanel({ blockers }) {
  return (
    <Card as="section" aria-labelledby="dash-blockers">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="dash-blockers" className="text-[13px] font-semibold">
          Bloqueos activos
        </h2>
        <Chip tone="amber" mono>
          {blockers.length}
        </Chip>
      </div>
      {blockers.length ? (
        <ul className="divide-y divide-line">
          {blockers.map((blocker) => (
            <li key={blocker.id} className="flex items-center gap-3 py-3 first:pt-1">
              <Avatar name={blocker.who} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-snug">{blocker.content}</p>
                <p className="text-[11px] text-muted">{blocker.who}</p>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-warn">
                {ageLabel(blocker.age)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-muted">
          Sin bloqueos reportados en los últimos días.
        </p>
      )}
    </Card>
  )
}
