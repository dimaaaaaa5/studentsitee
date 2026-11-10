import { useLocation } from 'react-router-dom'

/** Router state that lets a detail page link back to the exact list URL (with filters). */
export function useReturnState() {
  const { pathname, search } = useLocation()
  return { from: pathname + search }
}
