const DRAFT_PREFIX = 'pulse:chat:draft:'
const SEEN_PREFIX = 'pulse:chat:lastSeenAt:'

export function loadChatDraft(userId) {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT_PREFIX + userId))
    return typeof draft?.text === 'string'
      ? { text: draft.text, alertId: draft.alertId ?? null }
      : null
  } catch {
    return null
  }
}

export function saveChatDraft(userId, draft) {
  try {
    if (draft.text) sessionStorage.setItem(DRAFT_PREFIX + userId, JSON.stringify(draft))
    else sessionStorage.removeItem(DRAFT_PREFIX + userId)
  } catch {
    return
  }
}

export function getLastSeenChatAt(userId) {
  try {
    return localStorage.getItem(SEEN_PREFIX + userId)
  } catch {
    return null
  }
}

export function markChatSeen(userId) {
  try {
    localStorage.setItem(SEEN_PREFIX + userId, new Date().toISOString())
  } catch {
    return
  }
}
