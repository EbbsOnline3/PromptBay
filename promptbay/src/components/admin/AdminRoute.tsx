import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAdmin } from '../../contexts/AdminContext';

export default function AdminRoute() {
  const { admin, isAuthenticated, isLoading } = useAdmin();
  const location = useLocation();

  // Allow login page without auth
  if (location.pathname === '/admin/login') {
    return <Outlet />;
  }

  // Show nothing while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  // Not authenticated — redirect to login
  if (!isAuthenticated || !admin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // Authenticated — render admin pages
  return <Outlet />;
}