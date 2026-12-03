import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { Modal, Button, Textarea } from '../common';
import { StarRating } from './StarRating';
import './ReviewForm.css';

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
      <form onSubmit={handleSubmit} className="review-form">
        {/* Session context */}
        <div className="review-form__context">
          <div className="review-form__context-label">
            {isTeacher ? 'Reviewing Learner' : 'Reviewing Teacher'}
          </div>
          <div className="review-form__partner-name">
            {partner?.name || 'Swap Partner'}
          </div>
          <div className="review-form__skill-badge">
            <BookOpen style={{ width: '0.875rem', height: '0.875rem', color: 'var(--color-primary)', flexShrink: 0 }} />
            <span>Skill: <strong style={{ color: 'var(--color-gray-800)' }}>{session.skill?.name || 'Skill Exchange'}</strong></span>
          </div>
        </div>

        {/* Rating Picker */}
        <div>
          <label className="review-form__rating-label">
            Your Rating <span style={{ color: 'var(--color-danger)' }}>*</span>
          </label>
          <div className="review-form__rating-row">
            <StarRating rating={rating} onRatingChange={setRating} size={30} />
            <span className="review-form__rating-val">
              {rating} / 5
            </span>
          </div>
        </div>

        {/* Comment field */}
        <div>
          <Textarea
            id="review-comment"
            label="Feedback & Comments (Optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
            rows={4}
            placeholder="Share your experience learning with or teaching this partner..."
          />
          <div className="review-form__char-count">
            {comment.length} / 500
          </div>
        </div>

        {error && (
          <div className="review-form__error">
            {error}
          </div>
        )}

        <div className="review-form__actions">
          <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={submitting}>
            Submit Review
          </Button>
        </div>
      </form>
    </Modal>
  );
};
