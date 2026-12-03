import { cx } from '@/lib/cx'

export default function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cx('animate-pulse rounded-card bg-line/70', className)}
    />
  )
}

export function SkeletonList({ count = 3, className = 'h-24' }) {
  return (
    <div role="status" aria-label="Cargando" className="space-y-3">
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className={className} />
      ))}
    </div>
  )
}
