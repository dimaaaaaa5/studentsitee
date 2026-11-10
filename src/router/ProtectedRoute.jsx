import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

/** Redirects to /login when there is no session; remembers where the user was going. */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}

/**
 * Keeps already signed-in users away from /login, /register, /forgot-password.
 * Only checks on arrival: after signing in on these pages, the page itself decides
 * where to go (e.g. registration → profile setup).
 */
export function GuestRoute() {
  const { isAuthenticated } = useAuth()
  const [signedInOnArrival] = useState(isAuthenticated)
  if (signedInOnArrival) return <Navigate to="/" replace />
  return <Outlet />
}
