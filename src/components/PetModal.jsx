/*
  PetModal.jsx — Reusable Add / Edit Dog Modal
  Used on both PetsPage and DogDetailsPage to create new dog listings
  or update existing ones (including multiple photos and visiting schedules).
*/
import React, { useEffect, useState } from 'react';
import { convertImageToBase64 } from '../utils/fileHelpers';
import {
  ADOPTION_STATUSES,
  normalizePet,
  VACCINATION_OPTIONS,
  VISITING_DAYS,
  VISITING_TIME_SLOTS,
} from '../utils/petHelpers';
import { validatePetForm } from '../utils/validation';
import PawIcon from './PawIcon';

// Factory function builds a clean empty form object with optional pre-filled user mobile
const createEmptyPet = (defaultMobile = '') => ({
  name: '',
  breed: '',
  age: '',
  gender: 'Male',
  healthCondition: '',
  vaccinationStatus: 'Fully Vaccinated',
  personality: '',
  rescueStory: '',
  adoptionStatus: 'Available for Adoption',
  location: '',
  mobile: defaultMobile,
  pincode: '',
  category: 'adoption',
  visitingDays: ['Saturday', 'Sunday'],
  visitingTimeSlots: ['10:00 AM - 12:00 PM', '04:00 PM - 06:00 PM'],
  image: '',
  extraImages: [],
});

