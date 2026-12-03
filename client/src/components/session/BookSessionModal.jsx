import React, { useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { Modal, Button, Toast, Select, Input, Textarea } from '../common';
import './BookSessionModal.css';

export const BookSessionModal = ({ isOpen, onClose, exchanges, onBookingSuccess }) => {
  const [exchangeRequestId, setExchangeRequestId] = useState(
    exchanges?.[0]?._id || ''
  );
  const [scheduledAt, setScheduledAt] = useState('');
  const [duration, setDuration] = useState('60');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  if (!isOpen) return null;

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
        <form onSubmit={handleSubmit} className="book-session-modal-form">
          <p className="book-session-modal__intro">
            Book a dedicated time slot for your skill exchange. You will teach your skill in this session.
          </p>

          {/* Exchange selection */}
          <div>
            <Select
              id="exchange-select"
              label="Select Active Exchange Partner"
              value={exchangeRequestId}
              onChange={(e) => setExchangeRequestId(e.target.value)}
              required
            >
              {exchanges && exchanges.length > 0 ? (
                exchanges.map((ex) => (
                  <option key={ex._id} value={ex._id}>
                    You will teach {ex.myTeachingSkill?.name || 'Skill'} to {ex.otherUser?.name || 'Partner'}
                  </option>
                ))
              ) : (
                <option value="">No accepted exchanges found</option>
              )}
            </Select>
          </div>

          {/* Date & Time */}
          <div>
            <Input
              id="scheduled-at"
              type="datetime-local"
              label="Date & Time"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              required
            />
          </div>

          {/* Duration */}
          <div>
            <Select
              id="session-duration"
              label="Duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            >
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">60 minutes (1 hour)</option>
              <option value="90">90 minutes (1.5 hours)</option>
              <option value="120">120 minutes (2 hours)</option>
            </Select>
          </div>

          {/* Notes */}
          <div>
            <Textarea
              id="session-notes"
              label="Lesson Agenda / Notes"
              rows={3}
              maxLength={1000}
              placeholder="e.g. Intro to basic syntax, exercises, setup environment..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="book-session-modal__actions">
            <Button variant="secondary" onClick={onClose} type="button">
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              loading={submitting}
              disabled={!exchanges?.length}
            >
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
