import React from 'react';
import { NavLink, Link } from 'react-router-dom';

export const AdminLayout = ({ children, title, subtitle }) => {
  const navItems = [
    { label: '📊 Dashboard Overview', path: '/admin' },
    { label: '👥 User Management', path: '/admin/users' },
    { label: '🎓 Skill Management', path: '/admin/skills' },
  ];

  return (
    <div style={{ maxWidth: '1200px', margin: '30px auto', padding: '0 24px' }}>
      {/* Admin Header Banner */}
      <div
        style={{
          backgroundColor: '#1e293b',
          color: '#ffffff',
          borderRadius: '12px',
          padding: '24px 32px',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                backgroundColor: '#ef4444',
                color: '#ffffff',
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '4px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              Admin Portal
            </span>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 700, margin: 0 }}>
              {title || 'Platform Administration'}
            </h1>
          </div>
          {subtitle && (
            <p style={{ margin: '6px 0 0 0', color: '#94a3b8', fontSize: '0.95rem' }}>
              {subtitle}
            </p>
          )}
        </div>

        <Link
          to="/"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            color: '#f8fafc',
            textDecoration: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            fontSize: '0.85rem',
            fontWeight: 500,
            border: '1px solid rgba(255, 255, 255, 0.2)',
          }}
        >
          ← Return to SkillSwap
        </Link>
      </div>

      {/* Admin Navigation Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '2px solid #e2e8f0',
          marginBottom: '28px',
        }}
      >
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin'}
            style={({ isActive }) => ({
              padding: '12px 20px',
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '0.95rem',
              color: isActive ? '#2563eb' : '#64748b',
              borderBottom: isActive ? '3px solid #2563eb' : '3px solid transparent',
              marginBottom: '-2px',
              transition: 'all 0.15s ease',
            })}
          >
            {item.label}
          </NavLink>
        ))}
      </div>

      {/* Main Content Area */}
      <div>{children}</div>
    </div>
  );
};
