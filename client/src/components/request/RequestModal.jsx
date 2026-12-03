import React, { useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { Modal, Button, Toast, Select, Textarea } from '../common';
import './RequestModal.css';

export const RequestModal = ({ isOpen, onClose, match, onSentSuccess }) => {
  const [selectedOffered, setSelectedOffered] = useState(
    match?.sharedOffered?.[0]?.skill?._id || ''
  );
  const [selectedWanted, setSelectedWanted] = useState(
    match?.sharedWanted?.[0]?.skill?._id || ''
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  if (!match) return null;

  const { user, sharedOffered, sharedWanted } = match;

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
        <form onSubmit={handleSubmit} className="request-modal-form">
          <p className="request-modal__intro">
            Select the skills you want to exchange with <strong className="request-modal__partner-name">{user.name}</strong>.
          </p>

          {/* Skill I Teach */}
          <div>
            <Select
              id="skill-teach"
              label="Skill You Will Teach"
              value={selectedOffered}
              onChange={(e) => setSelectedOffered(e.target.value)}
              required
            >
              {sharedOffered.map((item) => (
                <option key={item.skill._id} value={item.skill._id}>
                  {item.skill.name} (Your Level: {item.yourLevel})
                </option>
              ))}
            </Select>
          </div>

          {/* Skill I Want */}
          <div>
            <Select
              id="skill-want"
              label={`Skill You Want From ${user.name}`}
              value={selectedWanted}
              onChange={(e) => setSelectedWanted(e.target.value)}
              required
            >
              {sharedWanted.map((item) => (
                <option key={item.skill._id} value={item.skill._id}>
                  {item.skill.name} (Their Level: {item.theirLevel})
                </option>
              ))}
            </Select>
          </div>

          {/* Message */}
          <div>
            <Textarea
              id="request-message"
              label="Personal Introduction (Optional)"
              rows={3}
              maxLength={300}
              placeholder="Hi! I'd love to learn from you and share my experience..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div className="request-modal__actions">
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
