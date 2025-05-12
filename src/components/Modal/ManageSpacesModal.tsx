import React from 'react';
import '../../styles/components/Modal.css';

interface ManageSpacesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function ManageSpacesModal({ isOpen, onClose }: ManageSpacesModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className={`modal-overlay ${isOpen ? 'visible' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-content">
        <div className="modal-header">
          <h3>Manage Spaces</h3>
          <button className="close-modal-btn" onClick={onClose}>×</button>
        </div>
        <div>
          <p>Space management UI will go here. For now, this is a placeholder.</p>
          <button
            className="w-full mt-4 font-semibold py-2 px-4 rounded-lg transition-colors"
            style={{
              backgroundColor: 'var(--accent-blue)',
              color: 'var(--text-accent)'
            }}
          >
            Add New Space
          </button>
        </div>
      </div>
    </div>
  );
}

export default ManageSpacesModal;
