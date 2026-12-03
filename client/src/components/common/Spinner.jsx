import React from 'react';
import { Loader2 } from 'lucide-react';
import './Spinner.css';

export const Spinner = ({ size = 24, className = '' }) => {
  return (
    <Loader2
      style={{ width: size, height: size }}
      className={`spinner ${className}`.trim()}
      aria-hidden="true"
    />
  );
};
