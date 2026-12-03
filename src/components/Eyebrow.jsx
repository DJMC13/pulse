import { cx } from '@/lib/cx'

export default function Eyebrow({ as: Tag = 'span', className, children }) {
  return (
    <Tag
      className={cx(
        'font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted',
        className,
      )}
    >
      {children}
    </Tag>
  )
}
