import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { nextSearchParams } from '@/utils/searchParams'

/**
 * State stored in the URL query string (?key=value). Default values are omitted from
 * the URL. Updates replace the history entry so typing in a search box doesn't spam Back.
 */
export function useQueryState(key, defaultValue = '') {
  const [params, setParams] = useSearchParams()
  const value = params.get(key) ?? defaultValue

  const setValue = useCallback(
    (next) =>
      setParams(
        nextSearchParams((p) => {
          if (next === defaultValue || next === '' || next == null) p.delete(key)
          else p.set(key, String(next))
        }),
        { replace: true },
      ),
    [key, defaultValue, setParams],
  )

  return [value, setValue]
}

/** Remove the given query keys at once (e.g. "Скинути фільтри"). */
export function useResetQuery(keys) {
  const [, setParams] = useSearchParams()
  const joined = keys.join(',')
  return useCallback(
    () => setParams(nextSearchParams((p) => joined.split(',').forEach((k) => p.delete(k))), { replace: true }),
    [setParams, joined],
  )
}
