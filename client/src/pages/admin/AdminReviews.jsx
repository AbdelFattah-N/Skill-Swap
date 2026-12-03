import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, Star, MessageSquareWarning } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  Button,
  Select,
  Toast,
  ConfirmDialog,
  TableRowSkeleton,
  EmptyState,
  Pagination,
} from '../../components/common';
import { usePagination } from '../../hooks';
import './AdminReviews.css';

export const AdminReviews = () => {
  const queryClient = useQueryClient();

  const { page, limit, setPage, resetPage } = usePagination(1, 15);
  const [ratingFilter, setRatingFilter] = useState('');
  const [hiddenFilter, setHiddenFilter] = useState('');
  const [toast, setToast] = useState(null);
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    review: null,
  });

  const {
    data: reviewsResponse,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['admin-reviews', page, limit, ratingFilter, hiddenFilter],
    queryFn: async () => {
      const params = { page, limit };
      if (ratingFilter) params.rating = ratingFilter;
      if (hiddenFilter !== '') params.isHidden = hiddenFilter;
      const res = await axiosInstance.get('/admin/reviews', { params });
      return res.data;
    },
  });

  const reviews = reviewsResponse?.data || [];
  const pagination = reviewsResponse?.pagination || { page, limit, total: reviews.length, totalPages: 1 };

  const toggleVisibilityMutation = useMutation({
    mutationFn: async ({ id, isHidden }) => {
      const res = await axiosInstance.patch(`/admin/reviews/${id}/visibility`, { isHidden });
      return res.data;
    },
    onSuccess: (data) => {
      setConfirmState({ isOpen: false, review: null });
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
      setToast({
        message: data?.message || 'Review visibility updated',
        type: 'success',
      });
    },
    onError: (err) => {
      setConfirmState({ isOpen: false, review: null });
      setToast({
        message: err.response?.data?.message || 'Failed to update review visibility',
        type: 'error',
      });
    },
  });

  const promptToggleVisibility = (review) => {
    setConfirmState({
      isOpen: true,
      review,
    });
  };

  const confirmToggle = () => {
    const target = confirmState.review;
    if (!target) return;
    toggleVisibilityMutation.mutate({
      id: target._id,
      isHidden: !target.isHidden,
    });
  };

  return (
    <AdminLayout
      title="Review Moderation"
      subtitle="Inspect user feedback, hide inappropriate reviews, and protect rating integrity"
    >
      <div className="admin-reviews">
        {/* Filter Bar */}
        <div className="admin-reviews__filter-bar">
          <div className="admin-reviews__filter-group">
            <div className="admin-reviews__filter-item">
              <Select
                id="rating-filter"
                label="Filter by Rating"
                value={ratingFilter}
                onChange={(e) => {
                  setRatingFilter(e.target.value);
                  resetPage();
                }}
              >
                <option value="">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </Select>
            </div>

            <div className="admin-reviews__filter-item">
              <Select
                id="visibility-filter"
                label="Visibility Status"
                value={hiddenFilter}
                onChange={(e) => {
                  setHiddenFilter(e.target.value);
                  resetPage();
                }}
              >
                <option value="">All Reviews</option>
                <option value="false">Visible Only</option>
                <option value="true">Hidden Only</option>
              </Select>
            </div>
          </div>

          <div className="admin-reviews__count">
            {pagination.total} {pagination.total === 1 ? 'review' : 'reviews'}
          </div>
        </div>

        {/* Reviews Table */}
        <div className="admin-reviews__table-card">
          {isLoading ? (
            <div style={{ padding: '1.5rem' }}>
              <table className="admin-reviews__table">
                <tbody>
                  <TableRowSkeleton cols={6} />
                  <TableRowSkeleton cols={6} />
                  <TableRowSkeleton cols={6} />
                  <TableRowSkeleton cols={6} />
                </tbody>
              </table>
            </div>
          ) : isError ? (
            <div className="admin-reviews__error-box">
              {error?.response?.data?.message || 'Failed to load reviews'}
            </div>
          ) : reviews.length === 0 ? (
            <div style={{ padding: '2rem' }}>
              <EmptyState
                icon={MessageSquareWarning}
                title="No reviews match your filters"
                description="Try adjusting the rating or visibility filter above."
              />
            </div>
          ) : (
            <div className="admin-reviews__table-scroll">
              <table className="admin-reviews__table">
                <thead className="admin-reviews__thead">
                  <tr>
                    <th className="admin-reviews__th admin-reviews__th-edge">Reviewer</th>
                    <th className="admin-reviews__th">Reviewee</th>
                    <th className="admin-reviews__th">Skill</th>
                    <th className="admin-reviews__th">Rating</th>
                    <th className="admin-reviews__th">Comment</th>
                    <th className="admin-reviews__th">Status</th>
                    <th className="admin-reviews__th admin-reviews__th-edge" style={{ textAlign: 'right' }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((r) => (
                    <tr
                      key={r._id}
                      className={`admin-reviews__tr ${r.isHidden ? 'admin-reviews__tr--hidden' : ''}`}
                    >
                      <td className="admin-reviews__td admin-reviews__td-edge">
                        <div className="admin-reviews__user-name">{r.reviewer?.name || 'User'}</div>
                        <div className="admin-reviews__user-email">{r.reviewer?.email || ''}</div>
                      </td>

                      <td className="admin-reviews__td">
                        <div className="admin-reviews__user-name">{r.reviewee?.name || 'User'}</div>
                        <div className="admin-reviews__user-email">{r.reviewee?.email || ''}</div>
                      </td>

                      <td className="admin-reviews__td">
                        <span className="admin-reviews__skill-pill">
                          {r.session?.skill?.name || 'Skill'}
                        </span>
                      </td>

                      <td className="admin-reviews__td">
                        <div className="admin-reviews__rating">
                          <Star
                            style={{
                              width: '0.875rem',
                              height: '0.875rem',
                              fill: 'var(--color-warning-500)',
                              color: 'var(--color-warning-500)',
                            }}
                          />
                          <span>{r.rating}/5</span>
                        </div>
                      </td>

                      <td className="admin-reviews__td admin-reviews__comment-cell">
                        {r.comment || (
                          <span style={{ color: 'var(--color-gray-400)', fontStyle: 'italic' }}>
                            No comment
                          </span>
                        )}
                      </td>

                      <td className="admin-reviews__td">
                        <span
                          className={`admin-reviews__status ${
                            r.isHidden
                              ? 'admin-reviews__status--hidden'
                              : 'admin-reviews__status--visible'
                          }`}
                        >
                          {r.isHidden ? 'Hidden' : 'Visible'}
                        </span>
                      </td>

                      <td className="admin-reviews__td admin-reviews__td-edge" style={{ textAlign: 'right' }}>
                        <Button
                          variant={r.isHidden ? 'secondary' : 'danger'}
                          size="sm"
                          onClick={() => promptToggleVisibility(r)}
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.375rem 0.625rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                          }}
                        >
                          {r.isHidden ? (
                            <>
                              <Eye style={{ width: '0.875rem', height: '0.875rem' }} />
                              Unhide
                            </>
                          ) : (
                            <>
                              <EyeOff style={{ width: '0.875rem', height: '0.875rem' }} />
                              Hide
                            </>
                          )}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
            disabled={isLoading}
            itemLabel="reviews"
          />
        </div>

        <ConfirmDialog
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState({ isOpen: false, review: null })}
          onConfirm={confirmToggle}
          title={confirmState.review?.isHidden ? 'Restore Review' : 'Hide Review'}
          message={
            confirmState.review?.isHidden
              ? `Restore this review by ${confirmState.review?.reviewer?.name || 'user'}? It will appear on public profiles and be included in average rating.`
              : `Hide this review by ${confirmState.review?.reviewer?.name || 'user'}? It will be excluded from public profiles and average rating.`
          }
          confirmText={confirmState.review?.isHidden ? 'Unhide Review' : 'Hide Review'}
          variant={confirmState.review?.isHidden ? 'primary' : 'danger'}
          loading={toggleVisibilityMutation.isPending}
        />

        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    </AdminLayout>
  );
};
