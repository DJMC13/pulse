import Card from '@/components/Card'

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
      <p className="mb-6 flex items-center gap-2 text-lg font-semibold">
        <span aria-hidden="true" className="size-2.5 rounded-full bg-accent" />
        Pulse
      </p>
      <Card className="p-6">
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="mb-5 mt-1 text-[13px] text-muted">{subtitle}</p>
        {children}
      </Card>
    </main>
  )
}
