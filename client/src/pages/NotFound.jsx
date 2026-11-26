import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common';

export const NotFound = () => {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f9fafb',
        padding: '20px',
      }}
    >
      <h1 style={{ fontSize: '4rem', fontWeight: 800, margin: 0, color: '#2563eb' }}>404</h1>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 600, color: '#1f2937', margin: '8px 0 16px 0' }}>
        Page Not Found
      </h2>
      <p style={{ color: '#6b7280', marginBottom: '24px' }}>
        The page you are looking for does not exist.
      </p>
      <Link to="/" style={{ textDecoration: 'none' }}>
        <Button variant="primary">Return Home</Button>
      </Link>
    </div>
  );
};
