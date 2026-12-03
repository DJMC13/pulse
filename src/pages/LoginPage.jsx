import AuthLayout from '@/pages/AuthLayout'
import CredentialsForm from '@/features/auth/CredentialsForm'

export default function LoginPage() {
  return (
    <AuthLayout
      title="Bienvenido a Pulse"
      subtitle="Check-ins de 2 minutos. La IA conecta lo que tu equipo está haciendo."
    >
      <CredentialsForm />
    </AuthLayout>
  )
}
