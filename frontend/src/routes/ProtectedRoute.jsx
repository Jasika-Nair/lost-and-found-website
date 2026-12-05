import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from '../components/common/Loader.jsx';

// These guards are for navigation only; the server enforces the real permissions.
export function ProtectedRoute() {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />;
}

export function AdminRoute() {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== 'admin') {
    return (
      <div className="container py-5 text-center">
        <h1>403 - Access denied</h1>
        <p>This area is for administrators only.</p>
        <Link to="/" className="btn btn-primary">Back to home</Link>
      </div>
    );
  }
  return <Outlet />;
}

export function GuestRoute() {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loader />;
  if (user) {
    const home = user.role === 'admin' ? '/admin/dashboard' : '/';
    return <Navigate to={location.state?.from || home} replace />;
  }
  return <Outlet />;
}
