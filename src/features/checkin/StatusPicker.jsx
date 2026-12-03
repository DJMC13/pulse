import { cx } from '@/lib/cx'
import { STATUSES } from '@/features/checkin/itemStatus'

export default function StatusPicker({ label, value, onChange }) {
  return (
    <div role="group" aria-label={`Estado de: ${label}`} className="flex gap-1">
      {STATUSES.map((status) => {
        const pressed = status.value === value
        return (
          <button
            key={status.value}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(status.value)}
            className={cx(
              'inline-flex min-h-9 items-center gap-1.5 rounded-control px-2.5 text-xs font-medium transition-colors',
              pressed
                ? 'bg-ink text-white'
                : 'bg-sunken text-muted hover:bg-line hover:text-ink',
            )}
          >
            <span aria-hidden="true" className={cx('size-1.5 rounded-full', status.dot)} />
            {status.label}
          </button>
        )
      })}
    </div>
  )
}
