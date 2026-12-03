import Button from '@/components/Button'
import Card from '@/components/Card'
import Eyebrow from '@/components/Eyebrow'
import ItemListEditor from '@/features/checkin/ItemListEditor'
import { useCheckinForm } from '@/features/checkin/useCheckinForm'

const SECTIONS = [
  {
    kind: 'done',
    label: '¿Qué hice ayer?',
    dot: 'bg-dot-done',
    placeholder: 'Ej. Terminé el formulario de registro',
  },
  {
    kind: 'planned',
    label: '¿Qué haré hoy?',
    dot: 'bg-dot-planned',
    placeholder: 'Ej. Integrar login con Google',
  },
  {
    kind: 'blocker',
    label: '¿Tengo algún bloqueo?',
    dot: 'bg-dot-blocker',
    placeholder: 'Déjalo vacío si no hay ninguno',
  },
]

export default function CheckinForm({
  initialValues,
  isUpdate,
  busy,
  draftKey,
  onSubmit,
}) {
  const { values, setKind, items, hasContent, draftSaved, discardDraft } =
    useCheckinForm(initialValues, draftKey)

  function handleSubmit(event) {
    event.preventDefault()
    if (!hasContent || busy) return
    discardDraft()
    onSubmit(items)
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) handleSubmit(event)
  }

  return (
    <Card className="flex h-full flex-col p-5 md:p-6">
      <form
        onSubmit={handleSubmit}
        onKeyDown={handleKeyDown}
        className="flex flex-1 flex-col gap-6"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[15px] font-semibold">
            {isUpdate ? 'Tu check-in de hoy (enviado)' : 'Tu check-in de hoy'}
          </h2>
          <Eyebrow className="normal-case tracking-normal">~2 min</Eyebrow>
        </div>
        {SECTIONS.map((section) => (
          <ItemListEditor
            key={section.kind}
            label={section.label}
            dot={section.dot}
            placeholder={section.placeholder}
            items={values[section.kind]}
            onChange={(list) => setKind(section.kind, list)}
          />
        ))}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="font-mono text-[11px] text-muted">
            <span className="hidden sm:inline">Ctrl + Enter para enviar</span>
            <span aria-live="polite" className="sm:ml-3">
              {draftSaved ? 'Borrador guardado' : ''}
            </span>
          </p>
          <Button
            type="submit"
            loading={busy}
            disabled={!hasContent}
            className="w-full sm:w-auto"
          >
            {isUpdate ? 'Actualizar check-in' : 'Enviar check-in'}
          </Button>
        </div>
      </form>
    </Card>
  )
}
