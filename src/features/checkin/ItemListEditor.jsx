import { useEffect, useRef } from 'react'
import { cx } from '@/lib/cx'

export default function ItemListEditor({ label, items, dot, placeholder, onChange }) {
  const inputs = useRef([])
  const pendingFocus = useRef(null)

  useEffect(() => {
    if (pendingFocus.current === null) return
    inputs.current[pendingFocus.current]?.focus()
    pendingFocus.current = null
  }, [items])

  function update(index, value) {
    onChange(items.map((item, position) => (position === index ? value : item)))
  }

  function insertAfter(index) {
    pendingFocus.current = index + 1
    onChange([...items.slice(0, index + 1), '', ...items.slice(index + 1)])
  }

  function remove(index) {
    pendingFocus.current = Math.max(0, index - 1)
    onChange(items.length > 1 ? items.filter((_, position) => position !== index) : [''])
  }

  function handleKeyDown(event, index) {
    if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey) {
      event.preventDefault()
      insertAfter(index)
    } else if (event.key === 'Backspace' && items[index] === '' && items.length > 1) {
      event.preventDefault()
      remove(index)
    }
  }

  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-xs font-medium text-muted">{label}</legend>
      {items.map((value, index) => (
        <div
          key={index}
          className="flex min-h-10 items-center gap-2.5 rounded-control bg-sunken pl-3 focus-within:ring-2 focus-within:ring-accent-strong"
        >
          <span
            aria-hidden="true"
            className={cx('size-1.5 shrink-0 rounded-full', dot)}
          />
          <input
            ref={(node) => {
              inputs.current[index] = node
            }}
            aria-label={`${label}, ítem ${index + 1}`}
            placeholder={placeholder}
            className="min-w-0 flex-1 bg-transparent py-2 text-[13px] text-ink outline-none placeholder:text-muted/80"
            value={value}
            onChange={(event) => update(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          />
          {items.length > 1 && (
            <button
              type="button"
              aria-label={`Quitar ítem ${index + 1} de ${label}`}
              onClick={() => remove(index)}
              className="h-10 w-10 shrink-0 rounded-control text-base text-muted hover:text-ink"
            >
              ×
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() => insertAfter(items.length - 1)}
        className="min-h-9 rounded-control px-1 text-xs text-muted hover:text-ink"
      >
        + Agregar ítem <span className="font-mono text-[11px]">(Enter)</span>
      </button>
    </fieldset>
  )
}
