import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../common';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav
      style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        padding: '0 24px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
        <Link
          to="/"
          style={{
            fontSize: '1.25rem',
            fontWeight: '700',
            color: '#2563eb',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>SkillSwap</span>
        </Link>

        {isAuthenticated && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <Link
              to="/matches"
              style={{
                fontSize: '0.95rem',
                fontWeight: '500',
                color: '#4b5563',
                textDecoration: 'none',
              }}
            >
              Browse Matches
            </Link>
            <Link
              to="/requests"
              style={{
                fontSize: '0.95rem',
                fontWeight: '500',
                color: '#4b5563',
                textDecoration: 'none',
              }}
            >
              Requests
            </Link>
            <Link
              to="/sessions"
              style={{
                fontSize: '0.95rem',
                fontWeight: '500',
                color: '#4b5563',
                textDecoration: 'none',
              }}
            >
              Sessions
            </Link>
            <Link
              to="/chat"
              style={{
                fontSize: '0.95rem',
                fontWeight: '500',
                color: '#4b5563',
                textDecoration: 'none',
              }}
            >
              Messages
            </Link>
            <Link
              to={`/profile/${user?._id}`}
              style={{
                fontSize: '0.95rem',
                fontWeight: '500',
                color: '#4b5563',
                textDecoration: 'none',
              }}
            >
              My Profile
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                style={{
                  backgroundColor: '#fee2e2',
                  color: '#991b1b',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  padding: '3px 10px',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  border: '1px solid #fecaca',
                }}
                title="Go to Admin Portal"
              >
                👑 Admin Portal
              </Link>
            )}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {isAuthenticated ? (
          <>
            <Link
              to="/profile/edit"
              style={{
                fontSize: '0.9rem',
                color: '#2563eb',
                fontWeight: '500',
                textDecoration: 'none',
              }}
            >
              Edit Profile
            </Link>
            <span style={{ color: '#9ca3af' }}>|</span>
            <span style={{ fontSize: '0.9rem', color: '#374151', fontWeight: '500' }}>
              {user?.name}
            </span>
            <Button variant="secondary" onClick={handleLogout} style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
              Sign Out
            </Button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <Button variant="secondary" style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
                Sign In
              </Button>
            </Link>
            <Link to="/register" style={{ textDecoration: 'none' }}>
              <Button variant="primary" style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
                Register
              </Button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};
