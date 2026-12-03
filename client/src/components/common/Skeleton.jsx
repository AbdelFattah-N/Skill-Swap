import React from 'react';
import './Skeleton.css';

export const Skeleton = ({ className = '', width, height, rounded = 'rounded-md', style = {} }) => {
  const inlineStyles = {
    ...(width ? { width } : {}),
    ...(height ? { height } : {}),
    ...style,
  };

  const roundedModifier = rounded.startsWith('rounded-')
    ? `skeleton--${rounded}`
    : rounded === 'rounded'
    ? 'skeleton--rounded-sm'
    : '';

  return (
    <div
      style={inlineStyles}
      className={`skeleton ${roundedModifier} ${className}`.trim()}
      aria-hidden="true"
    />
  );
};

export const TextSkeleton = ({ lines = 3, className = '' }) => {
  return (
    <div className={`text-skeleton ${className}`.trim()}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          height="14px"
          width={i === lines - 1 ? '60%' : '100%'}
          rounded="rounded-sm"
        />
      ))}
    </div>
  );
};

export const CardSkeleton = ({ className = '' }) => {
  return (
    <div
      className={`card-skeleton ${className}`.trim()}
      aria-hidden="true"
    >
      <div className="card-skeleton__header">
        <Skeleton width="48px" height="48px" rounded="rounded-full" />
        <div className="card-skeleton__header-text">
          <Skeleton height="16px" width="45%" rounded="rounded-sm" />
          <Skeleton height="12px" width="30%" rounded="rounded-sm" />
        </div>
      </div>
      <Skeleton height="8px" width="100%" rounded="rounded-full" />
      <Skeleton height="48px" width="100%" rounded="rounded-lg" />
      <div className="card-skeleton__footer">
        <Skeleton height="36px" width="50%" rounded="rounded-lg" />
        <Skeleton height="36px" width="50%" rounded="rounded-lg" />
      </div>
    </div>
  );
};

export const TableRowSkeleton = ({ columns = 5, cols }) => {
  const count = cols || columns || 5;
  return (
    <tr className="table-row-skeleton">
      {Array.from({ length: count }).map((_, i) => (
        <td key={i} className="table-row-skeleton__cell">
          <Skeleton height="16px" width={i === 0 ? '70%' : '50%'} rounded="rounded-sm" />
        </td>
      ))}
    </tr>
  );
};
