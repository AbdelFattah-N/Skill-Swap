import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, SkillLevelBadge } from '../common';
import { RequestModal } from '../request/RequestModal';

export const MatchCard = ({ match, onSentSuccess, isAlreadyRequested }) => {
  const { user, compatibilityScore, matchReasons, sharedOffered, sharedWanted } = match;
  const [modalOpen, setModalOpen] = useState(false);

  // Score color: 0-40 red, 41-70 amber, 71-100 green
  const getScoreColor = (score) => {
    if (score >= 71) return { bg: '#dcfce7', text: '#166534', bar: '#22c55e' };
    if (score >= 41) return { bg: '#fef3c7', text: '#92400e', bar: '#f59e0b' };
    return { bg: '#fee2e2', text: '#991b1b', bar: '#ef4444' };
  };

  const scoreTheme = getScoreColor(compatibilityScore);

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        border: '1px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '20px',
      }}
    >
      <div>
        {/* Top Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                fontWeight: 700,
              }}
            >
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <Link
                to={`/profile/${user._id}`}
                style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', textDecoration: 'none' }}
              >
                {user.name}
              </Link>
              <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                {user.location ? `📍 ${user.location}` : 'Remote'}
              </div>
            </div>
          </div>

          {/* Compatibility Pill */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: '4px',
            }}
          >
            <div
              style={{
                backgroundColor: scoreTheme.bg,
                color: scoreTheme.text,
                padding: '4px 10px',
                borderRadius: '9999px',
                fontWeight: 700,
                fontSize: '0.9rem',
              }}
            >
              {compatibilityScore}% Match
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ width: '100%', height: '6px', backgroundColor: '#f3f4f6', borderRadius: '3px', overflow: 'hidden', marginBottom: '16px' }}>
          <div
            style={{
              width: `${compatibilityScore}%`,
              height: '100%',
              backgroundColor: scoreTheme.bar,
              transition: 'width 0.4s ease',
            }}
          />
        </div>

        {/* Match Reasons */}
        <div style={{ marginBottom: '16px', backgroundColor: '#f9fafb', padding: '12px', borderRadius: '8px' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4b5563', textTransform: 'uppercase', marginBottom: '6px' }}>
            Why You Match:
          </div>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.875rem', color: '#374151' }}>
            {matchReasons.map((reason, idx) => (
              <li key={idx} style={{ marginBottom: '4px', lineHeight: 1.4 }}>
                {reason}
              </li>
            ))}
          </ul>
        </div>

        {/* Skills Breakdown Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
          <div style={{ padding: '10px', backgroundColor: '#f0fdf4', borderRadius: '8px', border: '1px solid #dcfce7' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>
              You Teach:
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '6px' }}>
              {sharedOffered.map((s, idx) => (
                <div key={idx} style={{ fontSize: '0.85rem', color: '#15803d', fontWeight: 500 }}>
                  • {s.skill.name} <SkillLevelBadge level={s.yourLevel} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: '10px', backgroundColor: '#eff6ff', borderRadius: '8px', border: '1px solid #dbeafe' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1e40af', textTransform: 'uppercase' }}>
              They Teach:
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '6px' }}>
              {sharedWanted.map((s, idx) => (
                <div key={idx} style={{ fontSize: '0.85rem', color: '#1d4ed8', fontWeight: 500 }}>
                  • {s.skill.name} <SkillLevelBadge level={s.theirLevel} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div>
        {isAlreadyRequested ? (
          <Button variant="secondary" disabled style={{ width: '100%' }}>
            ✓ Request Already Sent
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={() => setModalOpen(true)}
            style={{ width: '100%' }}
          >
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
