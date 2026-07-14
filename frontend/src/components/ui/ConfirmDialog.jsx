import React from 'react';
import './ConfirmDialog.css';
import { AlertTriangle, X } from 'lucide-react';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="confirm-dialog-content">
        <button className="close-btn" onClick={onClose}>
          <X size={20} />
        </button>
        <div className="confirm-icon">
          <AlertTriangle size={32} color="var(--danger)" />
        </div>
        <h3 className="confirm-title">{title}</h3>
        <p className="confirm-message">{message}</p>
        
        <div className="confirm-actions">
          <button className="btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-danger" onClick={() => {
            onConfirm();
            onClose();
          }}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
