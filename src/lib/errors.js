export class ApiError extends Error {
  constructor(message, { status = 0, code = 'unknown' } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

const MESSAGES = {
  rate_limited: 'Demasiadas solicitudes. Espera un momento e inténtalo de nuevo.',
  ai_unavailable: 'La IA no está disponible ahora. Tu información sigue guardada.',
  unauthorized: 'Tu sesión expiró. Vuelve a iniciar sesión.',
  network: 'No hay conexión con el servidor.',
}

export function friendlyError(error) {
  if (error instanceof ApiError && MESSAGES[error.code]) return MESSAGES[error.code]
  return error?.message || 'Ocurrió un error inesperado.'
}
