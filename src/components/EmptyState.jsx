export default function EmptyState({ title, children, action }) {
  return (
    <div className="rounded-card border border-dashed border-line-strong px-6 py-8 text-center">
      <p className="text-sm font-semibold">{title}</p>
      {children && (
        <p className="mx-auto mt-1 max-w-md text-[13px] text-muted">{children}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
