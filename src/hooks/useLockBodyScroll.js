import { useEffect } from 'react'

let locks = 0

/** Prevents page scrolling while `active` is true (supports nested overlays). */
export function useLockBodyScroll(active) {
  useEffect(() => {
    if (!active) return
    locks += 1
    const { style } = document.body
    const prev = style.overflow
    style.overflow = 'hidden'
    return () => {
      locks -= 1
      if (locks === 0) style.overflow = prev
    }
  }, [active])
}
