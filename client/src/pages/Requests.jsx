import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Inbox, Send, Search } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { RequestCard } from '../components/request/RequestCard';
import { Toast, Button, CardSkeleton, EmptyState } from '../components/common';
import './Requests.css';

export const Requests = () => {
  const [activeTab, setActiveTab] = useState('received'); // 'received' or 'sent'
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === 'received' ? '/requests/received' : '/requests/sent';
      const res = await axiosInstance.get(endpoint);
      if (res.data?.success) {
        setRequests(res.data.data.requests);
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
  }, [activeTab]);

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
        <div className="requests-page__tabs">
          <button
            type="button"
            onClick={() => setActiveTab('received')}
            className={`requests-page__tab-btn ${
              activeTab === 'received' ? 'requests-page__tab-btn--active' : ''
            }`}
          >
            <Inbox style={{ width: '1rem', height: '1rem' }} />
            Received Invitations
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sent')}
            className={`requests-page__tab-btn ${
              activeTab === 'sent' ? 'requests-page__tab-btn--active' : ''
            }`}
          >
            <Send style={{ width: '1rem', height: '1rem' }} />
            Sent Requests
          </button>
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
