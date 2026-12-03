import { Link } from 'react-router-dom'
import Button from '@/components/Button'

function summaryText(result) {
  const parts = [...(result.highlights ?? []).slice(0, 2)]
  const blocker = result.open_blockers?.[0]
  if (blocker) parts.push(`Bloqueo abierto: ${blocker.what} (${blocker.who}).`)
  return parts.join(' ') || 'No hay actividad suficiente para resumir esta semana.'
}

export default function WeekSummaryCard({ summary }) {
  const { status, result, error, generate } = summary
  return (
    <section
      aria-labelledby="week-summary"
      className="on-dark flex flex-col rounded-card bg-sidebar p-5 text-white"
    >
      <h2
        id="week-summary"
        className="flex items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-sidebar-text"
      >
        <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
        Resumen de la semana · IA
      </h2>
      <p className="mt-3 flex-1 text-[13px] leading-relaxed" aria-live="polite">
        {status === 'idle' &&
          'Genera un resumen de la IA con lo más relevante de esta semana.'}
        {status === 'loading' && 'Generando resumen…'}
        {status === 'error' && error}
        {status === 'done' && summaryText(result)}
      </p>
      <div className="mt-5 flex gap-2">
        {status === 'done' ? (
          <Link
            to="/catchup"
            className="inline-flex min-h-10 items-center rounded-control bg-accent-strong px-4 text-[13px] font-medium text-white hover:bg-accent-deep"
          >
            Ver detalle
          </Link>
        ) : (
          <Button loading={status === 'loading'} onClick={generate}>
            {status === 'error' ? 'Reintentar' : 'Generar resumen'}
          </Button>
        )}
      </div>
    </section>
  )
}
