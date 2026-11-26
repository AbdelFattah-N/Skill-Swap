import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import { StarRating } from './StarRating';
import { Spinner } from '../common';

export const ReviewList = ({ userId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReviews = async () => {
      if (!userId) return;
      setLoading(true);
      setError('');
      try {
        const res = await axiosInstance.get(`/reviews/user/${userId}`);
        if (res.data?.success) {
          setReviews(res.data.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load reviews');
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [userId]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '30px' }}>
        <Spinner size={28} />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '16px', backgroundColor: '#fef2f2', color: '#b91c1c', borderRadius: '8px', fontSize: '0.9rem' }}>
        {error}
      </div>
    );
  }

  const averageRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
        marginTop: '24px',
      }}
    >
      {/* Header with summary stats */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          paddingBottom: '16px',
          borderBottom: '1px solid #f3f4f6',
          marginBottom: '20px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827', margin: 0 }}>
            ⭐ Reviews & Feedback
          </h2>
          <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
            Earned from completed exchange sessions
          </span>
        </div>

        {reviews.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <StarRating rating={Number(averageRating)} readOnly size={22} showNumber />
            <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
              ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        )}
      </div>

      {/* Review cards */}
      {reviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px 16px', color: '#6b7280' }}>
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📝</div>
          <div style={{ fontWeight: 600, color: '#374151', marginBottom: '4px' }}>
            No reviews received yet
          </div>
          <div style={{ fontSize: '0.85rem', color: '#9ca3af' }}>
            Reviews unlock once exchange partners complete a scheduled session.
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {reviews.map((rev) => {
            const revDate = new Date(rev.createdAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            return (
              <div
                key={rev._id}
                style={{
                  padding: '16px',
                  borderRadius: '8px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: '#3b82f6',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.95rem',
                      }}
                    >
                      {rev.reviewer?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <Link
                        to={`/profile/${rev.reviewer?._id}`}
                        style={{ fontWeight: 600, color: '#111827', textDecoration: 'none', fontSize: '0.95rem' }}
                      >
                        {rev.reviewer?.name || 'Anonymous User'}
                      </Link>
                      <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                        Reviewed on {revDate}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <StarRating rating={rev.rating} readOnly size={18} />
                  </div>
                </div>

                {/* Session skill context if available */}
                {rev.session?.skill && (
                  <div style={{ marginTop: '8px', fontSize: '0.8rem', color: '#475569' }}>
                    🎓 Session: <span style={{ fontWeight: 600 }}>{rev.session.skill.name}</span>
                  </div>
                )}

                {/* Comment body */}
                {rev.comment ? (
                  <p style={{ marginTop: '10px', marginBottom: 0, color: '#334155', fontSize: '0.9rem', lineHeight: 1.5 }}>
                    "{rev.comment}"
                  </p>
                ) : (
                  <p style={{ marginTop: '8px', marginBottom: 0, color: '#94a3b8', fontSize: '0.85rem', fontStyle: 'italic' }}>
                    No written comment provided.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
