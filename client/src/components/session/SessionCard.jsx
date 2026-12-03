import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, Clock, Star, CheckCircle2, Hourglass } from 'lucide-react';
import { Button } from '../common';
import { SessionStatusBadge } from './SessionStatusBadge';
import './SessionCard.css';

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
    <div className="session-card">
      {/* Header */}
      <div className="session-card__header">
        <div className="session-card__user-row">
          <div
            className={`session-card__avatar ${
              isTeacher ? 'session-card__avatar--teacher' : 'session-card__avatar--learner'
            }`}
          >
            {partner?.name?.charAt(0).toUpperCase() || 'P'}
          </div>
          <div>
            <div className="session-card__user-label">
              {isTeacher ? 'Teaching to Learner:' : 'Learning from Teacher:'}
            </div>
            <Link
              to={`/profile/${partner?._id}`}
              className="session-card__partner-name"
            >
              {partner?.name || 'Partner'}
            </Link>
          </div>
        </div>

        <SessionStatusBadge status={session.status} />
      </div>

      {/* Details Box */}
      <div className="session-card__details">
        <div className="session-card__detail-item">
          <span className="session-card__detail-label">
            Skill
          </span>
          <div className="session-card__detail-val">
            <BookOpen style={{ width: '1rem', height: '1rem', color: 'var(--color-success)', flexShrink: 0 }} />
            <span>{session.skill?.name || 'Skill'}</span>
          </div>
        </div>

        <div className="session-card__detail-item">
          <span className="session-card__detail-label">
            Scheduled Time
          </span>
          <div className="session-card__detail-val">
            <Calendar style={{ width: '1rem', height: '1rem', color: 'var(--color-primary)', flexShrink: 0 }} />
            <span>{formattedDate} at {formattedTime}</span>
          </div>
        </div>

        <div className="session-card__detail-item">
          <span className="session-card__detail-label">
            Duration
          </span>
          <div className="session-card__detail-val">
            <Clock style={{ width: '1rem', height: '1rem', color: 'var(--color-purple-700)', flexShrink: 0 }} />
            <span>{session.duration} minutes</span>
          </div>
        </div>
      </div>

      {/* Notes if present */}
      {session.notes && (
        <div className="session-card__notes">
          <strong style={{ color: 'var(--color-gray-800)' }}>Lesson Notes:</strong> {session.notes}
        </div>
      )}

      {/* Action Footer */}
      <div className="session-card__footer">
        <div>
          {isTeacher && session.status === 'pending' && (
            <span className="session-card__waiting-note">
              <Hourglass style={{ width: '1rem', height: '1rem', color: 'var(--color-warning-600)' }} />
              Waiting for {partner?.name} to confirm
            </span>
          )}
        </div>

        <div className="session-card__actions">
          {/* Learner confirms pending session */}
          {isLearner && session.status === 'pending' && (
            <Button
              variant="primary"
              size="sm"
              style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }}
              onClick={() => onAction(session._id, 'confirm')}
            >
              Confirm Session
            </Button>
          )}

          {/* Teacher marks confirmed session complete */}
          {isTeacher && session.status === 'confirmed' && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onAction(session._id, 'complete')}
            >
              Mark as Completed
            </Button>
          )}

          {/* Either party can cancel uncompleted session */}
          {(session.status === 'pending' || session.status === 'confirmed') && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => onAction(session._id, 'cancel')}
            >
              Cancel Session
            </Button>
          )}

          {/* Unlocked for reviews */}
          {session.status === 'completed' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <span className="session-card__completed-badge">
                <CheckCircle2 style={{ width: '1rem', height: '1rem', color: 'var(--color-success)' }} />
                Completed
              </span>
              {userReview ? (
                <span className="session-card__reviewed-badge">
                  <Star style={{ width: '0.875rem', height: '0.875rem', fill: 'var(--color-warning-500)', color: 'var(--color-warning-500)' }} />
                  Reviewed ({userReview.rating}/5)
                </span>
              ) : (
                onReviewClick && (
                  <Button
                    variant="primary"
                    size="sm"
                    style={{ backgroundColor: 'var(--color-warning-500)', borderColor: 'var(--color-warning-500)' }}
                    onClick={() => onReviewClick(session)}
                  >
                    <Star style={{ width: '0.875rem', height: '0.875rem', marginRight: '0.25rem', fill: 'var(--color-white)' }} />
                    Leave Review
                  </Button>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
