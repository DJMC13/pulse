import { cx } from '@/lib/cx'

export default function Pill({ active = false, className, children, ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cx(
        'inline-flex min-h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors',
        active
          ? 'border-ink bg-ink text-white'
          : 'border-line-strong bg-surface text-ink hover:bg-sunken',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
