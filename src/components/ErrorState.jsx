import Button from '@/components/Button'
import { friendlyError } from '@/lib/errors'

export default function ErrorState({ error, onRetry }) {
  return (
    <div role="alert" className="rounded-card border border-danger/25 bg-danger-soft p-4">
      <p className="text-sm font-semibold text-danger">No se pudo cargar</p>
      <p className="mt-1 text-[13px] text-ink">{friendlyError(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-3" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  )
}
