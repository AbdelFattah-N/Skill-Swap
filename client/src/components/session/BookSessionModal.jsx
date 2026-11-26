import React, { useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { Modal, Button, Toast } from '../common';

export const BookSessionModal = ({ isOpen, onClose, exchanges, onBookingSuccess }) => {
  if (!isOpen) return null;

  const [exchangeRequestId, setExchangeRequestId] = useState(
    exchanges?.[0]?._id || ''
  );
  const [scheduledAt, setScheduledAt] = useState('');
  const [duration, setDuration] = useState('60');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!exchangeRequestId) {
      setToast({ message: 'Please select an active exchange', type: 'error' });
      return;
    }

    if (!scheduledAt) {
      setToast({ message: 'Please specify the scheduled date and time', type: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await axiosInstance.post('/sessions', {
        exchangeRequestId,
        scheduledAt: new Date(scheduledAt).toISOString(),
        duration: parseInt(duration, 10),
        notes,
      });

      if (res.data?.success) {
        if (onBookingSuccess) onBookingSuccess();
        onClose();
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to book session',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Schedule a Learning Session">
        <form onSubmit={handleSubmit}>
          <p style={{ margin: '0 0 16px 0', fontSize: '0.9rem', color: '#6b7280' }}>
            Book a dedicated time slot for your skill exchange. You will teach your skill in this session.
          </p>

          {/* Exchange selection */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
              Select Active Exchange Partner:
            </label>
            <select
              value={exchangeRequestId}
              onChange={(e) => setExchangeRequestId(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                fontSize: '0.9rem',
              }}
              required
            >
              {exchanges && exchanges.length > 0 ? (
                exchanges.map((ex) => (
                  <option key={ex._id} value={ex._id}>
                    With {ex.otherUser?.name || 'Partner'} — Teaching: {ex.myTeachingSkill?.name || 'Skill'}
                  </option>
                ))
              ) : (
                <option value="">No accepted exchanges found</option>
              )}
            </select>
          </div>

          {/* Date & Time */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
              Date & Time:
            </label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                fontSize: '0.9rem',
                boxSizing: 'border-box',
              }}
              required
            />
          </div>

          {/* Duration */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
              Duration:
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                fontSize: '0.9rem',
              }}
            >
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">60 minutes (1 hour)</option>
              <option value="90">90 minutes (1.5 hours)</option>
              <option value="120">120 minutes (2 hours)</option>
            </select>
          </div>

          {/* Notes */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
              Lesson Agenda / Notes:
            </label>
            <textarea
              rows={3}
              maxLength={1000}
              placeholder="e.g. Intro to basic syntax, exercises, setup environment..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                fontSize: '0.9rem',
                fontFamily: 'inherit',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <Button variant="secondary" onClick={onClose} type="button">
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={submitting} disabled={!exchanges?.length}>
              Book Session
            </Button>
          </div>
        </form>
      </Modal>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
};
