import { InvalidModelOutputError } from './ai/errors.js'
import { badRequest } from './http.js'

export { InvalidModelOutputError }

export function parseInput(schema, value) {
  const result = schema.safeParse(value)
  if (!result.success) throw badRequest(result.error.issues[0]?.message ?? 'Solicitud inválida')
  return result.data
}

function stripCodeFence(text) {
  return text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
}

export function parseModelJson(schema, text) {
  let raw
  try {
    raw = JSON.parse(stripCodeFence(text))
  } catch {
    return { ok: false }
  }
  const result = schema.safeParse(raw)
  return result.success ? { ok: true, data: result.data } : { ok: false }
}

export async function generateValidated({ schema, generateText, system, prompt, retries = 1 }) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const text = await generateText({ system, prompt, json: true })
    const parsed = parseModelJson(schema, text)
    if (parsed.ok) return parsed.data
  }
  throw new InvalidModelOutputError()
}
