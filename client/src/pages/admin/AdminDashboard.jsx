import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Users,
  ArrowLeftRight,
  GraduationCap,
  Flame,
  ArrowRight,
  RefreshCw,
  TrendingUp,
  PieChart as PieChartIcon,
  BarChart3,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import axiosInstance from '../../api/axiosInstance';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Button, CardSkeleton, Skeleton, EmptyState } from '../../components/common';
import './AdminDashboard.css';

const STATUS_COLORS = {
  pending: '#f59e0b',
  confirmed: '#2563eb',
  completed: '#10b981',
  cancelled: '#ef4444',
};

export const AdminDashboard = () => {
  const [daysFilter, setDaysFilter] = useState(30);

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    error: statsFetchError,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const res = await axiosInstance.get('/admin/stats');
      return res.data?.data || null;
    },
  });

  const { data: usersSeries = [], isLoading: usersLoading } = useQuery({
    queryKey: ['admin-stats-users-over-time', daysFilter],
    queryFn: async () => {
      const res = await axiosInstance.get('/admin/stats/users-over-time', {
        params: { days: daysFilter },
      });
      return res.data?.data || [];
    },
  });

  const { data: sessionsByStatus = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ['admin-stats-sessions-by-status'],
    queryFn: async () => {
      const res = await axiosInstance.get('/admin/stats/sessions-by-status');
      return res.data?.data || [];
    },
  });

  const { data: skillsByCategory = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['admin-stats-skills-by-category'],
    queryFn: async () => {
      const res = await axiosInstance.get('/admin/stats/skills-by-category');
      return res.data?.data || [];
    },
  });

  const popularSkillsChartData = (stats?.popularSkills || []).map((item) => ({
    name: item.skill?.name || 'Skill',
    count: item.count,
  }));

  return (
    <AdminLayout
      title="System Overview"
      subtitle="Live metrics, platform analytics, and skill adoption trends"
    >
      {statsLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : statsError ? (
        <div
          style={{
            backgroundColor: 'var(--color-danger-50)',
            border: '1px solid var(--color-danger-200)',
            color: 'var(--color-danger-700)',
            padding: '1.5rem',
            borderRadius: 'var(--radius-xl)',
            textAlign: 'center',
          }}
        >
          <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.875rem', fontWeight: 500 }}>
            {statsFetchError?.response?.data?.message || 'Failed to load platform statistics'}
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => refetchStats()}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}
          >
            <RefreshCw style={{ width: '1rem', height: '1rem' }} />
            Retry
          </Button>
        </div>
      ) : stats ? (
        <div className="admin-dashboard">
          {/* Top KPI Metric Cards */}
          <div className="admin-dashboard__metrics-grid">
            <div className="admin-dashboard__metric-card">
              <div className="admin-dashboard__metric-header">
                <span className="admin-dashboard__metric-tag">Registered Users</span>
                <div className="admin-dashboard__metric-icon admin-dashboard__metric-icon--blue">
                  <Users style={{ width: '1.25rem', height: '1.25rem' }} />
                </div>
              </div>
              <div className="admin-dashboard__metric-value">{stats.totalUsers}</div>
              <div className="admin-dashboard__metric-sub admin-dashboard__metric-sub--success">
                ● {stats.activeUsers} active accounts (
                {stats.totalUsers > 0 ? Math.round((stats.activeUsers / stats.totalUsers) * 100) : 0}
                %)
              </div>
            </div>

            <div className="admin-dashboard__metric-card">
              <div className="admin-dashboard__metric-header">
                <span className="admin-dashboard__metric-tag">Exchange Requests</span>
                <div className="admin-dashboard__metric-icon admin-dashboard__metric-icon--amber">
                  <ArrowLeftRight style={{ width: '1.25rem', height: '1.25rem' }} />
                </div>
              </div>
              <div className="admin-dashboard__metric-value">{stats.totalExchangeRequests}</div>
              <div className="admin-dashboard__metric-sub admin-dashboard__metric-sub--warning">
                ⏳ {stats.pendingRequests} awaiting response
              </div>
            </div>

            <div className="admin-dashboard__metric-card">
              <div className="admin-dashboard__metric-header">
                <span className="admin-dashboard__metric-tag">Completed Sessions</span>
                <div className="admin-dashboard__metric-icon admin-dashboard__metric-icon--emerald">
                  <GraduationCap style={{ width: '1.25rem', height: '1.25rem' }} />
                </div>
              </div>
              <div className="admin-dashboard__metric-value">{stats.completedSessions}</div>
              <div className="admin-dashboard__metric-sub admin-dashboard__metric-sub--primary">
                ✓ Successful skill swaps
              </div>
            </div>
          </div>

          {/* Analytics Charts Grid (Recharts) */}
          <div className="admin-dashboard__charts-grid">
            {/* Chart 1: New Users Over Time */}
            <div className="admin-dashboard__chart-card">
              <div className="admin-dashboard__chart-header">
                <div>
                  <h2 className="admin-dashboard__chart-title">
                    <TrendingUp style={{ width: '1.125rem', height: '1.125rem', color: 'var(--color-primary)' }} />
                    New Users Over Time
                  </h2>
                  <p className="admin-dashboard__chart-desc">Daily user registrations</p>
                </div>
                <div className="admin-dashboard__range-tabs" role="group" aria-label="Time range">
                  {[7, 30, 90].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDaysFilter(d)}
                      className={`admin-dashboard__range-btn ${
                        daysFilter === d ? 'admin-dashboard__range-btn--active' : ''
                      }`}
                    >
                      {d}d
                    </button>
                  ))}
                </div>
              </div>

              <div className="admin-dashboard__chart-body">
                {usersLoading ? (
                  <Skeleton height="240px" rounded="rounded-lg" />
                ) : usersSeries.length === 0 ? (
                  <EmptyState
                    icon={TrendingUp}
                    title="No registration data"
                    description="User signup trends will appear here."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={usersSeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 11, fill: '#6b7280' }}
                        tickFormatter={(val) => val.slice(5)}
                      />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6b7280' }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="count"
                        name="New Users"
                        stroke="#2563eb"
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Chart 2: Sessions by Status (Doughnut) */}
            <div className="admin-dashboard__chart-card">
              <div className="admin-dashboard__chart-header">
                <div>
                  <h2 className="admin-dashboard__chart-title">
                    <PieChartIcon style={{ width: '1.125rem', height: '1.125rem', color: 'var(--color-success)' }} />
                    Sessions by Status
                  </h2>
                  <p className="admin-dashboard__chart-desc">Distribution across lifecycle states</p>
                </div>
              </div>

              <div className="admin-dashboard__chart-body">
                {sessionsLoading ? (
                  <Skeleton height="240px" rounded="rounded-lg" />
                ) : sessionsByStatus.length === 0 ? (
                  <EmptyState
                    icon={PieChartIcon}
                    title="No sessions yet"
                    description="Session status distribution will appear once sessions are booked."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie
                        data={sessionsByStatus}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={84}
                        paddingAngle={3}
                      >
                        {sessionsByStatus.map((entry) => (
                          <Cell
                            key={entry.status}
                            fill={STATUS_COLORS[entry.status] || '#6b7280'}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Chart 3: Top Popular Skills (BarChart) */}
            <div className="admin-dashboard__chart-card">
              <div className="admin-dashboard__chart-header">
                <div>
                  <h2 className="admin-dashboard__chart-title">
                    <Flame style={{ width: '1.125rem', height: '1.125rem', color: 'var(--color-warning-500)' }} />
                    Top Popular Skills
                  </h2>
                  <p className="admin-dashboard__chart-desc">Most offered skills across member profiles</p>
                </div>
                <Link to="/admin/skills" style={{ textDecoration: 'none' }}>
                  <Button variant="secondary" size="sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    Skills
                    <ArrowRight style={{ width: '0.875rem', height: '0.875rem' }} />
                  </Button>
                </Link>
              </div>

              <div className="admin-dashboard__chart-body">
                {popularSkillsChartData.length === 0 ? (
                  <EmptyState
                    icon={Flame}
                    title="No popular skills yet"
                    description="No members have added offered skills yet."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={popularSkillsChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6b7280' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6b7280' }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Teachers" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Chart 4: Skills per Category (BarChart) */}
            <div className="admin-dashboard__chart-card">
              <div className="admin-dashboard__chart-header">
                <div>
                  <h2 className="admin-dashboard__chart-title">
                    <BarChart3 style={{ width: '1.125rem', height: '1.125rem', color: 'var(--color-primary)' }} />
                    Skills per Category
                  </h2>
                  <p className="admin-dashboard__chart-desc">Catalog distribution by category</p>
                </div>
              </div>

              <div className="admin-dashboard__chart-body">
                {categoriesLoading ? (
                  <Skeleton height="240px" rounded="rounded-lg" />
                ) : skillsByCategory.length === 0 ? (
                  <EmptyState
                    icon={BarChart3}
                    title="No skill categories"
                    description="Add skills to see category distribution."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={skillsByCategory} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#6b7280' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6b7280' }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Skills" fill="#10b981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </AdminLayout>
  );
};
