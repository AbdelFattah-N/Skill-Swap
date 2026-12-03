import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ArrowLeft } from 'lucide-react';
import { Button } from '../../components/common';
import './NotFound.css';

export const NotFound = () => {
  return (
    <div className="not-found">
      <div className="not-found__icon-wrap">
        <HelpCircle style={{ width: '2.25rem', height: '2.25rem' }} />
      </div>
      <h1 className="not-found__code">404</h1>
      <h2 className="not-found__title">
        Page Not Found
      </h2>
      <p className="not-found__description">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" style={{ textDecoration: 'none' }}>
        <Button variant="primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ArrowLeft style={{ width: '1rem', height: '1rem' }} />
          Return Home
        </Button>
      </Link>
    </div>
  );
};
