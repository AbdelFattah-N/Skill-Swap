import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../common';
import { SessionStatusBadge } from './SessionStatusBadge';

export const SessionCard = ({ session, currentUserId, onAction, onReviewClick, userReview }) => {
  const isTeacher = (session.teacher?._id || session.teacher).toString() === currentUserId?.toString();
  const isLearner = (session.learner?._id || session.learner).toString() === currentUserId?.toString();
  const partner = isTeacher ? session.learner : session.teacher;

  const scheduledDate = new Date(session.scheduledAt);
  const formattedDate = scheduledDate.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = scheduledDate.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              backgroundColor: isTeacher ? '#16a34a' : '#2563eb',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '1.1rem',
            }}
          >
            {partner?.name?.charAt(0).toUpperCase() || 'P'}
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: '#6b7280', textTransform: 'uppercase', fontWeight: 600 }}>
              {isTeacher ? 'Teaching to Learner:' : 'Learning from Teacher:'}
            </div>
            <Link
              to={`/profile/${partner?._id}`}
              style={{ fontWeight: 700, color: '#111827', fontSize: '1.05rem', textDecoration: 'none' }}
            >
              {partner?.name || 'Partner'}
            </Link>
          </div>
        </div>

        <SessionStatusBadge status={session.status} />
      </div>

      {/* Details Box */}
      <div
        style={{
          backgroundColor: '#f8fafc',
          borderRadius: '8px',
          padding: '14px 16px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '14px',
        }}
      >
        <div>
          <span style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>
            Skill
          </span>
          <div style={{ fontWeight: 600, color: '#0f172a', marginTop: '2px' }}>
            🎓 {session.skill?.name || 'Skill'}
          </div>
        </div>

        <div>
          <span style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>
            Scheduled Time
          </span>
          <div style={{ fontWeight: 600, color: '#0f172a', marginTop: '2px' }}>
            📅 {formattedDate} at {formattedTime}
          </div>
        </div>

        <div>
          <span style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>
            Duration
          </span>
          <div style={{ fontWeight: 600, color: '#0f172a', marginTop: '2px' }}>
            ⏱️ {session.duration} minutes
          </div>
        </div>
      </div>

      {/* Notes if present */}
      {session.notes && (
        <div style={{ fontSize: '0.85rem', color: '#4b5563', backgroundColor: '#fcfcfc', borderLeft: '3px solid #3b82f6', paddingLeft: '10px' }}>
          <strong>Lesson Notes:</strong> {session.notes}
        </div>
      )}

      {/* Action Footer */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', alignItems: 'center', borderTop: '1px solid #f3f4f6', paddingTop: '12px' }}>
        {/* Learner confirms pending session (Fix 1 rules) */}
        {isLearner && session.status === 'pending' && (
          <Button
            variant="primary"
            onClick={() => onAction(session._id, 'confirm')}
            style={{ backgroundColor: '#16a34a', padding: '6px 14px', fontSize: '0.85rem' }}
          >
            Confirm Session
          </Button>
        )}

        {isTeacher && session.status === 'pending' && (
          <span style={{ fontSize: '0.85rem', color: '#92400e', fontStyle: 'italic', marginRight: 'auto' }}>
            ⏳ Waiting for {partner?.name} to confirm
          </span>
        )}

        {/* Teacher marks confirmed session complete */}
        {isTeacher && session.status === 'confirmed' && (
          <Button
            variant="primary"
            onClick={() => onAction(session._id, 'complete')}
            style={{ backgroundColor: '#2563eb', padding: '6px 14px', fontSize: '0.85rem' }}
          >
            Mark as Completed
          </Button>
        )}

        {/* Either party can cancel uncompleted session */}
        {(session.status === 'pending' || session.status === 'confirmed') && (
          <Button
            variant="danger"
            onClick={() => onAction(session._id, 'cancel')}
            style={{ padding: '6px 14px', fontSize: '0.85rem' }}
          >
            Cancel Session
          </Button>
        )}

        {/* Unlocked for reviews in Phase 6 */}
        {session.status === 'completed' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 600 }}>
              ✓ Completed
            </span>
            {userReview ? (
              <span
                style={{
                  backgroundColor: '#fef3c7',
                  color: '#b45309',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                ★ Reviewed ({userReview.rating}/5)
              </span>
            ) : (
              onReviewClick && (
                <Button
                  variant="primary"
                  onClick={() => onReviewClick(session)}
                  style={{
                    backgroundColor: '#f59e0b',
                    borderColor: '#f59e0b',
                    color: '#ffffff',
                    padding: '6px 14px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                  }}
                >
                  ⭐ Leave Review
                </Button>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
};
