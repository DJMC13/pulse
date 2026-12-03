import { AiUnavailableError } from './errors.js'
import { createGeminiProvider } from './gemini.js'

const factories = {
  gemini: () =>
    createGeminiProvider({
      apiKey: process.env.GEMINI_API_KEY,
      textModel: process.env.GEMINI_TEXT_MODEL || undefined,
      fallbackTextModels: (process.env.GEMINI_TEXT_FALLBACKS || '')
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean),
      embedModel: process.env.GEMINI_EMBED_MODEL || undefined,
      dimension: Number(process.env.EMBED_DIM) || 768,
    }),
}

let override = null
let cached = null

export function setProvider(provider) {
  override = provider
}

function getProvider() {
  if (override) return override
  if (!cached) {
    const name = process.env.AI_PROVIDER || 'gemini'
    const factory = factories[name]
    if (!factory) throw new AiUnavailableError(`Unknown AI_PROVIDER: ${name}`)
    cached = factory()
  }
  return cached
}

export async function generateText({ system, prompt, json = false }) {
  return getProvider().generateText({ system, prompt, json })
}

export async function embed(texts) {
  if (texts.length === 0) return []
  return getProvider().embed(texts)
}

export { AiUnavailableError }
