import { useId } from 'react'
import { cx } from '@/lib/cx'

export default function Panel({ title, aside, className, tone = 'card', children }) {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className={cx(
        'rounded-card p-5',
        tone === 'card' ? 'border border-line bg-surface' : 'bg-accent-soft',
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 id={id} className="text-[13px] font-semibold">
          {title}
        </h3>
        {aside}
      </div>
      {children}
    </section>
  )
}

export function Nothing() {
  return <p className="text-[13px] text-muted">Nada que reportar.</p>
}
