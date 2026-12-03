import Card from '@/components/Card'
import Eyebrow from '@/components/Eyebrow'
import { cx } from '@/lib/cx'

export default function StreaksPanel({ streaks }) {
  const max = Math.max(1, ...streaks.map((row) => row.streak))
  return (
    <Card as="section" aria-labelledby="dash-streaks">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 id="dash-streaks" className="text-[13px] font-semibold">
          Constancia de check-ins
        </h2>
        <Eyebrow className="normal-case tracking-normal">racha en días hábiles</Eyebrow>
      </div>
      {streaks.length ? (
        <ul className="space-y-3">
          {streaks.map((row) => (
            <li key={row.userId} className="flex items-center gap-3 text-[13px]">
              <span className="w-24 shrink-0 truncate sm:w-32">{row.name}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-sunken">
                <span
                  className={cx(
                    'block h-full rounded-full',
                    row.streak < 3 ? 'bg-dot-blocker' : 'bg-accent',
                  )}
                  style={{ width: `${(row.streak / max) * 100}%` }}
                />
              </span>
              <span className="w-9 shrink-0 text-right font-mono text-[11px] text-muted">
                {row.streak} d
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-muted">Aún no hay rachas.</p>
      )}
    </Card>
  )
}
