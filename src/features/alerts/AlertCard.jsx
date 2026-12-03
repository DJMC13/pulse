import { useNavigate } from 'react-router-dom'
import Avatar from '@/components/Avatar'
import Button from '@/components/Button'
import Card from '@/components/Card'
import Chip from '@/components/Chip'
import { alertParties } from '@/features/alerts/alertParties'
import { coordinationMessage } from '@/features/alerts/coordinationMessage'
import { useProfile } from '@/hooks/useProfile'

function Quote({ side }) {
  return (
    <div className="flex items-start gap-2.5 rounded-control bg-sunken p-3">
      <Avatar name={side.name} size="sm" />
      <div className="min-w-0 text-[13px]">
        <p className="text-[11px] text-muted">{side.label}</p>
        <p className="leading-snug">{side.content}</p>
      </div>
    </div>
  )
}

export default function AlertCard({ alert, busy, onResolve }) {
  const { userId } = useProfile()
  const { first, second, involvesMe } = alertParties(alert, userId)
  const percent = Math.round(alert.similarity * 100)
  const other = involvesMe ? second.label : null
  const navigate = useNavigate()

  async function coordinate() {
    const ok = await onResolve(alert.id, 'confirmed')
    if (!ok || !involvesMe) return
    navigate('/chat', {
      state: {
        prefill: coordinationMessage(second.name, alert.ai_explanation || first.content),
        mentions: [second.userId],
        alertId: alert.id,
      },
    })
  }

  return (
    <Card as="article" className="border-accent p-4">
      <div className="flex items-center justify-between gap-3">
        <Chip tone="red">Posible duplicidad</Chip>
        <span className="font-mono text-[11px] font-medium text-danger">
          {percent}% similar
        </span>
      </div>
      <h3 className="mt-3 text-[15px] font-medium leading-snug">
        {first.label} y {second.label} parecen estar trabajando en lo mismo
      </h3>
      <div className="mt-3 space-y-2">
        <Quote side={first} />
        <Quote side={second} />
      </div>
      {alert.ai_explanation && (
        <p className="mt-3 text-xs text-muted">
          <span className="font-medium text-ink">Por qué:</span> {alert.ai_explanation}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant="dark"
          disabled={busy}
          onClick={coordinate}
        >
          {other ? `Coordinar con ${other}` : 'Confirmar, coordinan'}
        </Button>
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => onResolve(alert.id, 'false_positive')}
        >
          No es duplicado
        </Button>
      </div>
    </Card>
  )
}
