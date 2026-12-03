import { Link } from 'react-router-dom'
import EmptyState from '@/components/EmptyState'

export default function NotFoundPage() {
  return (
    <EmptyState
      title="Página no encontrada"
      action={
        <Link to="/" className="font-medium text-accent-strong underline">
          Volver a Hoy
        </Link>
      }
    />
  )
}
