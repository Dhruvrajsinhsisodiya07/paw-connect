/*
  ConfirmModal.jsx — Reusable Delete Confirmation Dialog
  Asks the user to confirm before permanently removing a dog listing.
*/
import React from 'react';

function ConfirmModal({ isOpen, pet, onCancel, onConfirm }) {
  // Only render the modal when open and a valid pet object is selected
  if (!isOpen || !pet) {
    return null;
  }

  return (
    <div className="modal-backdrop" onClick={onCancel} role="dialog" aria-modal="true">
      {/* stopPropagation prevents clicks inside the dialog box from triggering the backdrop's onCancel */}
      <div className="modal-card modal-card-sm" onClick={(event) => event.stopPropagation()}>
        <div className="confirm-body">
          <div className="confirm-icon" aria-hidden="true">
            !
          </div>
          <h2 className="modal-title">Remove Pet Listing?</h2>
          <p className="confirm-message">
            Are you sure you want to remove <strong>{pet.name}</strong> from PawConnect?
            This action cannot be undone.
          </p>

          <div className="confirm-preview">
            {pet.image && (
              <img src={pet.image} alt={pet.name} className="confirm-pet-thumb" />
            )}
            <div className="confirm-preview-meta">
              <span className="confirm-preview-name">{pet.name}</span>
              {/* Hide mobile number on demo listings so no private/fake contact info is shown */}
              <span className="confirm-preview-sub">
                {pet.isDemo || !pet.mobile
                  ? `${pet.breed || 'Sample Listing'} • Area ${pet.pincode}`
                  : `+91 ${pet.mobile} • Area ${pet.pincode}`}
              </span>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Keep Listing
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            Yes, Remove
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
