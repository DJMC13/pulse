const MAX_TOPIC = 160

export function coordinationMessage(name, topic) {
  const clean = (topic ?? '').replace(/\s+/g, ' ').trim().replace(/[.\s]+$/, '')
  const short = clean.length > MAX_TOPIC ? `${clean.slice(0, MAX_TOPIC - 1)}…` : clean
  const detail = short ? `: ${short}` : ''
  return `@${name} vi que trabajamos en algo parecido${detail}. ¿Coordinamos?`
}
