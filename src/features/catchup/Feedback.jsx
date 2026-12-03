import { useState } from 'react'
import Button from '@/components/Button'
import Pill from '@/components/Pill'

export default function Feedback({ onRefresh, refreshing }) {
  const [answer, setAnswer] = useState(null)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-xs text-muted">¿Te sirvió este resumen?</p>
        {answer ? (
          <p role="status" className="text-xs font-medium">
            {answer === 'useful'
              ? 'Gracias, nos alegra.'
              : 'Gracias. Prueba regenerarlo.'}
          </p>
        ) : (
          <>
            <Pill onClick={() => setAnswer('useful')}>Sí, útil</Pill>
            <Pill onClick={() => setAnswer('missing')}>Le falta algo</Pill>
          </>
        )}
      </div>
      <Button
        variant="secondary"
        loading={refreshing}
        onClick={() => {
          setAnswer(null)
          onRefresh()
        }}
      >
        Regenerar
      </Button>
    </div>
  )
}
