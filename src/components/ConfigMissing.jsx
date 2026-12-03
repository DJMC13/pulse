import Card from '@/components/Card'

export default function ConfigMissing() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl items-center px-4">
      <Card className="w-full">
        <h1 className="text-xl font-semibold">Falta configurar Pulse</h1>
        <p className="mt-2 text-[13px] text-muted">
          No se encontraron las credenciales de Supabase. Copia{' '}
          <code className="rounded bg-sunken px-1 font-mono">.env.example</code> a{' '}
          <code className="rounded bg-sunken px-1 font-mono">.env</code>, completa estas
          variables y reinicia el servidor de desarrollo:
        </p>
        <ul className="mt-3 space-y-1 font-mono text-[13px]">
          <li>VITE_SUPABASE_URL</li>
          <li>VITE_SUPABASE_ANON_KEY</li>
        </ul>
      </Card>
    </main>
  )
}
