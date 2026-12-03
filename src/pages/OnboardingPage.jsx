import AuthLayout from '@/pages/AuthLayout'
import TeamSetupForm from '@/features/auth/TeamSetupForm'

export default function OnboardingPage() {
  return (
    <AuthLayout
      title="Tu equipo"
      subtitle="Crea un equipo nuevo o únete con el código que te compartieron."
    >
      <TeamSetupForm />
    </AuthLayout>
  )
}
