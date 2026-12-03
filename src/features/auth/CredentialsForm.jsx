import Button from '@/components/Button'
import Field from '@/components/Field'
import { useCredentialsForm } from '@/features/auth/useCredentialsForm'

export default function CredentialsForm() {
  const { mode, setMode, fields, setField, busy, notice, submit } = useCredentialsForm()
  const isLogin = mode === 'login'

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field
        label="Correo electrónico"
        type="email"
        autoComplete="email"
        required
        value={fields.email}
        onChange={(event) => setField('email', event.target.value)}
      />
      <Field
        label="Contraseña"
        type="password"
        autoComplete={isLogin ? 'current-password' : 'new-password'}
        minLength={6}
        required
        value={fields.password}
        onChange={(event) => setField('password', event.target.value)}
      />
      {notice && (
        <p role="status" className="rounded-control bg-warn-soft p-3 text-[13px]">
          {notice}
        </p>
      )}
      <Button type="submit" loading={busy} className="w-full">
        {isLogin ? 'Iniciar sesión' : 'Crear cuenta'}
      </Button>
      <p className="text-center text-[13px] text-muted">
        {isLogin ? '¿Primera vez?' : '¿Ya tienes cuenta?'}{' '}
        <button
          type="button"
          className="font-medium text-accent-strong underline"
          onClick={() => setMode(isLogin ? 'signup' : 'login')}
        >
          {isLogin ? 'Crear cuenta' : 'Iniciar sesión'}
        </button>
      </p>
    </form>
  )
}
