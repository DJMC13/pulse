import { cx } from '@/lib/cx'

const VARIANTS = {
  primary: 'bg-accent-strong text-white hover:bg-accent-deep',
  secondary: 'bg-surface text-ink border border-line-strong hover:bg-sunken',
  dark: 'bg-ink text-white hover:bg-sidebar-active',
  ghost: 'text-muted hover:bg-sunken hover:text-ink',
  danger: 'bg-danger text-white hover:opacity-90',
}

const SIZES = {
  md: 'min-h-10 px-4 text-[13px]',
  sm: 'min-h-9 px-3 text-xs',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className,
  children,
  type = 'button',
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-control font-medium transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  )
}
