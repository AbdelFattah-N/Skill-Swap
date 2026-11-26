import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/common';

export const Home = () => {
  const { user, logout } = useAuth();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', padding: '40px 20px' }}>
      <div
        style={{
          maxWidth: '800px',
          margin: '0 auto',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '36px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 4px 0', color: '#111827' }}>
              SkillSwap Dashboard
            </h1>
            <p style={{ margin: 0, color: '#6b7280' }}>
              Phase 1 (Foundation & Auth) active
            </p>
          </div>
          <Button variant="secondary" onClick={logout}>
            Log Out
          </Button>
        </div>

        <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '20px', marginBottom: '24px' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#1e40af' }}>Welcome back, {user?.name}!</h3>
          <p style={{ margin: 0, color: '#1e3a8a', fontSize: '0.95rem' }}>
            You are successfully authenticated.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div style={{ padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: '#6b7280', textTransform: 'uppercase', fontWeight: 600 }}>Email</span>
            <p style={{ margin: '6px 0 0 0', fontWeight: 500, color: '#111827' }}>{user?.email}</p>
          </div>
          <div style={{ padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: '#6b7280', textTransform: 'uppercase', fontWeight: 600 }}>Role</span>
            <p style={{ margin: '6px 0 0 0', fontWeight: 500, color: '#111827', textTransform: 'capitalize' }}>{user?.role}</p>
          </div>
          <div style={{ padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: '#6b7280', textTransform: 'uppercase', fontWeight: 600 }}>Account Status</span>
            <p style={{ margin: '6px 0 0 0', fontWeight: 500, color: '#10b981' }}>
              {user?.isActive ? 'Active' : 'Deactivated'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
