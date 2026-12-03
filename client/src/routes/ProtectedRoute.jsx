import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Spinner } from '../components/common/Spinner';

const FullPageLoader = () => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      backgroundColor: 'var(--color-gray-50)',
    }}
  >
    <Spinner size={36} />
  </div>
);

export const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <FullPageLoader />;

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

/**
 * MemberRoute:
 * Only accessible by authenticated members with role === 'user'.
 * Admin and moderator accounts are redirected to /admin.
 */
export const MemberRoute = () => {
  const { isAuthenticated, isStaff, loading } = useAuth();

  if (loading) return <FullPageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isStaff) return <Navigate to="/admin" replace />;

  return <Outlet />;
};

/**
 * AdminRoute:
 * Accessible by both administrators and moderators (role === 'admin' | 'moderator').
 * Regular users are redirected to /matches.
 */
export const AdminRoute = () => {
  const { isAuthenticated, isStaff, loading } = useAuth();

  if (loading) return <FullPageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return isStaff ? <Outlet /> : <Navigate to="/matches" replace />;
};

/**
 * AdminOnlyRoute:
 * Accessible strictly by role === 'admin' (e.g., /admin/categories).
 * Moderators are redirected to /admin.
 */
export const AdminOnlyRoute = () => {
  const { isAuthenticated, isAdmin, isStaff, loading } = useAuth();

  if (loading) return <FullPageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isAdmin) return <Outlet />;

  return isStaff ? <Navigate to="/admin" replace /> : <Navigate to="/matches" replace />;
};
