import { useCallback, useEffect, useState } from 'react'

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

/**
 * useState mirrored to localStorage under `key`.
 * When `key` changes (e.g. another account signs in) the value is re-read for the new key.
 */
export function usePersistentState(key, initialValue) {
  const [state, setState] = useState(() => ({ key, value: read(key, initialValue) }))

  let current = state
  if (state.key !== key) {
    current = { key, value: read(key, initialValue) }
    setState(current)
  }

  useEffect(() => {
    try {
      localStorage.setItem(current.key, JSON.stringify(current.value))
    } catch {
      /* storage unavailable */
    }
  }, [current.key, current.value])

  const setValue = useCallback(
    (updater) => setState((s) => ({ key: s.key, value: typeof updater === 'function' ? updater(s.value) : updater })),
    [],
  )

  return [current.value, setValue]
}
