import { useCallback, useEffect, useState } from 'react'
import { ToastContext } from '@/hooks/toastContext'
import { cx } from '@/lib/cx'

const TONES = {
  ok: 'border-l-ok',
  warn: 'border-l-warn',
  error: 'border-l-danger',
}

function ToastItem({ toast, onExpire }) {
  useEffect(() => {
    const id = setTimeout(() => onExpire(toast.id), 5000)
    return () => clearTimeout(id)
  }, [toast.id, onExpire])

  return (
    <div
      className={cx(
        'rounded-control border border-l-4 border-line bg-surface px-4 py-3 text-[13px] shadow-pop',
        TONES[toast.tone],
      )}
    >
      {toast.message}
    </div>
  )
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const push = useCallback((message, tone = 'ok') => {
    setToasts((current) => [...current, { id: crypto.randomUUID(), message, tone }])
  }, [])

  const expire = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div
        aria-live="polite"
        className="fixed inset-x-4 bottom-20 z-50 space-y-2 md:inset-x-auto md:right-6 md:bottom-6 md:w-96"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onExpire={expire} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
