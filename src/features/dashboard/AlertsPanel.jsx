import Avatar from '@/components/Avatar'
import Button from '@/components/Button'
import Card from '@/components/Card'
import Chip from '@/components/Chip'
import Eyebrow from '@/components/Eyebrow'

const STATUS = {
  open: { tone: 'red', label: 'Abierta' },
  confirmed: { tone: 'green', label: 'Coordinado' },
  false_positive: { tone: 'neutral', label: 'Descartada' },
}

function AlertRow({ alert, busy, onResolve }) {
  const status = STATUS[alert.status] ?? STATUS.open
  const names = [alert.item_a, alert.item_b].map(
    (item) => item?.profile?.full_name ?? 'Alguien',
  )
  return (
    <li className="py-3 first:pt-1">
      <div className="flex items-center gap-3">
        <span className="flex shrink-0 -space-x-1.5">
          {names.map((name, index) => (
            <Avatar key={index} name={name} size="sm" className="ring-2 ring-surface" />
          ))}
        </span>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-[13px] leading-snug">
            {alert.ai_explanation || alert.item_a?.content}
          </p>
          <p className="text-[11px] text-muted">{names.join(' y ')}</p>
        </div>
        <span className="shrink-0 font-mono text-[11px] text-muted">
          {Math.round(alert.similarity * 100)}%
        </span>
        <Chip tone={status.tone}>{status.label}</Chip>
      </div>
      {alert.status === 'open' && (
        <div className="mt-2 flex flex-wrap gap-2 pl-0 sm:pl-12">
          <Button
            size="sm"
            variant="dark"
            disabled={busy}
            onClick={() => onResolve(alert.id, 'confirmed')}
          >
            Confirmado, coordinamos
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => onResolve(alert.id, 'false_positive')}
          >
            No es duplicado
          </Button>
        </div>
      )}
    </li>
  )
}

export default function AlertsPanel({ alerts, resolvingId, onResolve }) {
  return (
    <Card as="section" aria-labelledby="dash-alerts">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="dash-alerts" className="text-[13px] font-semibold">
          Alertas de duplicidad
        </h2>
        <Eyebrow className="normal-case tracking-normal">últimos 7 días</Eyebrow>
      </div>
      {alerts.length ? (
        <ul className="divide-y divide-line">
          {alerts.slice(0, 6).map((alert) => (
            <AlertRow
              key={alert.id}
              alert={alert}
              busy={resolvingId === alert.id}
              onResolve={onResolve}
            />
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-muted">
          El equipo no tiene trabajo duplicado detectado.
        </p>
      )}
    </Card>
  )
}
