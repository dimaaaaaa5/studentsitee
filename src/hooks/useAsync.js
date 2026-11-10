import { useEffect, useRef, useState } from 'react'

/**
 * Runs an async function and returns { data, loading, error }.
 * Re-runs when `key` changes; results of stale calls are ignored.
 *
 *   useAsync(() => getItem(type, id), `${type}:${id}`)
 */
export function useAsync(fn, key = '') {
  const fnRef = useRef(fn)
  const [result, setResult] = useState({ key: null, data: undefined, error: null })

  useEffect(() => {
    fnRef.current = fn
  })

  useEffect(() => {
    let active = true
    fnRef
      .current()
      .then((data) => active && setResult({ key, data, error: null }))
      .catch((error) => active && setResult({ key, data: undefined, error }))
    return () => {
      active = false
    }
  }, [key])

  const settled = result.key === key
  return { data: settled ? result.data : undefined, error: settled ? result.error : null, loading: !settled }
}
