import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { isAuthenticated, canViewPath } from '../lib/auth.js'

export default function ProtectedRoute() {
  const location = useLocation()
  if (!isAuthenticated()) return <Navigate to="/login" replace />
  
  // Strip trailing slashes or subpaths to match keys in MODULE_MAP
  const basePath = '/' + location.pathname.split('/')[1]
  if (!canViewPath(basePath)) {
    return <Navigate to="/dashboard" replace />
  }
  
  return <Outlet />
}
