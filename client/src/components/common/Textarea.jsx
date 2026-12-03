import React from 'react';
import './Textarea.css';

export const Textarea = ({
  label,
  id,
  error,
  value,
  onChange,
  placeholder,
  rows = 3,
  required = false,
  disabled = false,
  className = '',
  wrapperClassName = '',
  ...props
}) => {
  const textareaClasses = [
    'textarea-field',
    error ? 'textarea-field--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`textarea-wrapper ${wrapperClassName}`.trim()}>
      {label && (
        <label htmlFor={id} className="textarea-label">
          {label} {required && <span className="textarea-label__required">*</span>}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className={textareaClasses}
        {...props}
      />
      {error && <p className="textarea-error">{error}</p>}
    </div>
  );
};
