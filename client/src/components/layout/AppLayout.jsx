import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { NotificationBell } from './NotificationBell';
import './AppLayout.css';

export const AppLayout = () => {
  return (
    <div className="app-layout">
      {/* Fixed sidebar (desktop/tablet) + fixed top bar & bottom tabs (mobile) */}
      <Sidebar />

      {/* Offset content by sidebar width; the page itself scrolls */}
      <main className="app-layout__main">
        <div className="app-layout__container">
          <div className="app-layout__utility-bar">
            <NotificationBell />
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  );
};
