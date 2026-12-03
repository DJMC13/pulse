import { AiUnavailableError } from './errors.js'

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta'
const EMBED_BATCH_SIZE = 100
const RETRYABLE = (status) => status === 429 || status >= 500

export const DEFAULT_TEXT_MODEL = 'gemini-3.8-flash'
export const DEFAULT_EMBED_MODEL = 'gemini-embedding-2'

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function normalize(vector) {
  const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0))
  return norm === 0 ? vector : vector.map((v) => v / norm)
}

export function createGeminiProvider({
  apiKey,
  textModel = DEFAULT_TEXT_MODEL,
  fallbackTextModels = [],
  embedModel = DEFAULT_EMBED_MODEL,
  dimension = 768,
  fetchImpl = fetch,
  sleep = defaultSleep,
  retryDelayMs = 1500,
}) {
  if (!apiKey) throw new AiUnavailableError('GEMINI_API_KEY is not configured')

  async function post(path, body) {
    let lastError
    for (let attempt = 0; attempt < 2; attempt++) {
      if (attempt > 0) await sleep(retryDelayMs)
      let response
      try {
        response = await fetchImpl(`${BASE_URL}/${path}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify(body),
        })
      } catch (cause) {
        lastError = new AiUnavailableError('Gemini request failed', { cause })
        continue
      }
      if (response.ok) return response.json()
      lastError = new AiUnavailableError(`Gemini responded ${response.status}`, {
        status: response.status,
      })
      if (!RETRYABLE(response.status)) break
    }
    throw lastError
  }

  async function generateText({ system, prompt, json = false }) {
    const body = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      ...(system && { systemInstruction: { parts: [{ text: system }] } }),
      ...(json && { generationConfig: { responseMimeType: 'application/json' } }),
    }
    let data
    let failure
    for (const model of [textModel, ...fallbackTextModels]) {
      try {
        data = await post(`models/${model}:generateContent`, body)
        break
      } catch (error) {
        failure = error
        if (!(error instanceof AiUnavailableError) || !RETRYABLE(error.status ?? 500)) throw error
      }
    }
    if (!data) throw failure
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('')
    if (!text) throw new AiUnavailableError('Gemini returned an empty response')
    return text
  }

  function embedRequest(text) {
    return {
      model: `models/${embedModel}`,
      content: { parts: [{ text }] },
      outputDimensionality: dimension,
      ...(embedModel.includes('embedding-001') && { taskType: 'SEMANTIC_SIMILARITY' }),
    }
  }

  async function embed(texts) {
    const vectors = []
    for (let i = 0; i < texts.length; i += EMBED_BATCH_SIZE) {
      const chunk = texts.slice(i, i + EMBED_BATCH_SIZE)
      const data = await post(`models/${embedModel}:batchEmbedContents`, {
        requests: chunk.map(embedRequest),
      })
      if (data.embeddings?.length !== chunk.length) {
        throw new AiUnavailableError('Gemini returned an unexpected embeddings count')
      }
      vectors.push(...data.embeddings.map((e) => normalize(e.values)))
    }
    return vectors
  }

  return { generateText, embed }
}
