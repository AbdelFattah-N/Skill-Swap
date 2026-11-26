import React from 'react';

export const Toast = ({ message, type = 'info', onClose }) => {
  if (!message) return null;

  const bgColors = {
    success: '#10b981',
    error: '#ef4444',
    info: '#2563eb',
    warning: '#f59e0b',
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        backgroundColor: bgColors[type] || bgColors.info,
        color: '#ffffff',
        padding: '12px 20px',
        borderRadius: '6px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        zIndex: 1100,
        fontSize: '0.9rem',
      }}
    >
      <span>{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#ffffff',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          ×
        </button>
      )}
    </div>
  );
};
