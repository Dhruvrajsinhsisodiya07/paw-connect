/*
  Alert.jsx — Reusable Notification Banner Component
  Displays success, error, or info messages passed from App state.
*/
import React from 'react';

function Alert({ alert, onClose }) {
  // Render nothing if there is no active alert message
  if (!alert || !alert.message) {
    return null;
  }

  const type = alert.type || 'info';

  return (
    <div className={`alert alert-${type}`} role="alert">
      <div className="alert-content">
        <span className="alert-badge" aria-hidden="true">
          {type === 'success' ? '✓' : type === 'error' ? '!' : 'i'}
        </span>
        <span className="alert-text">{alert.message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          className="alert-close"
          onClick={onClose}
          aria-label="Close message"
        >
          ×
        </button>
      )}
    </div>
  );
}

export default Alert;
