import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/authStore';
import { canAccessRoute } from '../../lib/permissions';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && role !== 'admin') {
    return <Navigate to="/access-denied" replace />;
  }

  if (!canAccessRoute(role, location.pathname)) {
    return <Navigate to="/access-denied" replace />;
  }

  return children;
}
