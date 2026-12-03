import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowLeftRight,
  CalendarDays,
  MessageSquare,
  User as UserIcon,
  Pencil,
  LayoutDashboard,
  Users,
  Tags,
  FolderKanban,
  MessageSquareWarning,
  LogOut,
  Menu,
  X,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../common';
import axiosInstance from '../../api/axiosInstance';
import './Sidebar.css';

export const Sidebar = () => {
  const { user, isAdmin, isStaff, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const drawerRef = useRef(null);

  // Close drawer on route change
  useEffect(() => {
    setMobileDrawerOpen(false);
  }, [location.pathname]);

  // Handle ESC key to close mobile drawer
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mobileDrawerOpen) {
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileDrawerOpen]);

  // Fetch count badges for member role (pending received requests)
  useEffect(() => {
    if (!isStaff && user) {
      let isMounted = true;
      const fetchBadgeCounts = async () => {
        try {
          const res = await axiosInstance.get('/requests/received');
          if (isMounted && res.data?.success) {
            const reqs = res.data.data.requests || [];
            const pending = reqs.filter((r) => r.status === 'pending').length;
            setPendingRequestsCount(pending);
          }
        } catch {
          // silently ignore badge fetch failures
        }
      };
      fetchBadgeCounts();
      return () => {
        isMounted = false;
      };
    }
  }, [isStaff, user, location.pathname]);

  const handleLogout = () => {
    logout();
    setMobileDrawerOpen(false);
    navigate('/login');
  };

  // 1. Role-based Navigation Configs
  const memberLinks = [
    { name: 'Browse Matches', path: '/matches', icon: Sparkles },
    {
      name: 'Requests',
      path: '/requests',
      icon: ArrowLeftRight,
      badge: pendingRequestsCount > 0 ? pendingRequestsCount : null,
    },
    { name: 'Sessions', path: '/sessions', icon: CalendarDays },
    { name: 'Messages', path: '/chat', icon: MessageSquare },
    { name: 'My Profile', path: `/profile/${user?._id}`, icon: UserIcon },
    { name: 'Edit Profile', path: '/profile/edit', icon: Pencil },
  ];

  const staffLinks = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Skills', path: '/admin/skills', icon: Tags },
    ...(isAdmin ? [{ name: 'Categories', path: '/admin/categories', icon: FolderKanban }] : []),
    { name: 'Reviews', path: '/admin/reviews', icon: MessageSquareWarning },
  ];

  const linksToRender = isStaff ? staffLinks : memberLinks;
  const staffBadgeText = isAdmin ? 'Admin' : 'Moderator';
  const roleLabel = isAdmin ? 'Administrator' : isStaff ? 'Moderator' : 'Member';

  // Render navigation items
  const renderNavLinks = (isCollapsed = false) => (
    <nav aria-label="Main" className="sidebar-nav">
      {linksToRender.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin'}
            title={isCollapsed ? item.name : undefined}
            className={({ isActive }) =>
              `sidebar-nav__link ${
                isActive ? 'sidebar-nav__link--active' : ''
              } ${isCollapsed ? 'sidebar-nav__link--collapsed' : ''}`.trim()
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={20}
                  className="sidebar-nav__icon"
                  aria-hidden="true"
                />

                {/* Full label on desktop / drawer */}
                {!isCollapsed && (
                  <span className="sidebar-nav__label">{item.name}</span>
                )}

                {/* Badge if present */}
                {!isCollapsed && item.badge ? (
                  <span className="sidebar-nav__badge">
                    {item.badge}
                  </span>
                ) : null}

                {/* Tooltip on collapsed tablet mode */}
                {isCollapsed && (
                  <div className="sidebar-nav__tooltip">
                    <div className="sidebar-nav__tooltip-inner">
                      {item.name}
                      {item.badge && ` (${item.badge})`}
                    </div>
                  </div>
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  // Bottom pinned user card
  const renderUserCard = (isCollapsed = false) => (
    <div className="sidebar-user">
      <div
        className={`sidebar-user__row ${
          isCollapsed ? 'sidebar-user__row--collapsed' : ''
        }`}
      >
        <div
          className={`sidebar-user__avatar ${
            isStaff ? 'sidebar-user__avatar--admin' : ''
          }`}
          title={user?.name || 'User'}
        >
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user?.name || 'User'}
              className="sidebar-user__avatar-img"
            />
          ) : (
            user?.name?.charAt(0).toUpperCase() || 'U'
          )}
        </div>

        {!isCollapsed && (
          <div className="sidebar-user__info">
            <p className="sidebar-user__name">
              {user?.name || 'User'}
            </p>
            <p className="sidebar-user__role">
              {roleLabel}
            </p>
          </div>
        )}
      </div>

      <Button
        variant="secondary"
        size="sm"
        onClick={handleLogout}
        className="button--full-width"
        style={{ fontSize: '0.75rem', gap: '0.5rem' }}
        title="Sign Out"
        aria-label="Sign Out"
      >
        <LogOut size={16} style={{ flexShrink: 0 }} />
        {!isCollapsed && <span>Sign Out</span>}
      </Button>
    </div>
  );

  return (
    <>
      {/* 1. MOBILE SLIM TOP BAR (< md) */}
      <header className="sidebar-mobile-topbar">
        <Link to="/" className="sidebar-mobile-topbar__brand">
          <div className="sidebar-mobile-topbar__brand-icon">
            <ArrowLeftRight size={16} />
          </div>
          <span>
            Skill<span style={{ color: 'var(--color-primary)' }}>Swap</span>
          </span>
          {isStaff && (
            <span className="sidebar__admin-pill">
              {staffBadgeText}
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          aria-label="Open menu"
          className="sidebar-mobile-topbar__toggle-btn"
        >
          <Menu size={22} />
        </button>
      </header>

      {/* 2. MOBILE SLIDE-IN DRAWER & BACKDROP (< md) */}
      {mobileDrawerOpen && (
        <div className="sidebar-drawer-overlay">
          {/* Backdrop */}
          <div
            className="sidebar-drawer-backdrop"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Content */}
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation Drawer"
            className="sidebar-drawer"
          >
            {/* Drawer Header */}
            <div className="sidebar-drawer__header">
              <Link
                to="/"
                onClick={() => setMobileDrawerOpen(false)}
                className="sidebar-mobile-topbar__brand"
              >
                <div className="sidebar-mobile-topbar__brand-icon">
                  <ArrowLeftRight size={16} />
                </div>
                <span>
                  Skill<span style={{ color: 'var(--color-primary)' }}>Swap</span>
                </span>
                {isStaff && (
                  <span className="sidebar__admin-pill">
                    {staffBadgeText}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close menu"
                className="sidebar-drawer__close-btn"
              >
                <X size={20} />
              </button>
            </div>

            {/* Navigation links in drawer */}
            <div className="sidebar-drawer__nav">
              {renderNavLinks(false)}
            </div>

            {/* Pinned User card at bottom */}
            {renderUserCard(false)}
          </div>
        </div>
      )}

      {/* 3. TABLET COLLAPSED SIDEBAR (md to lg: w-16) */}
      <aside
        className="sidebar-tablet"
        aria-label="Sidebar Navigation"
      >
        <Link
          to="/"
          title="SkillSwap"
          className="sidebar-tablet__logo"
        >
          <ArrowLeftRight size={20} />
        </Link>

        <div style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {renderNavLinks(true)}
        </div>

        {renderUserCard(true)}
      </aside>

      {/* 4. DESKTOP FULL SIDEBAR (lg+: w-64) */}
      <aside
        className="sidebar-desktop"
        aria-label="Sidebar Navigation"
      >
        {/* Brand Header */}
        <div className="sidebar-desktop__brand">
          <Link
            to="/"
            className="sidebar-desktop__brand-link"
          >
            <div className="sidebar-desktop__brand-icon">
              <ArrowLeftRight size={18} />
            </div>
            <span className="sidebar-desktop__brand-text">
              Skill<span style={{ color: 'var(--color-primary)' }}>Swap</span>
            </span>
          </Link>
          {isStaff && (
            <span className="sidebar__admin-pill" style={{ marginLeft: 'auto' }}>
              <Shield size={10} />
              {staffBadgeText}
            </span>
          )}
        </div>

        {/* Full Nav Links */}
        <div className="sidebar-desktop__nav">
          {renderNavLinks(false)}
        </div>

        {/* Pinned User Card */}
        {renderUserCard(false)}
      </aside>

      {/* 5. MOBILE BOTTOM TAB BAR (< md) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="sidebar-bottom-bar"
      >
        <div
          className={`sidebar-bottom-bar__grid ${
            isStaff ? 'sidebar-bottom-bar__grid--3' : 'sidebar-bottom-bar__grid--5'
          }`}
        >
          {isStaff ? (
            <>
              <NavLink
                to="/admin"
                end
                className={({ isActive }) =>
                  `sidebar-bottom-bar__link ${
                    isActive ? 'sidebar-bottom-bar__link--active' : ''
                  }`
                }
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>

              <NavLink
                to="/admin/users"
                className={({ isActive }) =>
                  `sidebar-bottom-bar__link ${
                    isActive ? 'sidebar-bottom-bar__link--active' : ''
                  }`
                }
              >
                <Users size={18} />
                <span>Users</span>
              </NavLink>

              <NavLink
                to="/admin/skills"
                className={({ isActive }) =>
                  `sidebar-bottom-bar__link ${
                    isActive ? 'sidebar-bottom-bar__link--active' : ''
                  }`
                }
              >
                <Tags size={18} />
                <span>Skills</span>
              </NavLink>
            </>
          ) : (
            <>
              <NavLink
                to="/matches"
                className={({ isActive }) =>
                  `sidebar-bottom-bar__link ${
                    isActive ? 'sidebar-bottom-bar__link--active' : ''
                  }`
                }
              >
                <Sparkles size={18} />
                <span>Matches</span>
              </NavLink>

              <NavLink
                to="/requests"
                className={({ isActive }) =>
                  `sidebar-bottom-bar__link ${
                    isActive ? 'sidebar-bottom-bar__link--active' : ''
                  }`
                }
              >
                <div style={{ position: 'relative' }}>
                  <ArrowLeftRight size={18} />
                  {pendingRequestsCount > 0 && (
                    <span className="sidebar-bottom-bar__badge">
                      {pendingRequestsCount}
                    </span>
                  )}
                </div>
                <span>Requests</span>
              </NavLink>

              <NavLink
                to="/sessions"
                className={({ isActive }) =>
                  `sidebar-bottom-bar__link ${
                    isActive ? 'sidebar-bottom-bar__link--active' : ''
                  }`
                }
              >
                <CalendarDays size={18} />
                <span>Sessions</span>
              </NavLink>

              <NavLink
                to="/chat"
                className={({ isActive }) =>
                  `sidebar-bottom-bar__link ${
                    isActive ? 'sidebar-bottom-bar__link--active' : ''
                  }`
                }
              >
                <MessageSquare size={18} />
                <span>Messages</span>
              </NavLink>

              <NavLink
                to={`/profile/${user?._id}`}
                className={({ isActive }) =>
                  `sidebar-bottom-bar__link ${
                    isActive ? 'sidebar-bottom-bar__link--active' : ''
                  }`
                }
              >
                <UserIcon size={18} />
                <span>Profile</span>
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </>
  );
};
