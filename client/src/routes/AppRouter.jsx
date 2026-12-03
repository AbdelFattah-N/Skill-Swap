import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Landing } from '../pages/public/Landing';
import { Login } from '../pages/public/Login';
import { Register } from '../pages/public/Register';
import { Profile } from '../pages/Profile';
import { EditProfile } from '../pages/EditProfile';
import { Matches } from '../pages/Matches';
import { Requests } from '../pages/Requests';
import { Chat } from '../pages/Chat';
import { Sessions } from '../pages/Sessions';
import { NotFound } from '../pages/public/NotFound';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { AdminUsers } from '../pages/admin/AdminUsers';
import { AdminSkills } from '../pages/admin/AdminSkills';
import { AdminCategories } from '../pages/admin/AdminCategories';
import { AdminReviews } from '../pages/admin/AdminReviews';
import { ProtectedRoute, MemberRoute, AdminRoute, AdminOnlyRoute } from './ProtectedRoute';
import { AppLayout, PublicHeader } from '../components/layout';
import { ErrorBoundary, Spinner } from '../components/common';
import { useAuth } from '../hooks/useAuth';

/**
 * RootRoute:
 * - Unauthenticated visitors -> Landing Page explaining SkillSwap with CTA buttons.
 * - Authenticated admin -> /admin
 * - Authenticated member -> /matches
 */
const RootRoute = () => {
  const { isAuthenticated, isStaff, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--color-gray-50)' }}>
        <Spinner size={36} />
      </div>
    );
  }

  if (isAuthenticated) {
    return isStaff ? <Navigate to="/admin" replace /> : <Navigate to="/matches" replace />;
  }

  return (
    <>
      <PublicHeader />
      <Landing />
    </>
  );
};

export const AppRouter = () => {
  return (
    <ErrorBoundary>
      <Routes>
        {/* Root Route: Shows Landing Page to visitors, or redirects logged-in users */}
        <Route path="/" element={<RootRoute />} />

        {/* Public Auth Routes */}
        <Route
          path="/login"
          element={
            <>
              <PublicHeader />
              <Login />
            </>
          }
        />
        <Route
          path="/register"
          element={
            <>
              <PublicHeader />
              <Register />
            </>
          }
        />

        {/* Authenticated Routes wrapped in Left Sidebar AppLayout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            {/* Member-Only Routes */}
            <Route element={<MemberRoute />}>
              <Route path="/matches" element={<Matches />} />
              <Route path="/requests" element={<Requests />} />
              <Route path="/sessions" element={<Sessions />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/chat/:id" element={<Chat />} />
              <Route path="/profile/edit" element={<EditProfile />} />
              <Route path="/profile/:userId" element={<Profile />} />
            </Route>

            {/* Admin & Moderator Routes */}
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/skills" element={<AdminSkills />} />
              <Route path="/admin/reviews" element={<AdminReviews />} />
              <Route element={<AdminOnlyRoute />}>
                <Route path="/admin/categories" element={<AdminCategories />} />
              </Route>
            </Route>
          </Route>
        </Route>

        {/* 404 Route */}
        <Route
          path="/404"
          element={
            <>
              <PublicHeader />
              <NotFound />
            </>
          }
        />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </ErrorBoundary>
  );
};
