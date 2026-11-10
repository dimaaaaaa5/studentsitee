import { useEffect } from 'react'

const APP = 'LP Community'

/** Sets the browser tab title ("Оголошення · LP Community"). Pass a falsy title to keep the default. */
export function useDocumentTitle(title) {
  useEffect(() => {
    if (title) document.title = `${title} · ${APP}`
  }, [title])
}
