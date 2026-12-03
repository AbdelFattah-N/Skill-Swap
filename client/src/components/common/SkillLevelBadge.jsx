import React from 'react';
import './SkillLevelBadge.css';

export const SkillLevelBadge = ({ level, className = '' }) => {
  const normalized = (level || '').toLowerCase();

  const modifiers = {
    beginner: 'skill-level-badge--beginner',
    intermediate: 'skill-level-badge--intermediate',
    advanced: 'skill-level-badge--advanced',
  };

  const modifier = modifiers[normalized] || 'skill-level-badge--default';
  const label = level ? level.charAt(0).toUpperCase() + level.slice(1) : 'Beginner';

  return (
    <span className={`skill-level-badge ${modifier} ${className}`.trim()}>
      {label}
    </span>
  );
};
