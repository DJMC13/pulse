export function roleLabel(role) {
  return role === 'lead' ? 'Tech Lead' : 'Miembro'
}

export function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`
}
