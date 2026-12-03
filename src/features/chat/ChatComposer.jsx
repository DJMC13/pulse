import { useRef } from 'react'
import Button from '@/components/Button'
import Chip from '@/components/Chip'
import { cx } from '@/lib/cx'
import MentionMenu, { MENU_ID, optionId } from '@/features/chat/MentionMenu'
import { MAX_LENGTH, useChatComposer } from '@/features/chat/useChatComposer'

export default function ChatComposer({ userId, members, initial, onSend }) {
  const field = useRef(null)
  const composer = useChatComposer({ field, userId, members, initial, onSend })
  const remaining = MAX_LENGTH - composer.text.length

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        composer.submit()
      }}
      className="border-t border-line p-3"
    >
      {composer.alertId && (
        <div className="mb-2 flex items-center gap-2">
          <Chip tone="red">Sobre una alerta de duplicidad</Chip>
          <button
            type="button"
            onClick={composer.removeAlert}
            className="min-h-8 rounded-control px-1 text-xs text-muted hover:text-ink"
          >
            Quitar vínculo
          </button>
        </div>
      )}
      <div className="relative flex items-end gap-2">
        {composer.open && (
          <MentionMenu
            members={composer.matches}
            selected={composer.selected}
            onPick={composer.pick}
          />
        )}
        <textarea
          ref={field}
          rows={2}
          maxLength={MAX_LENGTH}
          aria-label="Escribir mensaje"
          role="combobox"
          aria-expanded={composer.open}
          aria-controls={composer.open ? MENU_ID : undefined}
          aria-activedescendant={composer.open ? optionId(composer.selected) : undefined}
          aria-autocomplete="list"
          placeholder="Escribe un mensaje. Usa @ para mencionar."
          value={composer.text}
          onChange={composer.change}
          onKeyDown={composer.keyDown}
          onSelect={composer.syncCaret}
          className="min-h-16 min-w-0 flex-1 resize-none rounded-control bg-sunken px-3 py-2 text-[13px] text-ink outline-none placeholder:text-muted/80 focus:ring-2 focus:ring-accent-strong"
        />
        <Button type="submit" loading={composer.sending} disabled={!composer.canSend}>
          Enviar
        </Button>
      </div>
      <div className="mt-1.5 flex justify-between gap-3 font-mono text-[11px] text-muted">
        <span className="hidden sm:inline">Enter envía · Shift + Enter nueva línea</span>
        <span className={cx('ml-auto', remaining < 50 && 'text-danger')}>
          {composer.text.length}/{MAX_LENGTH}
        </span>
      </div>
    </form>
  )
}
