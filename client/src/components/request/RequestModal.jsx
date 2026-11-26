import React, { useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { Modal, Button, Toast } from '../common';

export const RequestModal = ({ isOpen, onClose, match, onSentSuccess }) => {
  if (!match) return null;

  const { user, sharedOffered, sharedWanted } = match;

  const [selectedOffered, setSelectedOffered] = useState(
    sharedOffered[0]?.skill?._id || ''
  );
  const [selectedWanted, setSelectedWanted] = useState(
    sharedWanted[0]?.skill?._id || ''
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedOffered || !selectedWanted) {
      setToast({ message: 'Please select both an offered skill and a wanted skill', type: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await axiosInstance.post('/requests', {
        receiverId: user._id,
        skillOffered: selectedOffered,
        skillWanted: selectedWanted,
        message,
      });

      if (res.data?.success) {
        if (onSentSuccess) onSentSuccess(user._id);
        onClose();
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to send exchange request',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title={`Swap Skills with ${user.name}`}>
        <form onSubmit={handleSubmit}>
          <p style={{ margin: '0 0 16px 0', fontSize: '0.9rem', color: '#6b7280' }}>
            Select the skills you want to exchange with <strong>{user.name}</strong>.
          </p>

          {/* Skill I Teach */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#166534', marginBottom: '6px' }}>
              Skill You Will Teach:
            </label>
            <select
              value={selectedOffered}
              onChange={(e) => setSelectedOffered(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                fontSize: '0.9rem',
              }}
              required
            >
              {sharedOffered.map((item) => (
                <option key={item.skill._id} value={item.skill._id}>
                  {item.skill.name} (Your Level: {item.yourLevel})
                </option>
              ))}
            </select>
          </div>

          {/* Skill I Want */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#1e40af', marginBottom: '6px' }}>
              Skill You Want From {user.name}:
            </label>
            <select
              value={selectedWanted}
              onChange={(e) => setSelectedWanted(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                fontSize: '0.9rem',
              }}
              required
            >
              {sharedWanted.map((item) => (
                <option key={item.skill._id} value={item.skill._id}>
                  {item.skill.name} (Their Level: {item.theirLevel})
                </option>
              ))}
            </select>
          </div>

          {/* Message */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
              Personal Introduction (Optional):
            </label>
            <textarea
              rows={3}
              maxLength={300}
              placeholder="Hi! I'd love to learn from you and share my experience..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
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
            <Button variant="primary" type="submit" loading={submitting}>
              Send Request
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
