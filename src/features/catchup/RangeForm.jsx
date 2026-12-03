import Button from '@/components/Button'
import Eyebrow from '@/components/Eyebrow'
import Pill from '@/components/Pill'
import { PRESETS } from '@/features/catchup/presets'
import { todayISO } from '@/lib/dates'

function DateBox({ label, value, onChange }) {
  return (
    <label className="flex min-h-10 items-center gap-2 rounded-control border border-line-strong bg-surface px-3 focus-within:ring-2 focus-within:ring-accent-strong">
      <Eyebrow>{label}</Eyebrow>
      <input
        type="date"
        max={todayISO()}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="bg-transparent text-[13px] text-ink outline-none"
      />
    </label>
  )
}

export default function RangeForm({
  range,
  preset,
  onChange,
  onPreset,
  onSubmit,
  loading,
  invalid,
}) {
  function handleSubmit(event) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex flex-wrap items-center gap-2.5">
        <DateBox
          label="Desde"
          value={range.dateFrom}
          onChange={(dateFrom) => onChange({ ...range, dateFrom })}
        />
        <DateBox
          label="Hasta"
          value={range.dateTo}
          onChange={(dateTo) => onChange({ ...range, dateTo })}
        />
        {PRESETS.map((option) => (
          <Pill
            key={option.id}
            active={preset === option.id}
            onClick={() => onPreset(option.id)}
          >
            {option.label}
          </Pill>
        ))}
        <Button type="submit" loading={loading} disabled={invalid} className="sm:ml-auto">
          Generar resumen
        </Button>
      </div>
      {invalid && range.dateFrom && range.dateTo && (
        <p role="alert" className="mt-2 text-[13px] text-danger">
          La fecha inicial debe ser anterior a la final.
        </p>
      )}
    </form>
  )
}
