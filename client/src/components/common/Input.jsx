import React from 'react';
import './Input.css';

export const Input = ({
  label,
  id,
  type = 'text',
  error,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  className = '',
  wrapperClassName = '',
  leftIcon,
  rightIcon,
  ...props
}) => {
  const renderIcon = (icon) => {
    if (!icon) return null;
    if (React.isValidElement(icon)) return icon;
    if (typeof icon === 'function') {
      const IconComponent = icon;
      return <IconComponent style={{ width: '1rem', height: '1rem' }} aria-hidden="true" />;
    }
    return icon;
  };

  const fieldClasses = [
    'input-field',
    leftIcon ? 'input-field--has-left-icon' : '',
    rightIcon ? 'input-field--has-right-icon' : '',
    error ? 'input-field--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`input-wrapper ${wrapperClassName}`.trim()}>
      {label && (
        <label htmlFor={id} className="input-label">
          {label} {required && <span className="input-label__required">*</span>}
        </label>
      )}
      <div className="input-container">
        {leftIcon && (
          <div className="input-icon input-icon--left">
            {renderIcon(leftIcon)}
          </div>
        )}
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={fieldClasses}
          {...props}
        />
        {rightIcon && (
          <div className="input-icon input-icon--right">
            {renderIcon(rightIcon)}
          </div>
        )}
      </div>
      {error && <p className="input-error">{error}</p>}
    </div>
  );
};
