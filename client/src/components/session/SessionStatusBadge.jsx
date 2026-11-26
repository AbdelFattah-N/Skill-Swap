import React from 'react';

export const SessionStatusBadge = ({ status }) => {
  const styles = {
    pending: {
      bg: '#fef3c7',
      color: '#92400e',
      border: '1px solid #fde68a',
      label: 'Pending Confirmation',
    },
    confirmed: {
      bg: '#dcfce7',
      color: '#166534',
      border: '1px solid #bbf7d0',
      label: 'Confirmed',
    },
    cancelled: {
      bg: '#fee2e2',
      color: '#991b1b',
      border: '1px solid #fecaca',
      label: 'Cancelled',
    },
    completed: {
      bg: '#e0e7ff',
      color: '#3730a3',
      border: '1px solid #c7d2fe',
      label: 'Completed',
    },
  };

  const current = styles[status] || {
    bg: '#f3f4f6',
    color: '#374151',
    border: '1px solid #e5e7eb',
    label: status,
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 10px',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: '700',
        backgroundColor: current.bg,
        color: current.color,
        border: current.border,
        textTransform: 'uppercase',
      }}
    >
      {current.label}
    </span>
  );
};
