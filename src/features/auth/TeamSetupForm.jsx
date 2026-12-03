import Button from '@/components/Button'
import Field from '@/components/Field'
import { cx } from '@/lib/cx'
import { useTeamSetup } from '@/features/auth/useTeamSetup'

const MODES = [
  { id: 'create', label: 'Crear equipo' },
  { id: 'join', label: 'Unirme con código' },
]

export default function TeamSetupForm() {
  const { mode, setMode, fields, setField, busy, submit } = useTeamSetup()

  return (
    <form onSubmit={submit} className="space-y-4">
      <div
        role="group"
        aria-label="Tipo de acceso"
        className="flex rounded-control bg-sunken p-1"
      >
        {MODES.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={mode === option.id}
            onClick={() => setMode(option.id)}
            className={cx(
              'flex-1 min-h-9 rounded-md px-3 text-[13px] font-medium',
              mode === option.id
                ? 'bg-surface text-ink border border-line'
                : 'text-muted',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
      <Field
        label="Tu nombre"
        autoComplete="name"
        required
        value={fields.fullName}
        onChange={(event) => setField('fullName', event.target.value)}
      />
      {mode === 'create' ? (
        <Field
          label="Nombre del equipo"
          required
          value={fields.teamName}
          onChange={(event) => setField('teamName', event.target.value)}
        />
      ) : (
        <Field
          label="Código de invitación"
          required
          maxLength={6}
          value={fields.code}
          onChange={(event) => setField('code', event.target.value)}
        />
      )}
      <Button type="submit" loading={busy} className="w-full">
        {mode === 'create' ? 'Crear equipo' : 'Unirme'}
      </Button>
    </form>
  )
}
