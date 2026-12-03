import Button from '@/components/Button'

const COPY = {
  analyzing: 'La IA está analizando tu check-in…',
  pending: 'El análisis de IA está pendiente.',
  failed: 'El análisis de IA falló. Tu check-in sí quedó guardado.',
}

export default function AiStatusBanner({ aiStatus, analyzing, onRetry }) {
  const key = analyzing ? 'analyzing' : aiStatus
  if (!COPY[key]) return null
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-warn-soft px-4 py-3 text-[13px] text-warn"
    >
      <span>{COPY[key]}</span>
      {!analyzing && (
        <Button size="sm" variant="secondary" onClick={onRetry}>
          Reintentar análisis
        </Button>
      )}
    </div>
  )
}
