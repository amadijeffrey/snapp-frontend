import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

export function RequireAuth() {
  const { session, ended } = useAuth()
  const location = useLocation()
  if (!session) return <Navigate to={ended ? '/session-ended' : '/login'} replace state={{ from: location }} />
  return <Outlet />
}

export function RedirectIfAuthed() {
  const { session } = useAuth()
  const location = useLocation()
  if (session) return <Navigate to={returnPath(location.state)} replace />
  return <Outlet />
}

// Where to send someone after they log in: back to where they were when the
// session ended or the guard bounced them, otherwise home.
export function returnPath(state: unknown): string {
  const from = (state as { from?: { pathname?: string; search?: string } } | null)?.from
  if (!from?.pathname || ['/login', '/register', '/session-ended'].includes(from.pathname)) return '/'
  return from.pathname + (from.search ?? '')
}
