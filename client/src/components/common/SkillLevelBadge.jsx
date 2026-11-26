import React from 'react';

export const SkillLevelBadge = ({ level }) => {
  const styles = {
    beginner: {
      bg: '#ecfdf5',
      color: '#065f46',
      border: '1px solid #a7f3d0',
      label: 'Beginner',
    },
    intermediate: {
      bg: '#eff6ff',
      color: '#1e40af',
      border: '1px solid #bfdbfe',
      label: 'Intermediate',
    },
    advanced: {
      bg: '#faf5ff',
      color: '#6b21a8',
      border: '1px solid #e9d5ff',
      label: 'Advanced',
    },
  };

  const current = styles[level] || {
    bg: '#f3f4f6',
    color: '#374151',
    border: '1px solid #e5e7eb',
    label: level,
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 8px',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: '600',
        backgroundColor: current.bg,
        color: current.color,
        border: current.border,
        textTransform: 'capitalize',
      }}
    >
      {current.label}
    </span>
  );
};
