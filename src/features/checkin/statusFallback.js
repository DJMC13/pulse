export async function withStatusFallback(run) {
  const withStatus = await run(true)
  return withStatus.error ? run(false) : withStatus
}
