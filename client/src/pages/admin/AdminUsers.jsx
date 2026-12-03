import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, Users, Shield, Star } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { useAuth } from '../../hooks/useAuth';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Button, Input, Select, Toast, ConfirmDialog, TableRowSkeleton, Pagination } from '../../components/common';
import { usePagination } from '../../hooks';
import './AdminUsers.css';

export const AdminUsers = () => {
  const { isAdmin } = useAuth();
  const { page, limit, setPage, resetPage } = usePagination(1, 15);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(''); // '' (all), 'true' (active), 'false' (inactive)
  const [roleFilter, setRoleFilter] = useState(''); // '' (all), 'user', 'moderator', 'admin'
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState(null);

  // ConfirmDialog state
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    variant: 'danger',
    onConfirm: () => {},
  });

  const fetchUsers = async (targetPage = page) => {
    setLoading(true);
    try {
      let query = `?page=${targetPage}&limit=${limit}`;
      if (search.trim()) {
        query += `&search=${encodeURIComponent(search.trim())}`;
      }
      if (statusFilter !== '') {
        query += `&isActive=${statusFilter}`;
      }
      if (roleFilter !== '') {
        query += `&role=${roleFilter}`;
      }

      const res = await axiosInstance.get(`/admin/users${query}`);
      if (res.data?.success) {
        setUsers(res.data.data.users);
        setPagination(res.data.pagination || res.data.data.pagination);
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
    fetchUsers(page);
  }, [page, statusFilter, roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (page !== 1) {
      resetPage();
    } else {
      fetchUsers(1);
    }
  };

  const executeToggleStatus = async (user) => {
    const action = user.isActive ? 'deactivate' : 'activate';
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

  const handleToggleStatus = (user) => {
    const isDeactivating = user.isActive;
    setConfirmState({
      isOpen: true,
      title: isDeactivating ? 'Deactivate User Account' : 'Reactivate User Account',
      message: isDeactivating
        ? `Are you sure you want to deactivate ${user.name}'s account? They will immediately be barred from logging in.`
        : `Reactivate ${user.name}'s account and restore their platform access?`,
      confirmText: isDeactivating ? 'Deactivate Account' : 'Activate Account',
      variant: isDeactivating ? 'danger' : 'primary',
      onConfirm: () => executeToggleStatus(user),
    });
  };

  const executeRoleChange = async (user, newRole) => {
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

  const handleRoleChange = (user, newRole) => {
    if (!newRole || newRole === user.role) return;
    const isPromoting = newRole !== 'user';
    setConfirmState({
      isOpen: true,
      title: `Change Role to ${newRole.charAt(0).toUpperCase() + newRole.slice(1)}`,
      message: `Are you sure you want to change ${user.name}'s role from '${user.role}' to '${newRole}'?`,
      confirmText: `Set as ${newRole}`,
      variant: isPromoting ? 'primary' : 'danger',
      onConfirm: () => executeRoleChange(user, newRole),
    });
  };

  return (
    <AdminLayout
      title="User Management"
      subtitle="Search, inspect, update status, and configure permissions for platform members"
    >
      <div className="admin-users">
        {/* Search & Filter Header */}
        <div className="admin-users__filter-bar">
          <form onSubmit={handleSearchSubmit} className="admin-users__search-form">
            <div style={{ flex: 1 }}>
              <Input
                id="user-search"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search style={{ width: '1rem', height: '1rem' }} />}
              />
            </div>
            <Button type="submit" variant="primary" style={{ height: '2.5rem', flexShrink: 0 }}>
              Search
            </Button>
            {search && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setSearch('');
                  setTimeout(() => fetchUsers(1), 0);
                }}
                style={{ height: '2.5rem', flexShrink: 0 }}
                title="Clear search"
              >
                <X style={{ width: '1rem', height: '1rem', marginRight: '0.25rem' }} />
                Clear
              </Button>
            )}
          </form>

          <div className="admin-users__status-filter-wrap">
            <span className="admin-users__status-label">
              Role:
            </span>
            <div className="admin-users__status-select">
              <Select
                id="role-filter"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  resetPage();
                }}
              >
                <option value="">All Roles</option>
                <option value="user">User</option>
                <option value="moderator">Moderator</option>
                <option value="admin">Admin</option>
              </Select>
            </div>

            <span className="admin-users__status-label">
              Status:
            </span>
            <div className="admin-users__status-select">
              <Select
                id="status-filter"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  resetPage();
                }}
              >
                <option value="">All Accounts</option>
                <option value="true">Active Only</option>
                <option value="false">Deactivated Only</option>
              </Select>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="admin-users__table-card">
          {loading ? (
            <div style={{ padding: '1.5rem' }}>
              <table className="admin-users__table">
                <tbody>
                  <TableRowSkeleton cols={6} />
                  <TableRowSkeleton cols={6} />
                  <TableRowSkeleton cols={6} />
                  <TableRowSkeleton cols={6} />
                  <TableRowSkeleton cols={6} />
                </tbody>
              </table>
            </div>
          ) : users.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-gray-500)' }}>
              <Users style={{ width: '3rem', height: '3rem', color: 'var(--color-gray-300)', margin: '0 auto 0.75rem auto' }} />
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-gray-900)', margin: '0 0 0.25rem 0' }}>
                No users found
              </h3>
              <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>
                Try adjusting your search query or status filter.
              </p>
            </div>
          ) : (
            <div className="admin-users__table-scroll">
              <table className="admin-users__table">
                <thead className="admin-users__thead">
                  <tr>
                    <th className="admin-users__th admin-users__th-edge">User</th>
                    <th className="admin-users__th">Role</th>
                    <th className="admin-users__th">Status</th>
                    <th className="admin-users__th">Skills</th>
                    <th className="admin-users__th">Rating</th>
                    <th className="admin-users__th admin-users__th-edge" style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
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
                        className={`admin-users__tr ${!u.isActive ? 'admin-users__tr--deactivated' : ''}`}
                      >
                        <td className="admin-users__td admin-users__td-edge">
                          <div className="admin-users__user-cell">
                            <div
                              className={`admin-users__avatar ${
                                u.role === 'admin' ? 'admin-users__avatar--admin' : ''
                              }`}
                            >
                              {u.name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <div>
                              <Link
                                to={`/profile/${u._id}`}
                                className="admin-users__user-name"
                              >
                                {u.name}
                              </Link>
                              <div className="admin-users__user-sub">
                                {u.email} • Joined {joinedDate}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="admin-users__td">
                          <span
                            className={`admin-users__role-badge ${
                              u.role === 'admin'
                                ? 'admin-users__role-badge--admin'
                                : 'admin-users__role-badge--user'
                            }`}
                          >
                            {u.role === 'admin' && <Shield style={{ width: '0.75rem', height: '0.75rem' }} />}
                            {u.role}
                          </span>
                        </td>

                        <td className="admin-users__td">
                          <span
                            className={`admin-users__status ${
                              u.isActive ? 'admin-users__status--active' : 'admin-users__status--deactivated'
                            }`}
                          >
                            ● {u.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>

                        <td className="admin-users__td" style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>
                          <div>Teaches: <strong style={{ color: 'var(--color-gray-900)' }}>{u.skillsOffered?.length || 0}</strong></div>
                          <div>Learns: <strong style={{ color: 'var(--color-gray-900)' }}>{u.skillsWanted?.length || 0}</strong></div>
                        </td>

                        <td className="admin-users__td">
                          <div style={{ fontWeight: 700, color: 'var(--color-warning-500)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem' }}>
                            <Star style={{ width: '0.875rem', height: '0.875rem', fill: 'var(--color-warning-500)' }} />
                            {typeof u.avgRating === 'number' ? u.avgRating.toFixed(1) : (Number(u.avgRating) || 0).toFixed(1)}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)' }}>
                            {u.totalReviews || 0} reviews
                          </div>
                        </td>

                        <td className="admin-users__td admin-users__td-edge admin-users__actions-cell">
                          <div className="admin-users__actions-wrap">
                            {isAdmin && (
                              <Select
                                id={`role-select-${u._id}`}
                                value={u.role}
                                disabled={isBusy}
                                onChange={(e) => handleRoleChange(u, e.target.value)}
                                aria-label={`Role for ${u.name}`}
                                style={{ fontSize: '0.75rem', height: '2rem', padding: '0 1.75rem 0 0.5rem', minWidth: '7rem' }}
                              >
                                <option value="user">user</option>
                                <option value="moderator">moderator</option>
                                <option value="admin">admin</option>
                              </Select>
                            )}

                            {(isAdmin || u.role === 'user') && (
                              <Button
                                variant={u.isActive ? 'danger' : 'primary'}
                                size="sm"
                                disabled={isBusy}
                                onClick={() => handleToggleStatus(u)}
                                style={{
                                  fontSize: '0.75rem',
                                  padding: '0.375rem 0.625rem',
                                  ...(!u.isActive ? { backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' } : {}),
                                }}
                              >
                                {u.isActive ? 'Deactivate' : 'Activate'}
                              </Button>
                            )}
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
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
            disabled={loading}
            itemLabel="registered users"
          />
        </div>

        {/* Confirmation Dialog */}
        <ConfirmDialog
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
          onConfirm={confirmState.onConfirm}
          title={confirmState.title}
          message={confirmState.message}
          confirmText={confirmState.confirmText}
          variant={confirmState.variant}
        />

        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    </AdminLayout>
  );
};
