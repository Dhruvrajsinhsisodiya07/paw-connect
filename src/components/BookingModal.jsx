/*
  BookingModal.jsx — Visit Request Popup Form
  Allows a logged-in user to request an appointment to meet a dog in person.
  Validates date/time slot and prevents duplicate active bookings.
*/
import React, { useEffect, useState } from 'react';
import { getTodayDateString } from '../utils/petHelpers';
import { validateBookingForm } from '../utils/validation';

function BookingModal({
  isOpen,
  pet,
  currentUser,
  existingBookings,
  onClose,
  onSubmitBooking,
}) {
  const todayStr = getTodayDateString();
  // Use the dog's configured visiting slots, or default slots for older records
  const availableSlots =
    pet && Array.isArray(pet.visitingTimeSlots) && pet.visitingTimeSlots.length > 0
      ? pet.visitingTimeSlots
      : ['10:00 AM - 12:00 PM', '04:00 PM - 06:00 PM'];

  const [formData, setFormData] = useState({
    date: todayStr,
    timeSlot: availableSlots[0] || '',
    message: '',
  });
  const [errors, setErrors] = useState({});

  // Reset form fields cleanly each time the modal opens for a dog
  useEffect(() => {
    if (isOpen && pet) {
      const slots =
        Array.isArray(pet.visitingTimeSlots) && pet.visitingTimeSlots.length > 0
          ? pet.visitingTimeSlots
          : ['10:00 AM - 12:00 PM', '04:00 PM - 06:00 PM'];
      setFormData({
        date: todayStr,
        timeSlot: slots[0] || '',
        message: '',
      });
      setErrors({});
    }
  }, [isOpen, pet, todayStr]);

  if (!isOpen || !pet || !currentUser) {
    return null;
  }

  // Generic input handler updates the changed field and clears old validation errors
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name] || errors.duplicate) {
      setErrors((prev) => ({ ...prev, [name]: '', duplicate: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateBookingForm(
      formData,
      existingBookings,
      pet.id,
      currentUser.id,
      todayStr
    );

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmitBooking({
      date: formData.date,
      timeSlot: formData.timeSlot,
      message: formData.message.trim(),
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Book a Visit with {pet.name}</h2>
            <p className="modal-subtitle">
              Preferred days: {(pet.visitingDays || []).join(', ')}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close booking modal"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          {/* Clarify that preloaded sample dogs record local demo bookings only */}
          {pet.isDemo && (
            <div className="demo-booking-notice">
              Sample listing: Submitting records a local demo visit request and does
              not confirm a real shelter appointment.
            </div>
          )}

          {errors.duplicate && (
            <div className="alert alert-error booking-inline-alert" role="alert">
              <span className="alert-text">{errors.duplicate}</span>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="booking-user" className="form-label">
                Your Name
              </label>
              {/* Auto-filled from logged-in user and set readOnly so it cannot be spoofed */}
              <input
                id="booking-user"
                type="text"
                value={currentUser.fullName}
                readOnly
                className="form-input input-readonly"
              />
            </div>

            <div className="form-group">
              <label htmlFor="booking-dog" className="form-label">
                Dog Name
              </label>
              <input
                id="booking-dog"
                type="text"
                value={pet.name}
                readOnly
                className="form-input input-readonly"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="booking-date" className="form-label">
                Preferred Visit Date <span className="required-star">*</span>
              </label>
              {/* min={todayStr} prevents selecting past dates in the browser calendar */}
              <input
                id="booking-date"
                name="date"
                type="date"
                min={todayStr}
                value={formData.date}
                onChange={handleChange}
                className={`form-input ${errors.date ? 'input-error' : ''}`}
              />
              {errors.date && <span className="field-error">{errors.date}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="booking-slot" className="form-label">
                Available Time Slot <span className="required-star">*</span>
              </label>
              <select
                id="booking-slot"
                name="timeSlot"
                value={formData.timeSlot}
                onChange={handleChange}
                className={`form-input ${errors.timeSlot ? 'input-error' : ''}`}
              >
                <option value="">Select a time slot</option>
                {availableSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
              {errors.timeSlot && (
                <span className="field-error">{errors.timeSlot}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="booking-message" className="form-label">
              Message for Caregiver (Optional)
            </label>
            <textarea
              id="booking-message"
              name="message"
              rows={3}
              placeholder="Introduce yourself or mention any questions about meeting the dog..."
              value={formData.message}
              onChange={handleChange}
              className="form-input form-textarea"
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Confirm Visit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BookingModal;
