import Card from '@/components/Card'

export default function StatCard({ label, value, hint, tone = 'text-muted' }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-2 text-[28px] font-semibold leading-none">{value}</p>
      {hint && <p className={`mt-2 font-mono text-[11px] ${tone}`}>{hint}</p>}
    </Card>
  )
}
