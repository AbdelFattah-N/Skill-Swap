import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../common';

export const RequestCard = ({ request, type, onActionSuccess }) => {
  const isReceived = type === 'received';
  const otherUser = isReceived ? request.sender : request.receiver;

  const getStatusBadge = (status) => {
    const badges = {
      pending: { bg: '#fef3c7', text: '#92400e', label: 'Pending Response' },
      accepted: { bg: '#dcfce7', text: '#166534', label: 'Accepted' },
      declined: { bg: '#fee2e2', text: '#991b1b', label: 'Declined' },
      cancelled: { bg: '#f3f4f6', text: '#4b5563', label: 'Cancelled' },
      completed: { bg: '#e0e7ff', text: '#3730a3', label: 'Completed' },
    };
    const b = badges[status] || { bg: '#f3f4f6', text: '#374151', label: status };

    return (
      <span
        style={{
          padding: '4px 10px',
          borderRadius: '9999px',
          fontSize: '0.75rem',
          fontWeight: 700,
          backgroundColor: b.bg,
          color: b.text,
          textTransform: 'uppercase',
        }}
      >
        {b.label}
      </span>
    );
  };

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              backgroundColor: isReceived ? '#10b981' : '#2563eb',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '1.1rem',
            }}
          >
            {otherUser?.name?.charAt(0).toUpperCase() || '?'}
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', fontWeight: 600 }}>
              {isReceived ? 'Received from' : 'Sent to'}
            </div>
            <Link
              to={`/profile/${otherUser?._id}`}
              style={{ fontWeight: 700, color: '#111827', textDecoration: 'none', fontSize: '1rem' }}
            >
              {otherUser?.name || 'User'}
            </Link>
          </div>
        </div>

        {getStatusBadge(request.status)}
      </div>

      {/* Skills Exchanged Summary */}
      <div
        style={{
          backgroundColor: '#f9fafb',
          borderRadius: '8px',
          padding: '12px 14px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
        }}
      >
        <div>
          <span style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 600 }}>
            {isReceived ? `${otherUser?.name} Teaches:` : 'You Teach:'}
          </span>
          <div style={{ fontWeight: 600, color: '#166534', marginTop: '2px' }}>
            🎓 {request.skillOffered?.name || 'Skill'}
          </div>
        </div>

        <div>
          <span style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 600 }}>
            {isReceived ? 'In exchange for your:' : `From ${otherUser?.name}:`}
          </span>
          <div style={{ fontWeight: 600, color: '#1e40af', marginTop: '2px' }}>
            🎯 {request.skillWanted?.name || 'Skill'}
          </div>
        </div>
      </div>

      {/* Message if present */}
      {request.message && (
        <div style={{ fontSize: '0.85rem', color: '#4b5563', fontStyle: 'italic', backgroundColor: '#fdfdfd', borderLeft: '3px solid #cbd5e1', paddingLeft: '10px' }}>
          "{request.message}"
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', alignItems: 'center', borderTop: '1px solid #f3f4f6', paddingTop: '12px' }}>
        <span style={{ fontSize: '0.75rem', color: '#9ca3af', marginRight: 'auto' }}>
          {new Date(request.createdAt).toLocaleDateString()}
        </span>

        {/* Receiver actions on pending */}
        {isReceived && request.status === 'pending' && (
          <>
            <Button
              variant="secondary"
              onClick={() => onActionSuccess(request._id, 'decline')}
              style={{ padding: '6px 14px', fontSize: '0.85rem' }}
            >
              Decline
            </Button>
            <Button
              variant="primary"
              onClick={() => onActionSuccess(request._id, 'accept')}
              style={{ padding: '6px 14px', fontSize: '0.85rem', backgroundColor: '#16a34a' }}
            >
              Accept Swap
            </Button>
          </>
        )}

        {/* Sender actions on pending */}
        {!isReceived && request.status === 'pending' && (
          <Button
            variant="danger"
            onClick={() => onActionSuccess(request._id, 'cancel')}
            style={{ padding: '6px 14px', fontSize: '0.85rem' }}
          >
            Cancel Request
          </Button>
        )}

        {/* If accepted, ready for Chat & Sessions */}
        {request.status === 'accepted' && (
          <span style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 600 }}>
            ✓ Connection active! Chat & sessions unlocked.
          </span>
        )}
      </div>
    </div>
  );
};
