import React from 'react';

export const Input = ({
  label,
  id,
  type = 'text',
  error,
  value,
  onChange,
  placeholder,
  required = false,
  ...props
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
      {label && (
        <label htmlFor={id} style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>
          {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
        </label>
      )}
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        style={{
          padding: '10px 14px',
          borderRadius: '6px',
          border: error ? '1.5px solid #ef4444' : '1px solid #d1d5db',
          fontSize: '0.95rem',
          outline: 'none',
          transition: 'border-color 0.15s ease',
        }}
        {...props}
      />
      {error && <span style={{ fontSize: '0.8rem', color: '#ef4444' }}>{error}</span>}
    </div>
  );
};
