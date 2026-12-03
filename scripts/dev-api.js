import { createServer } from 'node:http'
import { readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const API_DIR = fileURLToPath(new URL('../api', import.meta.url))
const PORT = Number(process.env.API_PORT) || 3001

function listHandlers(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith('_')) return []
    const full = join(dir, entry.name)
    if (entry.isDirectory()) return listHandlers(full)
    return entry.name.endsWith('.js') ? [full] : []
  })
}

function buildRoutes() {
  return listHandlers(API_DIR)
    .map((file) => {
      const segments = relative(API_DIR, file).slice(0, -3).split(sep)
      const params = []
      const pattern = segments
        .map((s) => {
          const dynamic = /^\[(.+)\]$/.exec(s)
          if (!dynamic) return s
          params.push(dynamic[1])
          return '([^/]+)'
        })
        .join('/')
      return { file, params, regex: new RegExp(`^/api/${pattern}/?$`), dynamic: params.length }
    })
    .sort((a, b) => a.dynamic - b.dynamic)
}

function matchRoute(routes, pathname) {
  for (const route of routes) {
    const match = route.regex.exec(pathname)
    if (match) {
      const query = Object.fromEntries(route.params.map((name, i) => [name, decodeURIComponent(match[i + 1])]))
      return { route, query }
    }
  }
  return null
}

async function readJsonBody(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const text = Buffer.concat(chunks).toString('utf8')
  if (!text) return undefined
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

function shimResponse(res) {
  res.status = (code) => {
    res.statusCode = code
    return res
  }
  res.json = (payload) => {
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(payload))
    return res
  }
  return res
}

const routes = buildRoutes()

createServer(async (req, res) => {
  shimResponse(res)
  const url = new URL(req.url, `http://${req.headers.host}`)
  const matched = matchRoute(routes, url.pathname)
  if (!matched) return res.status(404).json({ error: 'Not found' })

  req.query = { ...Object.fromEntries(url.searchParams), ...matched.query }
  req.body = await readJsonBody(req)
  try {
    const { default: handler } = await import(`${pathToFileURL(matched.route.file).href}`)
    await handler(req, res)
  } catch (error) {
    console.error(error)
    if (!res.headersSent) res.status(500).json({ error: 'Error interno del servidor' })
  }
}).listen(PORT, () => {
  console.log(`API dev server on http://localhost:${PORT} (${routes.length} routes)`)
})
