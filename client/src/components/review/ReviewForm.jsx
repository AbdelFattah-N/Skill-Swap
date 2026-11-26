import React, { useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { Modal, Button } from '../common';
import { StarRating } from './StarRating';

export const ReviewForm = ({ isOpen, onClose, session, currentUserId, onReviewSubmitted }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!session) return null;

  const isTeacher = (session.teacher?._id || session.teacher)?.toString() === currentUserId?.toString();
  const partner = isTeacher ? session.learner : session.teacher;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating || rating < 1 || rating > 5) {
      setError('Please select a star rating between 1 and 5');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await axiosInstance.post('/reviews', {
        sessionId: session._id,
        rating,
        comment: comment.trim(),
      });

      if (res.data?.success) {
        if (onReviewSubmitted) {
          onReviewSubmitted(res.data.data);
        }
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Leave a Session Review">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Session context */}
        <div
          style={{
            backgroundColor: '#f8fafc',
            borderRadius: '8px',
            padding: '12px 16px',
            border: '1px solid #e2e8f0',
            fontSize: '0.9rem',
          }}
        >
          <div style={{ color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 600 }}>
            {isTeacher ? 'Reviewing Learner' : 'Reviewing Teacher'}
          </div>
          <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '1.05rem', marginTop: '2px' }}>
            {partner?.name || 'Swap Partner'}
          </div>
          <div style={{ color: '#475569', fontSize: '0.85rem', marginTop: '4px' }}>
            🎓 Skill: <strong>{session.skill?.name || 'Skill Exchange'}</strong>
          </div>
        </div>

        {/* Rating Picker */}
        <div>
          <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
            Your Rating <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <StarRating rating={rating} onRatingChange={setRating} size={32} />
            <span style={{ fontSize: '1rem', fontWeight: 700, color: '#f59e0b' }}>
              {rating} / 5
            </span>
          </div>
        </div>

        {/* Comment field */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 600, color: '#374151' }}>
              Feedback & Comments (Optional)
            </label>
            <span style={{ fontSize: '0.75rem', color: comment.length > 450 ? '#ef4444' : '#9ca3af' }}>
              {comment.length} / 500
            </span>
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
            rows={4}
            placeholder="Share your experience learning with or teaching this partner..."
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid #d1d5db',
              fontSize: '0.9rem',
              fontFamily: 'inherit',
              resize: 'vertical',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              color: '#b91c1c',
              padding: '10px 12px',
              borderRadius: '6px',
              fontSize: '0.85rem',
            }}
          >
            {error}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Review'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
