import { useState } from 'react'
import Button from '@/components/Button'
import Card from '@/components/Card'
import { inputClass } from '@/components/Field'

export default function NewDecisionForm({ saving, onSave, onCancel }) {
  const [summary, setSummary] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (await onSave(summary)) onCancel()
  }

  return (
    <Card className="mb-4 p-4">
      <form onSubmit={handleSubmit}>
        <label htmlFor="new-decision" className="mb-1 block text-[13px] font-medium">
          Nueva decisión
        </label>
        <textarea
          id="new-decision"
          rows={2}
          maxLength={280}
          required
          autoFocus
          placeholder="Ej. Unificar los componentes de formularios en una sola librería"
          className={inputClass}
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
        />
        <div className="mt-3 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving} disabled={!summary.trim()}>
            Guardar decisión
          </Button>
        </div>
      </form>
    </Card>
  )
}
