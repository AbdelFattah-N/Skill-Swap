import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeftRight } from 'lucide-react';
import { Button } from '../common';
import './PublicHeader.css';

export const PublicHeader = () => {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';
  const isRegisterPage = location.pathname === '/register';

  return (
    <header className="public-header">
      <div className="public-header__container">
        <Link to="/" className="public-header__brand">
          <div className="public-header__brand-icon">
            <ArrowLeftRight style={{ width: '1rem', height: '1rem' }} />
          </div>
          <span className="public-header__brand-text">
            Skill<span className="public-header__brand-highlight">Swap</span>
          </span>
        </Link>

        {/* Public Header Action Links */}
        <div className="public-header__actions">
          {!isLoginPage && (
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <Button variant="secondary" size="sm" style={{ fontWeight: 600 }}>
                Sign In
              </Button>
            </Link>
          )}

          {!isRegisterPage && (
            <Link to="/register" style={{ textDecoration: 'none' }}>
              <Button variant="primary" size="sm" style={{ fontWeight: 600 }}>
                Get Started
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
