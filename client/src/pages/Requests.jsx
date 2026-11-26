import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import { RequestCard } from '../components/request/RequestCard';
import { Spinner, Toast, Button } from '../components/common';
import { Link } from 'react-router-dom';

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
    <div style={{ maxWidth: '860px', margin: '30px auto', padding: '0 20px' }}>
      {/* Title & Tabs */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 6px 0', color: '#111827' }}>
              Exchange Requests
            </h1>
            <p style={{ margin: 0, color: '#6b7280', fontSize: '0.95rem' }}>
              Manage your incoming swap invitations and outgoing requests.
            </p>
          </div>
          <Link to="/matches" style={{ textDecoration: 'none' }}>
            <Button variant="outline">Browse Matches</Button>
          </Link>
        </div>

        {/* Tab Buttons */}
        <div style={{ display: 'flex', borderBottom: '2px solid #e5e7eb' }}>
          <button
            onClick={() => setActiveTab('received')}
            style={{
              padding: '10px 24px',
              border: 'none',
              backgroundColor: 'transparent',
              fontSize: '1rem',
              fontWeight: 600,
              cursor: 'pointer',
              color: activeTab === 'received' ? '#2563eb' : '#6b7280',
              borderBottom: activeTab === 'received' ? '3px solid #2563eb' : 'none',
              marginBottom: '-2px',
            }}
          >
            Received Invitations
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            style={{
              padding: '10px 24px',
              border: 'none',
              backgroundColor: 'transparent',
              fontSize: '1rem',
              fontWeight: 600,
              cursor: 'pointer',
              color: activeTab === 'sent' ? '#2563eb' : '#6b7280',
              borderBottom: activeTab === 'sent' ? '3px solid #2563eb' : 'none',
              marginBottom: '-2px',
            }}
          >
            Sent Requests
          </button>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
          <Spinner size={36} />
        </div>
      ) : requests.length === 0 ? (
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            padding: '48px 24px',
            textAlign: 'center',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📬</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#1f2937', margin: '0 0 6px 0' }}>
            {activeTab === 'received'
              ? 'No incoming exchange invitations'
              : 'You have not sent any exchange requests'}
          </h3>
          <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '20px' }}>
            {activeTab === 'received'
              ? 'When other members find your skills matching their interests, their requests will appear here.'
              : 'Check out compatible matches and send your first swap request!'}
          </p>
          <Link to="/matches" style={{ textDecoration: 'none' }}>
            <Button variant="primary">Find Matches</Button>
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
