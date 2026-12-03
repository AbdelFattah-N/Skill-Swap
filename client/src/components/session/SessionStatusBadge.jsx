import React from 'react';
import './SessionStatusBadge.css';

export const SessionStatusBadge = ({ status }) => {
  const styles = {
    pending: {
      modifier: 'session-status-badge--pending',
      label: 'Pending Confirmation',
    },
    confirmed: {
      modifier: 'session-status-badge--confirmed',
      label: 'Confirmed',
    },
    cancelled: {
      modifier: 'session-status-badge--cancelled',
      label: 'Cancelled',
    },
    completed: {
      modifier: 'session-status-badge--completed',
      label: 'Completed',
    },
  };

  const current = styles[status] || {
    modifier: 'session-status-badge--default',
    label: status,
  };

  return (
    <span className={`session-status-badge ${current.modifier}`}>
      {current.label}
    </span>
  );
};
