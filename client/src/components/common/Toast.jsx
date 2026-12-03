import React from 'react';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import './Toast.css';

export const Toast = ({ message, type = 'info', onClose }) => {
  if (!message) return null;

  const typeConfig = {
    success: {
      modifier: 'toast--success',
      icon: CheckCircle,
    },
    error: {
      modifier: 'toast--error',
      icon: AlertCircle,
    },
    warning: {
      modifier: 'toast--warning',
      icon: AlertTriangle,
    },
    info: {
      modifier: 'toast--info',
      icon: Info,
    },
  };

  const current = typeConfig[type] || typeConfig.info;
  const Icon = current.icon;

  return (
    <div
      role="alert"
      className={`toast ${current.modifier}`}
    >
      <Icon className="toast__icon" aria-hidden="true" />
      <span className="toast__message">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="toast__close-btn"
        >
          <X style={{ width: '1rem', height: '1rem' }} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
