import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { AlertTriangle, Info } from 'lucide-react';
import './ConfirmDialog.css';

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false,
}) => {
  const dialogDescription = message || description || 'This action cannot be undone.';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="confirm-dialog">
        <div className="confirm-dialog__body">
          <div
            className={`confirm-dialog__icon ${
              variant === 'danger'
                ? 'confirm-dialog__icon--danger'
                : 'confirm-dialog__icon--primary'
            }`}
          >
            {variant === 'danger' ? (
              <AlertTriangle style={{ width: '1.25rem', height: '1.25rem' }} aria-hidden="true" />
            ) : (
              <Info style={{ width: '1.25rem', height: '1.25rem' }} aria-hidden="true" />
            )}
          </div>
          <p className="confirm-dialog__message">
            {dialogDescription}
          </p>
        </div>

        <div className="confirm-dialog__actions">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            {cancelText}
          </Button>
          <Button
            variant={variant}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
