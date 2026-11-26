import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Spinner, Button } from '../../components/common';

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
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
          <Spinner size={36} />
        </div>
      ) : error ? (
        <div
          style={{
            backgroundColor: '#fef2f2',
            color: '#b91c1c',
            padding: '16px',
            borderRadius: '8px',
            textAlign: 'center',
          }}
        >
          {error}
        </div>
      ) : stats ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {/* Top Metric Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '20px',
            }}
          >
            {/* Card 1: Users */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>
                  Registered Users
                </span>
                <span style={{ fontSize: '1.5rem' }}>👥</span>
              </div>
              <div style={{ fontSize: '2.2rem', fontWeight: 700, color: '#0f172a', margin: '8px 0 4px 0' }}>
                {stats.totalUsers}
              </div>
              <div style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 500 }}>
                ● {stats.activeUsers} active accounts ({stats.totalUsers > 0 ? Math.round((stats.activeUsers / stats.totalUsers) * 100) : 0}%)
              </div>
            </div>

            {/* Card 2: Exchanges */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>
                  Exchange Requests
                </span>
                <span style={{ fontSize: '1.5rem' }}>🤝</span>
              </div>
              <div style={{ fontSize: '2.2rem', fontWeight: 700, color: '#0f172a', margin: '8px 0 4px 0' }}>
                {stats.totalExchangeRequests}
              </div>
              <div style={{ fontSize: '0.85rem', color: '#d97706', fontWeight: 500 }}>
                ⏳ {stats.pendingRequests} awaiting response
              </div>
            </div>

            {/* Card 3: Sessions */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>
                  Completed Sessions
                </span>
                <span style={{ fontSize: '1.5rem' }}>🎓</span>
              </div>
              <div style={{ fontSize: '2.2rem', fontWeight: 700, color: '#0f172a', margin: '8px 0 4px 0' }}>
                {stats.completedSessions}
              </div>
              <div style={{ fontSize: '0.85rem', color: '#2563eb', fontWeight: 500 }}>
                ✓ Successful skill swaps
              </div>
            </div>
          </div>

          {/* Popular Skills Leaderboard */}
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              padding: '28px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  🔥 Most Popular Skills (Offered by Community)
                </h2>
                <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
                  Ranked by how many teachers have listed these skills in their profiles
                </p>
              </div>

              <Link to="/admin/skills" style={{ textDecoration: 'none' }}>
                <Button variant="secondary" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                  Manage All Skills →
                </Button>
              </Link>
            </div>

            {stats.popularSkills && stats.popularSkills.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {stats.popularSkills.map((item, index) => {
                  const maxCount = stats.popularSkills[0]?.count || 1;
                  const percentage = Math.round((item.count / maxCount) * 100);

                  return (
                    <div key={item.skill?._id || index} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            style={{
                              backgroundColor: index === 0 ? '#fef3c7' : '#f1f5f9',
                              color: index === 0 ? '#b45309' : '#475569',
                              fontWeight: 700,
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.75rem',
                            }}
                          >
                            #{index + 1}
                          </span>
                          <span style={{ fontWeight: 600, color: '#1e293b' }}>
                            {item.skill?.name || 'Skill'}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: '#64748b', backgroundColor: '#f8fafc', padding: '2px 8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                            {item.skill?.category || 'General'}
                          </span>
                        </div>
                        <span style={{ fontWeight: 700, color: '#2563eb' }}>
                          {item.count} {item.count === 1 ? 'instructor' : 'instructors'}
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div
                        style={{
                          height: '8px',
                          backgroundColor: '#f1f5f9',
                          borderRadius: '4px',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${percentage}%`,
                            backgroundColor: index === 0 ? '#f59e0b' : '#3b82f6',
                            borderRadius: '4px',
                            transition: 'width 0.4s ease',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                No skill offers recorded yet. Once users complete profiles, popularity rankings will appear here.
              </div>
            )}
          </div>

          {/* Management Shortcuts */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px',
            }}
          >
            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a', margin: '0 0 6px 0' }}>
                  👥 User Directory
                </h3>
                <p style={{ margin: '0 0 16px 0', fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5 }}>
                  Inspect platform members, search by name or email, toggle active status, and manage administrative privileges.
                </p>
              </div>
              <Link to="/admin/users" style={{ textDecoration: 'none' }}>
                <Button variant="primary" style={{ width: '100%' }}>
                  Manage Users & Roles
                </Button>
              </Link>
            </div>

            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a', margin: '0 0 6px 0' }}>
                  🎓 Skill Taxonomy
                </h3>
                <p style={{ margin: '0 0 16px 0', fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5 }}>
                  Curate the skill library available to users. Create new learning subjects, edit descriptions, or remove unused tags.
                </p>
              </div>
              <Link to="/admin/skills" style={{ textDecoration: 'none' }}>
                <Button variant="primary" style={{ width: '100%' }}>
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