function PetModal({ isOpen, mode, initialPet, defaultMobile, onClose, onSave }) {
  const [formData, setFormData] = useState(() => createEmptyPet(defaultMobile));
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState('');

  // When the modal opens, pre-fill existing pet data in 'edit' mode or reset in 'add' mode
  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && initialPet) {
        const normalized = normalizePet(initialPet);
        // Separate secondary gallery photos from the main cover photo
        const extras = (normalized.images || []).filter(
          (img) => img !== normalized.image
        );
        setFormData({
          name: normalized.name || '',
          breed: initialPet.breed || '',
          age: initialPet.age || '',
          gender: initialPet.gender || 'Male',
          healthCondition: initialPet.healthCondition || '',
          vaccinationStatus: initialPet.vaccinationStatus || 'Fully Vaccinated',
          personality: initialPet.personality || '',
          rescueStory: initialPet.rescueStory || '',
          adoptionStatus: normalized.adoptionStatus || 'Available for Adoption',
          location: initialPet.location || '',
          mobile: normalized.mobile || '',
          pincode: normalized.pincode || '',
          category: normalized.category || 'adoption',
          visitingDays: normalized.visitingDays || ['Saturday', 'Sunday'],
          visitingTimeSlots: normalized.visitingTimeSlots || [
            '10:00 AM - 12:00 PM',
            '04:00 PM - 06:00 PM',
          ],
          image: normalized.image || '',
          extraImages: extras,
        });
      } else {
        setFormData(createEmptyPet(defaultMobile));
      }
      setErrors({});
      setImageError('');
    }
  }, [isOpen, mode, initialPet, defaultMobile]);

  if (!isOpen) {
    return null;
  }

  // Updates any text/select field by its `name` attribute and clears its error
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Toggles an item inside an array field (used for visitingDays and visitingTimeSlots chips)
  const toggleSelection = (field, item) => {
    setFormData((prev) => {
      const current = prev[field] || [];
      const exists = current.includes(item);
      // Remove if already selected, otherwise append to array
      const next = exists ? current.filter((v) => v !== item) : [...current, item];
      return { ...prev, [field]: next };
    });
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  // Converts the main dog photograph into Base64 for localStorage persistence
  const handleMainImageUpload = async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }

    setImageError('');
    try {
      const base64Image = await convertImageToBase64(file);
      setFormData((prev) => ({ ...prev, image: base64Image }));
      if (errors.image) {
        setErrors((prev) => ({ ...prev, image: '' }));
      }
    } catch (error) {
      setImageError(error.message);
    }
  };

  // Converts up to 3 additional gallery photographs into Base64 using Promise.all
  const handleExtraImagesUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) {
      return;
    }

    setImageError('');
    const remainingSlots = Math.max(0, 3 - formData.extraImages.length);
    if (remainingSlots === 0) {
      setImageError('You can add up to 3 additional photographs.');
      return;
    }

    try {
      const selectedFiles = files.slice(0, remainingSlots);
      const converted = await Promise.all(
        selectedFiles.map((file) => convertImageToBase64(file))
      );
      setFormData((prev) => ({
        ...prev,
        extraImages: [...prev.extraImages, ...converted],
      }));
    } catch (error) {
      setImageError(error.message);
    } finally {
      // Clear file input so the user can pick another file right away if needed
      event.target.value = '';
    }
  };

  const removeExtraImage = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      extraImages: prev.extraImages.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  // Validate all fields before sending the cleaned dog data to the parent component
  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validatePetForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const images = [formData.image, ...formData.extraImages].filter(Boolean);

    onSave({
      name: formData.name.trim(),
      breed: formData.breed.trim(),
      age: formData.age.trim(),
      gender: formData.gender,
      healthCondition: formData.healthCondition.trim(),
      vaccinationStatus: formData.vaccinationStatus,
      personality: formData.personality.trim(),
      rescueStory: formData.rescueStory.trim(),
      adoptionStatus: formData.adoptionStatus,
      location: formData.location.trim(),
      mobile: formData.mobile.trim(),
      pincode: formData.pincode.trim(),
      category: formData.category,
      visitingDays: formData.visitingDays,
      visitingTimeSlots: formData.visitingTimeSlots,
      image: formData.image,
      images,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card modal-card-lg" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">
              {mode === 'edit' ? 'Edit Dog Listing' : 'Post a Dog'}
            </h2>
            <p className="modal-subtitle">
              {mode === 'edit'
                ? 'Update health, story, adoption status, and visiting slots.'
                : 'Share photos, personality, health info, and visiting slots.'}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          <div className="form-row">
            <div className="category-toggle-group">
              <span className="form-label">Listing Type</span>
              <div className="category-pills">
                <button
                  type="button"
                  className={`category-pill ${
                    formData.category === 'adoption' ? 'active-adoption' : ''
                  }`}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, category: 'adoption' }))
                  }
                >
                  For Adoption
                </button>
                <button
                  type="button"
                  className={`category-pill ${
                    formData.category === 'lost' ? 'active-lost' : ''
                  }`}
                  onClick={() => setFormData((prev) => ({ ...prev, category: 'lost' }))}
                >
                  Lost Pet
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="pet-adoptionStatus" className="form-label">
                Adoption Status
              </label>
              <select
                id="pet-adoptionStatus"
                name="adoptionStatus"
                value={formData.adoptionStatus}
                onChange={handleChange}
                className="form-input"
              >
                {ADOPTION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pet-upload-box">
            <div className="pet-preview-frame">
              {formData.image ? (
                <img
                  src={formData.image}
                  alt="Dog preview"
                  className="pet-preview-img"
                />
              ) : (
                <div className="pet-preview-placeholder">
                  <PawIcon size={26} />
                  <span>Main Photo</span>
                </div>
              )}
            </div>
            <div className="avatar-upload-controls">
              <div className="upload-btn-row">
                <label
                  htmlFor="pet-image-input"
                  className="btn btn-outline btn-sm upload-label"
                >
                  {formData.image ? 'Change Main Photo' : 'Upload Main Photo'}
                </label>
                <input
                  id="pet-image-input"
                  type="file"
                  accept="image/*"
                  onChange={handleMainImageUpload}
                  className="file-input-hidden"
                />

                <label
                  htmlFor="pet-extra-images-input"
                  className="btn btn-teal-outline btn-sm upload-label"
                >
                  + Add More Photos ({formData.extraImages.length}/3)
                </label>
                <input
                  id="pet-extra-images-input"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleExtraImagesUpload}
                  className="file-input-hidden"
                />
              </div>
              <span className="helper-text">JPG, PNG or WEBP (max 2 MB each)</span>
              {(imageError || errors.image) && (
                <span className="field-error">{imageError || errors.image}</span>
              )}
              {formData.extraImages.length > 0 && (
                <div className="extra-thumbs-row">
                  {formData.extraImages.map((imgSrc, idx) => (
                    <div key={idx} className="extra-thumb-item">
                      <img src={imgSrc} alt={`Extra ${idx + 1}`} className="extra-thumb-img" />
                      <button
                        type="button"
                        className="extra-thumb-remove"
                        onClick={() => removeExtraImage(idx)}
                        aria-label={`Remove photo ${idx + 1}`}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="pet-name" className="form-label">
                Dog Name <span className="required-star">*</span>
              </label>
              <input
                id="pet-name"
                name="name"
                type="text"
                placeholder="e.g. Bruno, Bella, Milo"
                value={formData.name}
                onChange={handleChange}
                className={`form-input ${errors.name ? 'input-error' : ''}`}
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="pet-breed" className="form-label">
                Breed <span className="required-star">*</span>
              </label>
              <input
                id="pet-breed"
                name="breed"
                type="text"
                placeholder="e.g. Labrador, Indie, Beagle"
                value={formData.breed}
                onChange={handleChange}
                className={`form-input ${errors.breed ? 'input-error' : ''}`}
              />
              {errors.breed && <span className="field-error">{errors.breed}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="pet-age" className="form-label">
                Age <span className="required-star">*</span>
              </label>
              <input
                id="pet-age"
                name="age"
                type="text"
                placeholder="e.g. 2 years, 8 months"
                value={formData.age}
                onChange={handleChange}
                className={`form-input ${errors.age ? 'input-error' : ''}`}
              />
              {errors.age && <span className="field-error">{errors.age}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="pet-gender" className="form-label">
                Gender <span className="required-star">*</span>
              </label>
              <select
                id="pet-gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={`form-input ${errors.gender ? 'input-error' : ''}`}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              {errors.gender && <span className="field-error">{errors.gender}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="pet-healthCondition" className="form-label">
                Health Condition <span className="required-star">*</span>
              </label>
              <input
                id="pet-healthCondition"
                name="healthCondition"
                type="text"
                placeholder="e.g. Healthy, dewormed, energetic"
                value={formData.healthCondition}
                onChange={handleChange}
                className={`form-input ${errors.healthCondition ? 'input-error' : ''}`}
              />
              {errors.healthCondition && (
                <span className="field-error">{errors.healthCondition}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="pet-vaccinationStatus" className="form-label">
                Vaccination Status <span className="required-star">*</span>
              </label>
              <select
                id="pet-vaccinationStatus"
                name="vaccinationStatus"
                value={formData.vaccinationStatus}
                onChange={handleChange}
                className={`form-input ${errors.vaccinationStatus ? 'input-error' : ''}`}
              >
                {VACCINATION_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.vaccinationStatus && (
                <span className="field-error">{errors.vaccinationStatus}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="pet-personality" className="form-label">
              Personality &amp; Behaviour <span className="required-star">*</span>
            </label>
            <textarea
              id="pet-personality"
              name="personality"
              rows={2}
              placeholder="Describe temperament, friendliness with kids or pets, energy level..."
              value={formData.personality}
              onChange={handleChange}
              className={`form-input form-textarea ${errors.personality ? 'input-error' : ''}`}
            />
            {errors.personality && (
              <span className="field-error">{errors.personality}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="pet-rescueStory" className="form-label">
              Rescue Story / Description <span className="required-star">*</span>
            </label>
            <textarea
              id="pet-rescueStory"
              name="rescueStory"
              rows={2}
              placeholder="Share how this dog was rescued or why they need a loving home..."
              value={formData.rescueStory}
              onChange={handleChange}
              className={`form-input form-textarea ${errors.rescueStory ? 'input-error' : ''}`}
            />
            {errors.rescueStory && (
              <span className="field-error">{errors.rescueStory}</span>
            )}
          </div>

          <div className="form-row-three">
            <div className="form-group">
              <label htmlFor="pet-location" className="form-label">
                Location <span className="required-star">*</span>
              </label>
              <input
                id="pet-location"
                name="location"
                type="text"
                placeholder="e.g. Navrangpura, Ahmedabad"
                value={formData.location}
                onChange={handleChange}
                className={`form-input ${errors.location ? 'input-error' : ''}`}
              />
              {errors.location && <span className="field-error">{errors.location}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="pet-pincode" className="form-label">
                Pincode <span className="required-star">*</span>
              </label>
              <input
                id="pet-pincode"
                name="pincode"
                type="text"
                maxLength={6}
                placeholder="6-digit pincode"
                value={formData.pincode}
                onChange={handleChange}
                className={`form-input ${errors.pincode ? 'input-error' : ''}`}
              />
              {errors.pincode && <span className="field-error">{errors.pincode}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="pet-mobile" className="form-label">
                Owner Mobile <span className="required-star">*</span>
              </label>
              <input
                id="pet-mobile"
                name="mobile"
                type="tel"
                maxLength={10}
                placeholder="10-digit mobile"
                value={formData.mobile}
                onChange={handleChange}
                className={`form-input ${errors.mobile ? 'input-error' : ''}`}
              />
              {errors.mobile && <span className="field-error">{errors.mobile}</span>}
            </div>
          </div>

          <div className="form-group">
            <span className="form-label">
              Available Visiting Days <span className="required-star">*</span>
            </span>
            <div className="chip-selector-group">
              {VISITING_DAYS.map((day) => {
                const selected = formData.visitingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    className={`select-chip ${selected ? 'selected' : ''}`}
                    onClick={() => toggleSelection('visitingDays', day)}
                  >
                    {day.slice(0, 3)}
                  </button>
                );
              })}
            </div>
            {errors.visitingDays && (
              <span className="field-error">{errors.visitingDays}</span>
            )}
          </div>

          <div className="form-group">
            <span className="form-label">
              Available Time Slots <span className="required-star">*</span>
            </span>
            <div className="chip-selector-group">
              {VISITING_TIME_SLOTS.map((slot) => {
                const selected = formData.visitingTimeSlots.includes(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    className={`select-chip ${selected ? 'selected-teal' : ''}`}
                    onClick={() => toggleSelection('visitingTimeSlots', slot)}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
            {errors.visitingTimeSlots && (
              <span className="field-error">{errors.visitingTimeSlots}</span>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {mode === 'edit' ? 'Save Changes' : 'Publish Dog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PetModal;
