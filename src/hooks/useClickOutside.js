import { useEffect } from 'react'

/** Calls `handler` when a pointer event happens outside every ref in `refs`. */
export function useClickOutside(refs, handler, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const list = Array.isArray(refs) ? refs : [refs]
    const onPointerDown = (event) => {
      if (list.some((ref) => ref.current?.contains(event.target))) return
      handler(event)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [refs, handler, enabled])
}
