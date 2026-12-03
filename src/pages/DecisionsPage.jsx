import { useState } from 'react'
import Button from '@/components/Button'
import EmptyState from '@/components/EmptyState'
import ErrorState from '@/components/ErrorState'
import { inputClass } from '@/components/Field'
import PageHeader from '@/components/PageHeader'
import Pill from '@/components/Pill'
import { SkeletonList } from '@/components/Skeleton'
import DecisionList from '@/features/decisions/DecisionList'
import NewDecisionForm from '@/features/decisions/NewDecisionForm'
import { FILTERS, isManual } from '@/features/decisions/filters'
import { useDecisions } from '@/features/decisions/useDecisions'

function summaryLine(list) {
  const manual = list.filter(isManual).length
  const ai = list.length - manual
  const total = list.length === 1 ? '1 decisión' : `${list.length} decisiones`
  const manualText =
    manual === 1 ? '1 agregada manualmente' : `${manual} agregadas manualmente`
  return `${total} · ${ai} detectadas por IA, ${manualText}`
}

export default function DecisionsPage() {
  const state = useDecisions()
  const { visible, error, loading, reload, term, filter } = state
  const [adding, setAdding] = useState(false)

  return (
    <>
      <PageHeader
        title="Registro de decisiones"
        subtitle="La IA detecta las decisiones en los check-ins y las guarda aquí con su autor y origen"
      >
        {!adding && (
          <Button variant="secondary" onClick={() => setAdding(true)}>
            + Agregar decisión
          </Button>
        )}
      </PageHeader>
      {adding && (
        <NewDecisionForm
          saving={state.saving}
          onSave={state.add}
          onCancel={() => setAdding(false)}
        />
      )}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-60 flex-1">
          <label htmlFor="decision-search" className="sr-only">
            Buscar decisiones
          </label>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <circle cx="7" cy="7" r="4.5" />
            <path d="m10.5 10.5 3 3" strokeLinecap="round" />
          </svg>
          <input
            id="decision-search"
            type="search"
            placeholder="Buscar decisiones… ej. “autenticación”"
            className={`${inputClass} pl-9`}
            value={state.search}
            onChange={(event) => state.setSearch(event.target.value)}
          />
        </div>
        <div
          role="group"
          aria-label="Filtrar decisiones"
          className="flex flex-wrap gap-2"
        >
          {FILTERS.map((option) => (
            <Pill
              key={option.id}
              active={filter === option.id}
              onClick={() => state.setFilter(option.id)}
            >
              {option.label}
            </Pill>
          ))}
        </div>
      </div>
      {error && <ErrorState error={error} onRetry={reload} />}
      {loading && <SkeletonList count={4} className="h-14" />}
      {visible && !visible.length && (
        <EmptyState title={term ? 'Sin resultados' : 'Aún no hay decisiones'}>
          {term
            ? `No encontramos decisiones que contengan “${term}”.`
            : 'Cuando un check-in incluya algo acordado, la IA lo registrará aquí. También puedes agregar una a mano.'}
        </EmptyState>
      )}
      {visible?.length > 0 && (
        <>
          <DecisionList decisions={visible} />
          <p className="mt-3 text-[11px] text-muted">
            <span className="font-mono">{summaryLine(visible)}</span>
          </p>
        </>
      )}
    </>
  )
}
