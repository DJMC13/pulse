import { motion } from 'motion/react'
import Card from '@/components/Card'
import Eyebrow from '@/components/Eyebrow'
import { itemsOfKind } from '@/lib/groupBy'
import StatusPicker from '@/features/checkin/StatusPicker'
import { countDone } from '@/features/checkin/itemStatus'
import { useItemStatuses } from '@/features/checkin/useItemStatuses'

function Progress({ done, total }) {
  const percent = total ? Math.round((done / total) * 100) : 0
  return (
    <div>
      <p className="font-mono text-[11px] text-muted" aria-live="polite">
        {done} de {total} {total === 1 ? 'lista' : 'listas'}
      </p>
      <div
        role="progressbar"
        aria-label="Progreso de actividades"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sunken"
      >
        <motion.div
          className="h-full rounded-full bg-ok"
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

function Row({ item, status, onChange, children }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-control bg-sunken/60 px-3 py-2">
      <span className="min-w-0 flex-1 basis-48 text-[13px] leading-snug">
        {item.content}
      </span>
      {children ?? (
        <StatusPicker label={item.content} value={status} onChange={onChange} />
      )}
    </li>
  )
}

export default function ActivitiesCard({ items }) {
  const { supported, statusOf, change } = useItemStatuses(items)
  const planned = itemsOfKind(items, 'planned')
  const blockers = itemsOfKind(items, 'blocker')
  if (!supported || (!planned.length && !blockers.length)) return null

  return (
    <Card aria-labelledby="my-activities" className="space-y-4 p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="my-activities" className="text-[15px] font-semibold">
          Mis actividades de hoy
        </h2>
        <Eyebrow className="normal-case tracking-normal">Se guarda al instante</Eyebrow>
      </div>
      {planned.length > 0 && (
        <>
          <Progress done={countDone(planned, statusOf)} total={planned.length} />
          <ul className="space-y-2">
            {planned.map((item) => (
              <Row
                key={item.id}
                item={item}
                status={statusOf(item)}
                onChange={(status) => change(item, status)}
              />
            ))}
          </ul>
        </>
      )}
      {blockers.length > 0 && (
        <div>
          <h3 className="mb-2">
            <Eyebrow>Bloqueos</Eyebrow>
          </h3>
          <ul className="space-y-2">
            {blockers.map((item) => {
              const resolved = statusOf(item) === 'done'
              return (
                <Row key={item.id} item={item}>
                  <button
                    type="button"
                    aria-pressed={resolved}
                    onClick={() => change(item, resolved ? 'todo' : 'done')}
                    className="inline-flex min-h-9 items-center rounded-control bg-sunken px-2.5 text-xs font-medium text-muted hover:bg-line hover:text-ink aria-pressed:bg-ok-soft aria-pressed:text-ok"
                  >
                    {resolved ? 'Resuelto' : 'Marcar como resuelto'}
                  </button>
                </Row>
              )
            })}
          </ul>
        </div>
      )}
    </Card>
  )
}
