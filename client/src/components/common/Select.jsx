import React from 'react';
import './Select.css';

export const Select = ({
  label,
  id,
  error,
  value,
  onChange,
  required = false,
  disabled = false,
  children,
  className = '',
  wrapperClassName = '',
  ...props
}) => {
  const selectClasses = [
    'select-field',
    error ? 'select-field--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`select-wrapper ${wrapperClassName}`.trim()}>
      {label && (
        <label htmlFor={id} className="select-label">
          {label} {required && <span className="select-label__required">*</span>}
        </label>
      )}
      <select
        id={id}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={selectClasses}
        {...props}
      >
        {children}
      </select>
      {error && <p className="select-error">{error}</p>}
    </div>
  );
};
