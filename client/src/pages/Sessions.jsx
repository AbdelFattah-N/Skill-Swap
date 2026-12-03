import React, { useState, useEffect } from 'react';
import { Calendar, History, Plus } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../context/SocketContext';
import { SessionCard } from '../components/session/SessionCard';
import { BookSessionModal } from '../components/session/BookSessionModal';
import { ReviewForm } from '../components/review/ReviewForm';
import { Toast, Button, CardSkeleton, EmptyState, Select, Input, Pagination } from '../components/common';
import { usePagination } from '../hooks';
import './Sessions.css';

export const Sessions = () => {
  const { user } = useAuth();
  const { socket } = useSocket();

  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' or 'past'
  const [statusFilter, setStatusFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const { page, limit, setPage, resetPage } = usePagination(1, 10);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [sessions, setSessions] = useState([]);
  const [acceptedExchanges, setAcceptedExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedSessionForReview, setSelectedSessionForReview] = useState(null);
  const [myReviews, setMyReviews] = useState([]);
  const [toast, setToast] = useState(null);

  // Fetch reviews authored by current user (to know which sessions are reviewed)
  const fetchMyReviews = async () => {
    try {
      const res = await axiosInstance.get('/reviews/my');
      if (res.data?.success) {
        setMyReviews(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load user reviews:', err);
    }
  };

  // 1. Fetch sessions
  const fetchSessions = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === 'upcoming' ? '/sessions/upcoming' : '/sessions/past';
      const params = { page, limit };
      if (statusFilter) params.status = statusFilter;
      if (fromDate) params.fromDate = fromDate;
      if (toDate) params.toDate = toDate;

      const res = await axiosInstance.get(endpoint, { params });
      if (res.data?.success) {
        setSessions(res.data.data.sessions);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to fetch sessions',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  // 2. Fetch accepted exchange requests to allow booking
  const fetchAcceptedExchanges = async () => {
    try {
      const [sentRes, receivedRes] = await Promise.all([
        axiosInstance.get('/requests/sent'),
        axiosInstance.get('/requests/received'),
      ]);

      const sentAccepted = (sentRes.data?.data?.requests || [])
        .filter((r) => r.status === 'accepted')
        .map((r) => ({
          _id: r._id,
          otherUser: r.receiver,
          myTeachingSkill: r.skillOffered,
        }));

      const receivedAccepted = (receivedRes.data?.data?.requests || [])
        .filter((r) => r.status === 'accepted')
        .map((r) => ({
          _id: r._id,
          otherUser: r.sender,
          myTeachingSkill: r.skillWanted,
        }));

      setAcceptedExchanges([...sentAccepted, ...receivedAccepted]);
    } catch (err) {
      console.error('Failed to load accepted exchanges for booking:', err);
    }
  };

  useEffect(() => {
    fetchSessions();
    fetchAcceptedExchanges();
    if (activeTab === 'past') {
      fetchMyReviews();
    }
  }, [activeTab, page, statusFilter, fromDate, toDate]);

  // 3. Real-time updates via Socket
  useEffect(() => {
    if (!socket) return;

    const handleSessionUpdate = () => {
      fetchSessions();
      setToast({
        message: 'A session status was updated in real time!',
        type: 'info',
      });
    };

    socket.on('session_update', handleSessionUpdate);

    return () => {
      socket.off('session_update', handleSessionUpdate);
    };
  }, [socket, activeTab]);

  const handleAction = async (sessionId, action) => {
    try {
      const res = await axiosInstance.patch(`/sessions/${sessionId}/${action}`);
      if (res.data?.success) {
        setToast({
          message: res.data.message || `Session ${action}ed successfully`,
          type: 'success',
        });
        fetchSessions();
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.message || `Failed to ${action} session`,
        type: 'error',
      });
    }
  };

  return (
    <div className="sessions-page">
      {/* Title & Action Bar */}
      <div className="sessions-page__header">
        <div className="sessions-page__title-row">
          <div>
            <h1 className="sessions-page__title">
              Skill Swap Sessions
            </h1>
            <p className="sessions-page__subtitle">
              Schedule, manage, and complete your 1-on-1 skill exchange sessions.
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => setBookModalOpen(true)}
            disabled={acceptedExchanges.length === 0}
            style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
          >
            <Plus style={{ width: '1rem', height: '1rem' }} />
            Book New Session
          </Button>
        </div>

        {/* Tab Buttons */}
        <div className="sessions-page__tabs">
          <button
            type="button"
            onClick={() => {
              setActiveTab('upcoming');
              setStatusFilter('');
              resetPage();
            }}
            className={`sessions-page__tab-btn ${
              activeTab === 'upcoming' ? 'sessions-page__tab-btn--active' : ''
            }`}
          >
            <Calendar style={{ width: '1rem', height: '1rem' }} />
            Upcoming & Pending
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('past');
              setStatusFilter('');
              resetPage();
            }}
            className={`sessions-page__tab-btn ${
              activeTab === 'past' ? 'sessions-page__tab-btn--active' : ''
            }`}
          >
            <History style={{ width: '1rem', height: '1rem' }} />
            Past & Completed
          </button>
        </div>

        {/* Multi-criteria Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1rem', alignItems: 'flex-end' }}>
          <div style={{ minWidth: '11rem', flex: '1 1 11rem' }}>
            <Select
              id="session-status-filter"
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                resetPage();
              }}
            >
              <option value="">All ({activeTab === 'upcoming' ? 'Pending & Confirmed' : 'Completed & Cancelled'})</option>
              {activeTab === 'upcoming' ? (
                <>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                </>
              ) : (
                <>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </>
              )}
            </Select>
          </div>
          <div style={{ minWidth: '10rem', flex: '1 1 10rem' }}>
            <Input
              id="session-from-date"
              type="date"
              label="From Date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                resetPage();
              }}
            />
          </div>
          <div style={{ minWidth: '10rem', flex: '1 1 10rem' }}>
            <Input
              id="session-to-date"
              type="date"
              label="To Date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                resetPage();
              }}
            />
          </div>
          {(statusFilter || fromDate || toDate) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setStatusFilter('');
                setFromDate('');
                setToDate('');
                resetPage();
              }}
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="sessions-page__list">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : sessions.length === 0 ? (
        <EmptyState
          icon={activeTab === 'upcoming' ? Calendar : History}
          title={
            activeTab === 'upcoming'
              ? 'No upcoming sessions scheduled'
              : 'No past sessions on record'
          }
          description={
            activeTab === 'upcoming'
              ? acceptedExchanges.length > 0
                ? 'You have active swap connections! Book a session to start teaching or learning.'
                : 'Connect with a match on the Requests page and accept an invitation to unlock session bookings.'
              : 'Completed and cancelled sessions will be archived here.'
          }
          action={
            acceptedExchanges.length > 0 && activeTab === 'upcoming'
              ? {
                  label: 'Book Your First Session',
                  onClick: () => setBookModalOpen(true),
                }
              : undefined
          }
        />
      ) : (
        <>
          <div className="sessions-page__list">
            {sessions.map((session) => {
              const userReview = myReviews.find(
                (r) => (r.session?._id || r.session)?.toString() === session._id?.toString()
              );

              return (
                <SessionCard
                  key={session._id}
                  session={session}
                  currentUserId={user?._id}
                  onAction={handleAction}
                  onReviewClick={(sess) => {
                    setSelectedSessionForReview(sess);
                    setReviewModalOpen(true);
                  }}
                  userReview={userReview}
                />
              );
            })}
          </div>

          <div style={{ marginTop: '1.25rem', borderRadius: 'var(--radius-xl)', overflow: 'hidden', border: '1px solid var(--color-gray-200)' }}>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={setPage}
              disabled={loading}
              itemLabel="sessions"
            />
          </div>
        </>
      )}

      {/* Booking Modal */}
      <BookSessionModal
        isOpen={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        exchanges={acceptedExchanges}
        onBookingSuccess={() => {
          fetchSessions();
          setToast({ message: 'Session booked successfully!', type: 'success' });
        }}
      />

      {/* Review Modal */}
      <ReviewForm
        isOpen={reviewModalOpen}
        onClose={() => {
          setReviewModalOpen(false);
          setSelectedSessionForReview(null);
        }}
        session={selectedSessionForReview}
        currentUserId={user?._id}
        onReviewSubmitted={() => {
          fetchMyReviews();
          fetchSessions();
          setToast({
            message: 'Review submitted successfully! Thank you for your feedback.',
            type: 'success',
          });
        }}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};
