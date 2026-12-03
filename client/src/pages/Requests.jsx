import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Inbox, Send, Search } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { RequestCard } from '../components/request/RequestCard';
import { Toast, Button, CardSkeleton, EmptyState, Select, Pagination } from '../components/common';
import { usePagination } from '../hooks';
import './Requests.css';

export const Requests = () => {
  const [activeTab, setActiveTab] = useState('received'); // 'received' or 'sent'
  const [statusFilter, setStatusFilter] = useState('');
  const { page, limit, setPage, resetPage } = usePagination(1, 10);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === 'received' ? '/requests/received' : '/requests/sent';
      const params = { page, limit };
      if (statusFilter) params.status = statusFilter;
      const res = await axiosInstance.get(endpoint, { params });
      if (res.data?.success) {
        setRequests(res.data.data.requests);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to load requests',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [activeTab, page, statusFilter]);

  const handleAction = async (requestId, action) => {
    try {
      const res = await axiosInstance.patch(`/requests/${requestId}/${action}`);
      if (res.data?.success) {
        setToast({
          message: res.data.message || `Request ${action}ed successfully`,
          type: 'success',
        });
        fetchRequests(); // Refresh list
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.message || `Failed to ${action} request`,
        type: 'error',
      });
    }
  };

  return (
    <div className="requests-page">
      {/* Title & Tabs */}
      <div className="requests-page__header">
        <div className="requests-page__title-row">
          <div>
            <h1 className="requests-page__title">
              Exchange Requests
            </h1>
            <p className="requests-page__subtitle">
              Manage your incoming swap invitations and outgoing requests.
            </p>
          </div>
          <Link to="/matches" style={{ textDecoration: 'none' }}>
            <Button variant="secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <Search style={{ width: '1rem', height: '1rem' }} />
              Browse Matches
            </Button>
          </Link>
        </div>

        {/* Tab Buttons */}
        <div className="requests-page__tabs" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => {
                setActiveTab('received');
                resetPage();
              }}
              className={`requests-page__tab-btn ${
                activeTab === 'received' ? 'requests-page__tab-btn--active' : ''
              }`}
            >
              <Inbox style={{ width: '1rem', height: '1rem' }} />
              Received Invitations
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('sent');
                resetPage();
              }}
              className={`requests-page__tab-btn ${
                activeTab === 'sent' ? 'requests-page__tab-btn--active' : ''
              }`}
            >
              <Send style={{ width: '1rem', height: '1rem' }} />
              Sent Requests
            </button>
          </div>

          <div style={{ minWidth: '11rem' }}>
            <Select
              id="request-status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                resetPage();
              }}
              aria-label="Filter requests by status"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="declined">Declined</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </Select>
          </div>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="requests-page__list">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : requests.length === 0 ? (
        <EmptyState
          icon={activeTab === 'received' ? Inbox : Send}
          title={
            activeTab === 'received'
              ? 'No incoming exchange invitations'
              : 'You have not sent any exchange requests'
          }
          description={
            activeTab === 'received'
              ? 'When other members find your skills matching their interests, their requests will appear here.'
              : 'Check out compatible matches and send your first swap request!'
          }
          action={{
            label: 'Find Matches',
            to: '/matches',
          }}
        />
      ) : (
        <>
          <div className="requests-page__list">
            {requests.map((req) => (
              <RequestCard
                key={req._id}
                request={req}
                type={activeTab}
                onActionSuccess={handleAction}
              />
            ))}
          </div>

          <div style={{ marginTop: '1.25rem', borderRadius: 'var(--radius-xl)', overflow: 'hidden', border: '1px solid var(--color-gray-200)' }}>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={setPage}
              disabled={loading}
              itemLabel="requests"
            />
          </div>
        </>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};
