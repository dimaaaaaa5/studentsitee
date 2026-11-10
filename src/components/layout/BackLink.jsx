import { ArrowLeft } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

/**
 * "← Оголошення" link back to a listing. If the user came from that listing (with filters),
 * it returns to the exact filtered URL passed in location.state.from.
 */
export function BackLink({ to, children }) {
  const { state } = useLocation()
  const target = state?.from?.startsWith(to) ? state.from : to

  return (
    <Link to={target} className="group mb-4 inline-flex items-center gap-2 rounded-md text-sm font-semibold text-muted transition-colors hover:text-fg">
      <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden />
      {children}
    </Link>
  )
}
