import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../context/SocketContext';
import { SessionCard } from '../components/session/SessionCard';
import { BookSessionModal } from '../components/session/BookSessionModal';
import { ReviewForm } from '../components/review/ReviewForm';
import { Spinner, Toast, Button, CardSkeleton } from '../components/common';

export const Sessions = () => {
  const { user } = useAuth();
  const { socket } = useSocket();

  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' or 'past'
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
      const res = await axiosInstance.get(endpoint);
      if (res.data?.success) {
        setSessions(res.data.data.sessions);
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
          myTeachingSkill: r.skillWanted, // For received request, current user teaches what sender wanted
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
  }, [activeTab]);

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
    <div style={{ maxWidth: '940px', margin: '30px auto', padding: '0 20px' }}>
      {/* Title & Action Bar */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 6px 0', color: '#111827' }}>
              Skill Swap Sessions
            </h1>
            <p style={{ margin: 0, color: '#6b7280', fontSize: '0.95rem' }}>
              Schedule, manage, and complete your 1-on-1 skill exchange sessions.
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => setBookModalOpen(true)}
            disabled={acceptedExchanges.length === 0}
          >
            + Book New Session
          </Button>
        </div>

        {/* Tab Buttons */}
        <div style={{ display: 'flex', borderBottom: '2px solid #e5e7eb' }}>
          <button
            onClick={() => setActiveTab('upcoming')}
            style={{
              padding: '10px 24px',
              border: 'none',
              backgroundColor: 'transparent',
              fontSize: '1rem',
              fontWeight: 600,
              cursor: 'pointer',
              color: activeTab === 'upcoming' ? '#2563eb' : '#6b7280',
              borderBottom: activeTab === 'upcoming' ? '3px solid #2563eb' : 'none',
              marginBottom: '-2px',
            }}
          >
            Upcoming & Pending
          </button>
          <button
            onClick={() => setActiveTab('past')}
            style={{
              padding: '10px 24px',
              border: 'none',
              backgroundColor: 'transparent',
              fontSize: '1rem',
              fontWeight: 600,
              cursor: 'pointer',
              color: activeTab === 'past' ? '#2563eb' : '#6b7280',
              borderBottom: activeTab === 'past' ? '3px solid #2563eb' : 'none',
              marginBottom: '-2px',
            }}
          >
            Past & Completed
          </button>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : sessions.length === 0 ? (
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            padding: '48px 24px',
            textAlign: 'center',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📅</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#1f2937', margin: '0 0 6px 0' }}>
            {activeTab === 'upcoming'
              ? 'No upcoming sessions scheduled'
              : 'No past sessions on record'}
          </h3>
          <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '20px' }}>
            {activeTab === 'upcoming'
              ? acceptedExchanges.length > 0
                ? 'You have active swap connections! Book a session to start teaching or learning.'
                : 'Connect with a match on the Requests page and accept an invitation to unlock session bookings.'
              : 'Completed and cancelled sessions will be archived here.'}
          </p>
          {acceptedExchanges.length > 0 && activeTab === 'upcoming' && (
            <Button variant="primary" onClick={() => setBookModalOpen(true)}>
              Book Your First Session
            </Button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
