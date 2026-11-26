import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Spinner, Button, Input, Toast } from '../../components/common';

export const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(''); // '' (all), 'true' (active), 'false' (inactive)
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // userId currently being acted on
  const [toast, setToast] = useState(null);

  const fetchUsers = async (page = 1) => {
    setLoading(true);
    try {
      let query = `?page=${page}&limit=${pagination.limit}`;
      if (search.trim()) {
        query += `&search=${encodeURIComponent(search.trim())}`;
      }
      if (statusFilter !== '') {
        query += `&isActive=${statusFilter}`;
      }

      const res = await axiosInstance.get(`/admin/users${query}`);
      if (res.data?.success) {
        setUsers(res.data.data.users);
        setPagination(res.data.data.pagination);
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to fetch users',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(1);
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers(1);
  };

  const handleToggleStatus = async (user) => {
    const action = user.isActive ? 'deactivate' : 'activate';
    const confirmMessage = user.isActive
      ? `Are you sure you want to deactivate ${user.name}'s account? They will not be able to log in.`
      : `Reactivate ${user.name}'s account?`;

    if (!window.confirm(confirmMessage)) return;

    setActionLoading(user._id);
    try {
      const res = await axiosInstance.patch(`/admin/users/${user._id}/${action}`);
      if (res.data?.success) {
        setToast({
          message: res.data.message || `User ${action}d successfully`,
          type: 'success',
        });
        fetchUsers(pagination.page);
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.message || `Failed to ${action} user`,
        type: 'error',
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleRoleChange = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    const confirmMessage = newRole === 'admin'
      ? `Promote ${user.name} to Administrator? They will have full access to this Admin portal.`
      : `Demote ${user.name} to regular User role?`;

    if (!window.confirm(confirmMessage)) return;

    setActionLoading(user._id);
    try {
      const res = await axiosInstance.patch(`/admin/users/${user._id}/role`, { role: newRole });
      if (res.data?.success) {
        setToast({
          message: res.data.message || `User role updated to ${newRole}`,
          type: 'success',
        });
        fetchUsers(pagination.page);
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to update user role',
        type: 'error',
      });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <AdminLayout
      title="User Management"
      subtitle="Search, inspect, update status, and configure permissions for platform members"
    >
      {/* Search & Filter Header */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '20px 24px',
          border: '1px solid #e2e8f0',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', flex: '1', maxWidth: '480px' }}>
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ marginBottom: 0 }}
          />
          <Button type="submit" variant="primary" style={{ padding: '0 18px', whiteSpace: 'nowrap' }}>
            🔍 Search
          </Button>
          {search && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setSearch('');
                setTimeout(() => fetchUsers(1), 0);
              }}
            >
              Clear
            </Button>
          )}
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Filter Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              fontSize: '0.9rem',
              backgroundColor: '#ffffff',
              color: '#1e293b',
              cursor: 'pointer',
            }}
          >
            <option value="">All Accounts</option>
            <option value="true">Active Only</option>
            <option value="false">Deactivated Only</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
        }}
      >
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
            <Spinner size={36} />
          </div>
        ) : users.length === 0 ? (
          <div style={{ padding: '48px 24px', textAlign: 'center', color: '#64748b' }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>👤</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#334155', margin: '0 0 4px 0' }}>
              No users found
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem' }}>
              Try adjusting your search query or status filter.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>User</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>Role</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>Status</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>Skills</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>Rating</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody style={{ divideY: '1px solid #e2e8f0' }}>
                {users.map((u) => {
                  const isBusy = actionLoading === u._id;
                  const joinedDate = new Date(u.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });

                  return (
                    <tr
                      key={u._id}
                      style={{
                        borderBottom: '1px solid #f1f5f9',
                        backgroundColor: !u.isActive ? '#fffbfa' : '#ffffff',
                      }}
                    >
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div
                            style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '50%',
                              backgroundColor: u.role === 'admin' ? '#ef4444' : '#3b82f6',
                              color: '#ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '1rem',
                            }}
                          >
                            {u.name?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <div>
                            <Link
                              to={`/profile/${u._id}`}
                              style={{ fontWeight: 600, color: '#0f172a', textDecoration: 'none' }}
                            >
                              {u.name}
                            </Link>
                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                              {u.email} • Joined {joinedDate}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: '14px 20px' }}>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            backgroundColor: u.role === 'admin' ? '#fee2e2' : '#e0e7ff',
                            color: u.role === 'admin' ? '#b91c1c' : '#3730a3',
                          }}
                        >
                          {u.role}
                        </span>
                      </td>

                      <td style={{ padding: '14px 20px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            color: u.isActive ? '#16a34a' : '#dc2626',
                          }}
                        >
                          ● {u.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>

                      <td style={{ padding: '14px 20px', color: '#64748b', fontSize: '0.85rem' }}>
                        <div>Teaches: <strong style={{ color: '#0f172a' }}>{u.skillsOffered?.length || 0}</strong></div>
                        <div>Learns: <strong style={{ color: '#0f172a' }}>{u.skillsWanted?.length || 0}</strong></div>
                      </td>

                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ fontWeight: 600, color: '#f59e0b' }}>
                          ★ {u.avgRating?.toFixed(1) || '0.0'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                          {u.totalReviews || 0} reviews
                        </div>
                      </td>

                      <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                          <Button
                            variant="secondary"
                            disabled={isBusy}
                            onClick={() => handleRoleChange(u)}
                            style={{
                              fontSize: '0.8rem',
                              padding: '5px 10px',
                            }}
                          >
                            {u.role === 'admin' ? 'Demote to User' : 'Make Admin'}
                          </Button>

                          <Button
                            variant={u.isActive ? 'danger' : 'primary'}
                            disabled={isBusy}
                            onClick={() => handleToggleStatus(u)}
                            style={{
                              fontSize: '0.8rem',
                              padding: '5px 10px',
                              backgroundColor: !u.isActive ? '#16a34a' : undefined,
                            }}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {pagination.totalPages > 1 && (
          <div
            style={{
              padding: '16px 24px',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#f8fafc',
            }}
          >
            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Showing {users.length} of {pagination.total} registered users
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <Button
                variant="secondary"
                disabled={pagination.page <= 1 || loading}
                onClick={() => fetchUsers(pagination.page - 1)}
                style={{ fontSize: '0.85rem', padding: '6px 12px' }}
              >
                Previous
              </Button>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155', padding: '0 6px' }}>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={pagination.page >= pagination.totalPages || loading}
                onClick={() => fetchUsers(pagination.page + 1)}
                style={{ fontSize: '0.85rem', padding: '6px 12px' }}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </AdminLayout>
  );
};
