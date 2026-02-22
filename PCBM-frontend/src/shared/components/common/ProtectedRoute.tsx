import { Navigate } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'player';
}

export const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Backend returns roles as string, normalize it
  const userRole = user?.roles || user?.role;

  if (requiredRole && userRole !== requiredRole) {
    // Redirect to appropriate dashboard
    const redirectPath = userRole === 'admin' ? '/admin/dashboard' : '/player/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
};


