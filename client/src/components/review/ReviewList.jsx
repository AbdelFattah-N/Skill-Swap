import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, BookOpen, MessageSquare } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { StarRating } from './StarRating';
import { Spinner, EmptyState, Pagination } from '../common';
import { usePagination } from '../../hooks';
import './ReviewList.css';

export const ReviewList = ({ userId }) => {
  const { page, limit, setPage } = usePagination(1, 5);
  const [pagination, setPagination] = useState({ page: 1, limit: 5, total: 0, totalPages: 1 });
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReviews = async () => {
      if (!userId) return;
      setLoading(true);
      setError('');
      try {
        const res = await axiosInstance.get(`/reviews/user/${userId}`, {
          params: { page, limit },
        });
        if (res.data?.success) {
          setReviews(res.data.data);
          if (res.data.pagination) {
            setPagination(res.data.pagination);
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load reviews');
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [userId, page, limit]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
        <Spinner size={28} />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '1rem', backgroundColor: 'var(--color-danger-50)', border: '1px solid var(--color-danger-200)', color: 'var(--color-danger-700)', borderRadius: 'var(--radius-lg)', fontSize: '0.875rem' }}>
        {error}
      </div>
    );
  }

  const averageRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="review-list">
      {/* Header with summary stats */}
      <div className="review-list__header">
        <div>
          <h2 className="review-list__title">
            <Star style={{ width: '1.25rem', height: '1.25rem', color: 'var(--color-warning-500)', fill: 'var(--color-warning-500)' }} />
            Reviews & Feedback
          </h2>
          <span className="review-list__subtitle">
            Earned from completed exchange sessions
          </span>
        </div>

        {reviews.length > 0 && (
          <div className="review-list__summary">
            <StarRating rating={Number(averageRating)} readOnly size={18} showNumber />
            <span className="review-list__count">
              ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        )}
      </div>

      {/* Review cards */}
      {reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No reviews received yet"
          description="Reviews unlock once exchange partners complete a scheduled session."
        />
      ) : (
        <div className="review-list__items">
          {reviews.map((rev) => {
            const revDate = new Date(rev.createdAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            return (
              <div
                key={rev._id}
                className="review-list__card"
              >
                <div className="review-list__card-header">
                  <div className="review-list__reviewer">
                    <div className="review-list__avatar">
                      {rev.reviewer?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <Link
                        to={`/profile/${rev.reviewer?._id}`}
                        className="review-list__reviewer-name"
                      >
                        {rev.reviewer?.name || 'Anonymous User'}
                      </Link>
                      <div className="review-list__date">
                        Reviewed on {revDate}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <StarRating rating={rev.rating} readOnly size={16} />
                  </div>
                </div>

                {/* Session skill context if available */}
                {rev.session?.skill && (
                  <div className="review-list__session-skill">
                    <BookOpen style={{ width: '0.875rem', height: '0.875rem', color: 'var(--color-primary)', flexShrink: 0 }} />
                    <span>Session: <strong style={{ color: 'var(--color-gray-800)' }}>{rev.session.skill.name}</strong></span>
                  </div>
                )}

                {/* Comment body */}
                {rev.comment ? (
                  <p className="review-list__comment">
                    "{rev.comment}"
                  </p>
                ) : (
                  <p className="review-list__comment--empty">
                    No written comment provided.
                  </p>
                )}
              </div>
            );
          })}

          <div style={{ marginTop: '0.75rem', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--color-gray-200)' }}>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={setPage}
              disabled={loading}
              itemLabel="reviews"
            />
          </div>
        </div>
      )}
    </div>
  );
};
