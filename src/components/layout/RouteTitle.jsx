import { useLayoutEffect } from 'react'
import { useLocation, useMatches } from 'react-router-dom'

const APP = 'LP Community'

/**
 * Applies `handle.title` of the deepest matched route as the document title.
 * Runs as a layout effect so that detail pages (useDocumentTitle, a regular effect)
 * can refine it afterwards with the item's own title.
 */
export function RouteTitle() {
  const matches = useMatches()
  const { pathname } = useLocation()
  const title = [...matches].reverse().find((m) => m.handle?.title)?.handle.title
  useLayoutEffect(() => {
    document.title = title ? `${title} · ${APP}` : APP
  }, [title, pathname])
  return null
}
