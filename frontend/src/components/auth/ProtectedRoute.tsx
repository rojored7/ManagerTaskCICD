import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { PageLoader } from '@/components/ui/Spinner';

interface ProtectedRouteProps {
  requireVerified?: boolean;
  redirectTo?: string;
}

export function ProtectedRoute({ 
  requireVerified = false, 
  redirectTo = '/login' 
}: ProtectedRouteProps = {}) {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return <PageLoader />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    // Save the attempted location for redirect after login
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Check if email verification is required
  if (requireVerified && user && !user.isEmailVerified) {
    return <Navigate to="/verify-email-notice" replace />;
  }

  // Render child routes
  return <Outlet />;
}
