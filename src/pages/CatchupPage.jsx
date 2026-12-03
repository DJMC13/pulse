import EmptyState from '@/components/EmptyState'
import ErrorState from '@/components/ErrorState'
import PageHeader from '@/components/PageHeader'
import { SkeletonList } from '@/components/Skeleton'
import CatchupResult from '@/features/catchup/CatchupResult'
import RangeForm from '@/features/catchup/RangeForm'
import { useCatchup } from '@/features/catchup/useCatchup'

export default function CatchupPage() {
  const { range, changeRange, preset, choosePreset, state, run, invalidRange } =
    useCatchup()
  const loading = state.status === 'loading'

  return (
    <>
      <PageHeader
        title="¿Qué me perdí?"
        subtitle="Ponte al día en 2 minutos después de una ausencia"
      />
      <RangeForm
        range={range}
        preset={preset}
        onChange={changeRange}
        onPreset={choosePreset}
        onSubmit={() => run(false)}
        loading={loading && !state.data}
        invalid={invalidRange}
      />
      <div className="mt-5">
        {state.status === 'idle' && (
          <EmptyState title="Listo cuando tú lo estés">
            Elige las fechas y pulsa “Generar resumen”.
          </EmptyState>
        )}
        {state.status === 'loading' && !state.data && (
          <SkeletonList count={3} className="h-40" />
        )}
        {state.status === 'error' && (
          <ErrorState error={state.error} onRetry={() => run(false)} />
        )}
        {state.data && (
          <CatchupResult
            data={state.data}
            refreshing={loading}
            onRefresh={() => run(true)}
          />
        )}
      </div>
    </>
  )
}
