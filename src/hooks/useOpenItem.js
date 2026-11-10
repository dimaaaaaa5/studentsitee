import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { itemHref } from '@/utils/routes'
import { usePreview } from './usePreview'

/** Opens a content item: its detail page if one exists, otherwise the preview dialog. */
export function useOpenItem() {
  const navigate = useNavigate()
  const { openPreview } = usePreview()

  return useCallback(
    (type, id) => {
      const href = itemHref(type, id)
      if (href) navigate(href)
      else openPreview(type, id)
    },
    [navigate, openPreview],
  )
}
