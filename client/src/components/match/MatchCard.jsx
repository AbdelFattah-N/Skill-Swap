import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, SkillLevelBadge } from '../common';
import { RequestModal } from '../request/RequestModal';
import { Check, MapPin, CheckCircle } from 'lucide-react';
import './MatchCard.css';

export const MatchCard = ({ match, onSentSuccess, isAlreadyRequested }) => {
  const { user, compatibilityScore, matchReasons, sharedOffered, sharedWanted } = match;
  const [modalOpen, setModalOpen] = useState(false);

  const getScoreTheme = (score) => {
    if (score >= 71) {
      return {
        fillClass: 'match-card__progress-fill--great',
        pillClass: 'match-card__score-pill--great',
        label: 'Great Match',
      };
    }
    if (score >= 41) {
      return {
        fillClass: 'match-card__progress-fill--good',
        pillClass: 'match-card__score-pill--good',
        label: 'Good Match',
      };
    }
    return {
      fillClass: 'match-card__progress-fill--potential',
      pillClass: 'match-card__score-pill--potential',
      label: 'Potential Match',
    };
  };

  const theme = getScoreTheme(compatibilityScore);
  const firstName = user.name?.split(' ')[0] || user.name;

  return (
    <div className="match-card">
      {/* Header: Avatar + Name + Score Pill */}
      <div className="match-card__header">
        <div className="match-card__user">
          <div className="match-card__avatar">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name || 'User'}
                className="match-card__avatar-img"
              />
            ) : (
              user.name?.charAt(0).toUpperCase()
            )}
          </div>
          <div className="match-card__user-info">
            <Link
              to={`/profile/${user._id}`}
              className="match-card__name"
            >
              {user.name}
            </Link>
            {user.location && (
              <div className="match-card__location">
                <MapPin style={{ width: '0.75rem', height: '0.75rem', flexShrink: 0 }} />
                <span>{user.location}</span>
              </div>
            )}
          </div>
        </div>

        <span className={`match-card__score-pill ${theme.pillClass}`}>
          {compatibilityScore}% — {theme.label}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="match-card__progress-container">
        <div className="match-card__progress-header">
          <span className="match-card__progress-title">
            Compatibility Score
          </span>
          <span className="match-card__progress-value">{compatibilityScore}%</span>
        </div>
        <div className="match-card__progress-track">
          <div
            className={`match-card__progress-fill ${theme.fillClass}`}
            style={{ width: `${compatibilityScore}%` }}
          />
        </div>
      </div>

      {/* Match Reasons */}
      {matchReasons && matchReasons.length > 0 && (
        <div className="match-card__reasons">
          <p className="match-card__reasons-title">
            Why You Match
          </p>
          <ul className="match-card__reasons-list">
            {matchReasons.slice(0, 3).map((reason, idx) => {
              const shortReason = reason.replace(user.name, firstName);
              return (
                <li key={idx} className="match-card__reasons-item">
                  <Check style={{ width: '1rem', height: '1rem', color: '#10b981', marginTop: '0.125rem', flexShrink: 0 }} />
                  <span>{shortReason}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Skills Grid */}
      <div className="match-card__skills-grid">
        <div className="match-card__skill-box match-card__skill-box--teach">
          <p className="match-card__skill-box-title">You Teach</p>
          <div className="match-card__skill-box-list">
            {sharedOffered.map((s, idx) => (
              <div key={idx} className="match-card__skill-item">
                <span className="match-card__skill-name">{s.skill.name}</span>
                <SkillLevelBadge level={s.yourLevel} />
              </div>
            ))}
          </div>
        </div>

        <div className="match-card__skill-box match-card__skill-box--learn">
          <p className="match-card__skill-box-title">They Teach</p>
          <div className="match-card__skill-box-list">
            {sharedWanted.map((s, idx) => (
              <div key={idx} className="match-card__skill-item">
                <span className="match-card__skill-name">{s.skill.name}</span>
                <SkillLevelBadge level={s.theirLevel} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="match-card__action">
        {isAlreadyRequested ? (
          <Button variant="secondary" disabled fullWidth style={{ justifyContent: 'center' }}>
            <CheckCircle style={{ width: '1rem', height: '1rem', color: '#10b981', marginRight: '0.5rem' }} />
            Request Sent
          </Button>
        ) : (
          <Button variant="primary" onClick={() => setModalOpen(true)} fullWidth>
            Send Exchange Request
          </Button>
        )}
      </div>

      <RequestModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        match={match}
        onSentSuccess={onSentSuccess}
      />
    </div>
  );
};
