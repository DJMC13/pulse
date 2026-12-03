export function involvesUser(alert, userId) {
  return alert.item_a?.user_id === userId || alert.item_b?.user_id === userId
}

export function detectorPrecision(alerts) {
  const confirmed = alerts.filter((alert) => alert.status === 'confirmed').length
  const falsePositive = alerts.filter((alert) => alert.status === 'false_positive').length
  const reviewed = confirmed + falsePositive
  return {
    confirmed,
    falsePositive,
    reviewed,
    rate: reviewed ? confirmed / reviewed : null,
  }
}
