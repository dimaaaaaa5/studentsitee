import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { nextSearchParams } from '@/utils/searchParams'

const PARAM = 'preview'

/**
 * Opens any content item (announcement, event, community, project) in the global
 * preview dialog by putting `?preview=type:id` in the URL. Because it lives in the
 * URL, previews are linkable and the browser Back button closes them.
 */
export function usePreview() {
  const [params, setParams] = useSearchParams()
  const raw = params.get(PARAM)
  const [type, id] = raw ? raw.split(':') : []

  const openPreview = useCallback(
    (nextType, nextId) =>
      setParams(nextSearchParams((p) => p.set(PARAM, `${nextType}:${nextId}`))),
    [setParams],
  )

  const closePreview = useCallback(
    () =>
      setParams(nextSearchParams((p) => p.delete(PARAM))),
    [setParams],
  )

  return { preview: raw ? { type, id } : null, openPreview, closePreview }
}
