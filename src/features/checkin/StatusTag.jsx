import { cx } from '@/lib/cx'
import { statusMeta } from '@/features/checkin/itemStatus'

export default function StatusTag({ status }) {
  if (!status) return null
  const meta = statusMeta(status)
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-muted">
      <span aria-hidden="true" className={cx('size-1.5 rounded-full', meta.dot)} />
      {meta.label}
    </span>
  )
}
