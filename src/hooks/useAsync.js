import { useCallback, useEffect, useRef, useState } from 'react'

export function useAsync(task, deps = []) {
  const [tick, setTick] = useState(0)
  const [result, setResult] = useState({ key: null, data: null, error: null })
  const taskRef = useRef(task)
  const key = `${tick}:${JSON.stringify(deps)}`

  useEffect(() => {
    taskRef.current = task
  })

  useEffect(() => {
    let alive = true
    Promise.resolve()
      .then(() => taskRef.current())
      .then(
        (data) => alive && setResult({ key, data, error: null }),
        (error) => alive && setResult({ key, data: null, error }),
      )
    return () => {
      alive = false
    }
  }, [key])

  const reload = useCallback(() => setTick((value) => value + 1), [])
  const settled = result.key === key
  return {
    data: result.data,
    error: settled ? result.error : null,
    loading: !settled && result.data === null,
    reload,
  }
}
