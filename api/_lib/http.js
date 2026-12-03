import { AiUnavailableError } from './ai/errors.js'

export class HttpError extends Error {
  constructor(status, code, message) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.code = code
  }
}

export const unauthorized = (message = 'Sesión no válida') => new HttpError(401, 'unauthorized', message)
export const badRequest = (message) => new HttpError(400, 'bad_request', message)
export const rateLimited = () =>
  new HttpError(429, 'rate_limited', 'Demasiadas solicitudes de IA. Intenta de nuevo en unos minutos.')

export function toErrorResponse(error) {
  if (error instanceof HttpError) {
    return { status: error.status, body: { error: error.message, code: error.code } }
  }
  if (error instanceof AiUnavailableError) {
    return {
      status: 503,
      body: { error: 'La IA no está disponible en este momento. Intenta de nuevo.', code: 'ai_unavailable' },
    }
  }
  return { status: 500, body: { error: 'Error interno del servidor' } }
}

export function route(allowedMethod, handler) {
  return async function wrapped(req, res) {
    try {
      if (req.method !== allowedMethod) {
        res.setHeader?.('Allow', allowedMethod)
        throw new HttpError(405, 'bad_request', 'Método no permitido')
      }
      const result = await handler(req)
      res.status(200).json(result)
    } catch (error) {
      const { status, body } = toErrorResponse(error)
      if (status === 500) console.error(error)
      res.status(status).json(body)
    }
  }
}

export function readBody(req) {
  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body
  return body ?? {}
}

function safeParse(text) {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}
