import Avatar from '@/components/Avatar'
import Card from '@/components/Card'
import { ageLabel } from '@/features/team/metrics'

export default function TeamBlockersCard({ blockers }) {
  return (
    <Card as="section" aria-labelledby="team-blockers" className="p-4">
      <h2 id="team-blockers" className="mb-3 text-[13px] font-semibold">
        Bloqueos del equipo
      </h2>
      {blockers.length ? (
        <ul className="space-y-3">
          {blockers.map((blocker) => (
            <li key={blocker.id} className="flex items-start gap-2.5">
              <Avatar name={blocker.who} size="sm" />
              <span className="min-w-0 flex-1 text-[13px] leading-snug">
                <span className="sr-only">{blocker.who}: </span>
                {blocker.content}
              </span>
              <span className="shrink-0 font-mono text-[11px] text-warn">
                {ageLabel(blocker.age)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-muted">Sin bloqueos reportados. Buen ritmo.</p>
      )}
    </Card>
  )
}
