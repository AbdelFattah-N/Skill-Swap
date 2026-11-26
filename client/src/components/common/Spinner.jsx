import React from 'react';

export const Spinner = ({ size = 24, color = '#2563eb' }) => {
  return (
    <div
      style={{
        width: size,
        height: size,
        border: `3px solid rgba(0, 0, 0, 0.1)`,
        borderTopColor: color,
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
        display: 'inline-block',
      }}
    />
  );
};
