import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from './Button';
import { Inbox } from 'lucide-react';
import './EmptyState.css';

export const EmptyState = ({
  icon: Icon = Inbox,
  title = 'No items found',
  description = 'There is currently no data to display here.',
  action,
  children,
  className = '',
}) => {
  return (
    <div className={`empty-state ${className}`.trim()}>
      <div className="empty-state__icon-wrap">
        <Icon style={{ width: '1.75rem', height: '1.75rem' }} aria-hidden="true" />
      </div>
      <h3 className="empty-state__title">
        {title}
      </h3>
      <p className="empty-state__description">
        {description}
      </p>

      {action && (
        <div className="empty-state__action">
          {action.to ? (
            <Link to={action.to} style={{ textDecoration: 'none' }}>
              <Button variant={action.variant || 'primary'} onClick={action.onClick}>
                {action.label}
              </Button>
            </Link>
          ) : (
            <Button variant={action.variant || 'primary'} onClick={action.onClick}>
              {action.label}
            </Button>
          )}
        </div>
      )}

      {children}
    </div>
  );
};
