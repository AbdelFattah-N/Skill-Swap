import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Target, CheckCircle2 } from 'lucide-react';
import { Button } from '../common';
import './RequestCard.css';

export const RequestCard = ({ request, type, onActionSuccess }) => {
  const isReceived = type === 'received';
  const otherUser = isReceived ? request.sender : request.receiver;

  const getStatusBadge = (status) => {
    const badges = {
      pending: {
        modifier: 'request-card__status-badge--pending',
        label: 'Pending Response',
      },
      accepted: {
        modifier: 'request-card__status-badge--accepted',
        label: 'Accepted',
      },
      declined: {
        modifier: 'request-card__status-badge--declined',
        label: 'Declined',
      },
      cancelled: {
        modifier: 'request-card__status-badge--cancelled',
        label: 'Cancelled',
      },
      completed: {
        modifier: 'request-card__status-badge--completed',
        label: 'Completed',
      },
    };
    const b = badges[status] || {
      modifier: '',
      label: status,
    };

    return (
      <span className={`request-card__status-badge ${b.modifier}`}>
        {b.label}
      </span>
    );
  };

  return (
    <div className="request-card">
      {/* Top Header */}
      <div className="request-card__header">
        <div className="request-card__user-row">
          <div
            className={`request-card__avatar ${
              isReceived ? 'request-card__avatar--received' : 'request-card__avatar--sent'
            }`}
          >
            {otherUser?.name?.charAt(0).toUpperCase() || '?'}
          </div>
          <div>
            <div className="request-card__user-label">
              {isReceived ? 'Received from' : 'Sent to'}
            </div>
            <Link
              to={`/profile/${otherUser?._id}`}
              className="request-card__user-name"
            >
              {otherUser?.name || 'User'}
            </Link>
          </div>
        </div>

        {getStatusBadge(request.status)}
      </div>

      {/* Skills Exchanged Summary */}
      <div className="request-card__summary">
        <div>
          <span className="request-card__summary-label">
            {isReceived ? `${otherUser?.name?.split(' ')[0] || 'Partner'} Teaches:` : 'You Teach:'}
          </span>
          <div className="request-card__summary-skill request-card__summary-skill--teach">
            <BookOpen style={{ width: '1rem', height: '1rem', color: 'var(--color-success)', flexShrink: 0 }} />
            <span>{request.skillOffered?.name || 'Skill'}</span>
          </div>
        </div>

        <div>
          <span className="request-card__summary-label">
            {isReceived ? 'In exchange for your:' : `From ${otherUser?.name?.split(' ')[0] || 'Partner'}:`}
          </span>
          <div className="request-card__summary-skill request-card__summary-skill--learn">
            <Target style={{ width: '1rem', height: '1rem', color: 'var(--color-primary)', flexShrink: 0 }} />
            <span>{request.skillWanted?.name || 'Skill'}</span>
          </div>
        </div>
      </div>

      {/* Message if present */}
      {request.message && (
        <div className="request-card__message">
          "{request.message}"
        </div>
      )}

      {/* Action Buttons */}
      <div className="request-card__footer">
        <span className="request-card__date">
          {new Date(request.createdAt).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </span>

        <div className="request-card__actions">
          {/* Receiver actions on pending */}
          {isReceived && request.status === 'pending' && (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onActionSuccess(request._id, 'decline')}
              >
                Decline
              </Button>
              <Button
                variant="primary"
                size="sm"
                style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }}
                onClick={() => onActionSuccess(request._id, 'accept')}
              >
                Accept Swap
              </Button>
            </>
          )}

          {/* Sender actions on pending */}
          {!isReceived && request.status === 'pending' && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => onActionSuccess(request._id, 'cancel')}
            >
              Cancel Request
            </Button>
          )}

          {/* If accepted, ready for Chat & Sessions */}
          {request.status === 'accepted' && (
            <span className="request-card__active-note">
              <CheckCircle2 style={{ width: '1rem', height: '1rem', color: 'var(--color-success)' }} />
              Connection active! Chat & sessions unlocked.
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
