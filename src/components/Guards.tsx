import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { homePathForRole, workspaceForRole, type Workspace } from '../lib/roles'
import { FullScreenLoader } from '../components/States'

export function RequireAuth() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <FullScreenLoader />
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
  }

  return <Outlet />
}

export function RequireRole({
  allow,
  children,
}: {
  allow: Workspace[]
  children?: ReactNode
}) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <FullScreenLoader />
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
  }

  if (!allow.includes(workspaceForRole(user.peran))) {
    return <Navigate to={homePathForRole(user)} replace />
  }

  return children ? <>{children}</> : <Outlet />
}

export function PublicOnly() {
  const { user, loading } = useAuth()

  if (loading) {
    return <FullScreenLoader />
  }

  if (user) {
    return <Navigate to={homePathForRole(user)} replace />
  }

  return <Outlet />
}
