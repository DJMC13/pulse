import { useId } from 'react'

export const inputClass =
  'w-full min-h-10 rounded-control border border-line-strong bg-surface px-3 py-2 text-[13px] text-ink placeholder:text-muted/80'

export default function Field({ label, className, ...inputProps }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-[13px] font-medium">
        {label}
      </label>
      <input id={id} className={inputClass} {...inputProps} />
    </div>
  )
}
