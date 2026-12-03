export function mergeMessages(current, incoming) {
  const byId = new Map(current.map((message) => [message.id, message]))
  for (const message of incoming) byId.set(message.id, message)
  return [...byId.values()].sort((a, b) => a.created_at.localeCompare(b.created_at))
}

export function alertTopic(message) {
  const alert = message.alert
  return alert?.ai_explanation || alert?.item?.content || null
}
