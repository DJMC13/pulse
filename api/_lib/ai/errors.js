export class AiUnavailableError extends Error {
  constructor(message, { status, cause } = {}) {
    super(message, { cause })
    this.name = 'AiUnavailableError'
    this.status = status
  }
}

export class InvalidModelOutputError extends AiUnavailableError {
  constructor() {
    super('El modelo devolvió una respuesta con formato inválido')
    this.name = 'InvalidModelOutputError'
  }
}
