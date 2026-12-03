import { cx } from '@/lib/cx'

const TONES = {
  red: 'bg-danger-soft text-danger',
  blue: 'bg-info-soft text-info',
  green: 'bg-ok-soft text-ok',
  amber: 'bg-warn-soft text-warn',
  neutral: 'bg-sunken text-muted',
}

export default function Chip({ tone = 'neutral', mono = false, className, children }) {
  return (
    <span
      className={cx(
        'inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium',
        mono && 'font-mono',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
