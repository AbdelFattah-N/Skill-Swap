import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, ArrowLeftRight, GraduationCap, Flame, ArrowRight, RefreshCw } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Button, CardSkeleton } from '../../components/common';
import './AdminDashboard.css';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosInstance.get('/admin/stats');
      if (res.data?.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load platform statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <AdminLayout
      title="System Overview"
      subtitle="Live metrics on platform usage, exchange requests, and skill popularity"
    >
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : error ? (
        <div style={{ backgroundColor: 'var(--color-danger-50)', border: '1px solid var(--color-danger-200)', color: 'var(--color-danger-700)', padding: '1.5rem', borderRadius: 'var(--radius-xl)', textAlign: 'center' }}>
          <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.875rem', fontWeight: 500 }}>{error}</p>
          <Button variant="secondary" size="sm" onClick={fetchStats} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
            <RefreshCw style={{ width: '1rem', height: '1rem' }} />
            Retry
          </Button>
        </div>
      ) : stats ? (
        <div className="admin-dashboard">
          {/* Top Metric Cards */}
          <div className="admin-dashboard__metrics-grid">
            {/* Card 1: Users */}
            <div className="admin-dashboard__metric-card">
              <div className="admin-dashboard__metric-header">
                <span className="admin-dashboard__metric-tag">
                  Registered Users
                </span>
                <div className="admin-dashboard__metric-icon admin-dashboard__metric-icon--blue">
                  <Users style={{ width: '1.25rem', height: '1.25rem' }} />
                </div>
              </div>
              <div className="admin-dashboard__metric-value">
                {stats.totalUsers}
              </div>
              <div className="admin-dashboard__metric-sub admin-dashboard__metric-sub--success">
                ● {stats.activeUsers} active accounts ({stats.totalUsers > 0 ? Math.round((stats.activeUsers / stats.totalUsers) * 100) : 0}%)
              </div>
            </div>

            {/* Card 2: Exchanges */}
            <div className="admin-dashboard__metric-card">
              <div className="admin-dashboard__metric-header">
                <span className="admin-dashboard__metric-tag">
                  Exchange Requests
                </span>
                <div className="admin-dashboard__metric-icon admin-dashboard__metric-icon--amber">
                  <ArrowLeftRight style={{ width: '1.25rem', height: '1.25rem' }} />
                </div>
              </div>
              <div className="admin-dashboard__metric-value">
                {stats.totalExchangeRequests}
              </div>
              <div className="admin-dashboard__metric-sub admin-dashboard__metric-sub--warning">
                ⏳ {stats.pendingRequests} awaiting response
              </div>
            </div>

            {/* Card 3: Sessions */}
            <div className="admin-dashboard__metric-card">
              <div className="admin-dashboard__metric-header">
                <span className="admin-dashboard__metric-tag">
                  Completed Sessions
                </span>
                <div className="admin-dashboard__metric-icon admin-dashboard__metric-icon--emerald">
                  <GraduationCap style={{ width: '1.25rem', height: '1.25rem' }} />
                </div>
              </div>
              <div className="admin-dashboard__metric-value">
                {stats.completedSessions}
              </div>
              <div className="admin-dashboard__metric-sub admin-dashboard__metric-sub--primary">
                ✓ Successful skill swaps
              </div>
            </div>
          </div>

          {/* Popular Skills Leaderboard */}
          <div className="admin-dashboard__leaderboard">
            <div className="admin-dashboard__leaderboard-header">
              <div>
                <h2 className="admin-dashboard__leaderboard-title">
                  <Flame style={{ width: '1.25rem', height: '1.25rem', color: 'var(--color-warning-500)' }} />
                  Most Popular Skills (Offered by Community)
                </h2>
                <p className="admin-dashboard__leaderboard-desc">
                  Ranked by how many teachers have listed these skills in their profiles
                </p>
              </div>

              <Link to="/admin/skills" style={{ textDecoration: 'none' }}>
                <Button variant="secondary" size="sm" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                  Manage All Skills
                  <ArrowRight style={{ width: '0.875rem', height: '0.875rem' }} />
                </Button>
              </Link>
            </div>

            {stats.popularSkills && stats.popularSkills.length > 0 ? (
              <div className="admin-dashboard__leaderboard-list">
                {stats.popularSkills.map((item, index) => {
                  const maxCount = stats.popularSkills[0]?.count || 1;
                  const percentage = Math.round((item.count / maxCount) * 100);

                  return (
                    <div key={item.skill?._id || index} className="admin-dashboard__leaderboard-item">
                      <div className="admin-dashboard__leaderboard-row">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span
                            className={`admin-dashboard__rank-badge ${
                              index === 0
                                ? 'admin-dashboard__rank-badge--1'
                                : 'admin-dashboard__rank-badge--other'
                            }`}
                          >
                            #{index + 1}
                          </span>
                          <span style={{ fontWeight: 600, color: 'var(--color-gray-800)' }}>
                            {item.skill?.name || 'Skill'}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', backgroundColor: 'var(--color-gray-50)', padding: '0.125rem 0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-gray-200)' }}>
                            {item.skill?.category || 'General'}
                          </span>
                        </div>
                        <span style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: '0.875rem' }}>
                          {item.count} {item.count === 1 ? 'instructor' : 'instructors'}
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div style={{ height: '0.5rem', backgroundColor: 'var(--color-gray-100)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            borderRadius: 'var(--radius-full)',
                            transition: 'all 500ms ease',
                            backgroundColor: index === 0 ? 'var(--color-warning-500)' : 'var(--color-primary)',
                            width: `${percentage}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '1.5rem 0', color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>
                No skill offers recorded yet. Once users complete profiles, popularity rankings will appear here.
              </div>
            )}
          </div>

          {/* Management Shortcuts */}
          <div className="admin-dashboard__shortcuts-grid">
            <div className="admin-dashboard__shortcut-card">
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-gray-900)', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 0.375rem 0' }}>
                  <Users style={{ width: '1.25rem', height: '1.25rem', color: 'var(--color-primary)' }} />
                  User Directory
                </h3>
                <p style={{ margin: '0 0 1rem 0', fontSize: '0.75rem', color: 'var(--color-gray-500)', lineHeight: 1.5 }}>
                  Inspect platform members, search by name or email, toggle active status, and manage administrative privileges.
                </p>
              </div>
              <Link to="/admin/users" style={{ textDecoration: 'none' }}>
                <Button variant="primary" fullWidth>
                  Manage Users & Roles
                </Button>
              </Link>
            </div>

            <div className="admin-dashboard__shortcut-card">
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-gray-900)', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 0.375rem 0' }}>
                  <GraduationCap style={{ width: '1.25rem', height: '1.25rem', color: 'var(--color-success)' }} />
                  Skill Taxonomy
                </h3>
                <p style={{ margin: '0 0 1rem 0', fontSize: '0.75rem', color: 'var(--color-gray-500)', lineHeight: 1.5 }}>
                  Curate the skill library available to users. Create new learning subjects, edit descriptions, or remove unused tags.
                </p>
              </div>
              <Link to="/admin/skills" style={{ textDecoration: 'none' }}>
                <Button variant="primary" fullWidth>
                  Manage Skills Library
                </Button>
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </AdminLayout>
  );
};
