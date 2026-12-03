import React from 'react';
import './AdminLayout.css';

export const AdminLayout = ({ children, title, subtitle }) => {
  return (
    <div className="admin-layout">
      {/* Admin Header Title */}
      {(title || subtitle) && (
        <div className="admin-layout__header">
          {title && (
            <h1 className="admin-layout__title">
              {title}
            </h1>
          )}
          {subtitle && (
            <p className="admin-layout__subtitle">
              {subtitle}
            </p>
          )}
        </div>
      )}

      {/* Main Content Area */}
      <div className="admin-layout__content">{children}</div>
    </div>
  );
};
