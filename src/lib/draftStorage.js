const PREFIX = 'pulse:draft:'
const KINDS = ['done', 'planned', 'blocker']

function isValid(draft) {
  return KINDS.every((kind) => Array.isArray(draft?.[kind]) && draft[kind].length > 0)
}

export function loadDraft(key) {
  try {
    const draft = JSON.parse(localStorage.getItem(PREFIX + key))
    return isValid(draft) ? draft : null
  } catch {
    return null
  }
}

export function saveDraft(key, values) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(values))
    return true
  } catch {
    return false
  }
}

export function clearDraft(key) {
  try {
    localStorage.removeItem(PREFIX + key)
  } catch {
    return
  }
}
