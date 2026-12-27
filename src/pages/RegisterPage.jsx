/*
  RegisterPage.jsx — User Registration Page
  Handles controlled form inputs, dynamic circular profile image preview using FileReader
  (Base64 encoding), validation, and saving new users to localStorage ("users").
*/
import React, { useState } from 'react';
import PawIcon from '../components/PawIcon';
import { convertImageToBase64 } from '../utils/fileHelpers';
import { getFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { validateRegistrationForm } from '../utils/validation';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  mobile: '',
  profileImage: '',
};

function RegisterPage({ onNavigate, onShowAlert }) {
  // Stores all registration inputs in one controlled state object
  const [formData, setFormData] = useState(INITIAL_FORM);
  // Stores per-field validation error messages
  const [errors, setErrors] = useState({});
  // Stores image-specific errors (invalid file type or > 2 MB)
  const [imageError, setImageError] = useState('');

  // Updates the matching field in formData and clears its error message as the user types
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Convert uploaded profile photo to Base64 via FileReader for live circular preview & storage
  const handleImageUpload = async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }

    setImageError('');
    try {
      const base64Image = await convertImageToBase64(file);
      setFormData((prev) => ({ ...prev, profileImage: base64Image }));
      if (errors.profileImage) {
        setErrors((prev) => ({ ...prev, profileImage: '' }));
      }
    } catch (error) {
      setImageError(error.message);
    }
  };

  // Runs validation, checks duplicate emails, saves user to localStorage, and redirects to Login
  const handleSubmit = (event) => {
    event.preventDefault();

    const existingUsers = getFromStorage(STORAGE_KEYS.USERS, []);
    const validationErrors = validateRegistrationForm(formData, existingUsers);

    // Stop submission if any validation rule fails
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      onShowAlert('error', 'Please fix the highlighted fields to complete registration.');
      return;
    }

    const newUser = {
      id: Date.now().toString(), // Unique timestamp ID
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      mobile: formData.mobile.trim(),
      profileImage: formData.profileImage,
      createdAt: new Date().toISOString(),
    };

    // Append the new user to the existing users array without overwriting older accounts
    const isSaved = saveToStorage(STORAGE_KEYS.USERS, [...existingUsers, newUser]);
    if (!isSaved) {
      onShowAlert(
        'error',
        'Could not store your profile. Please choose a smaller image.'
      );
      return;
    }

    setFormData(INITIAL_FORM);
    setErrors({});
    onShowAlert(
      'success',
      'Welcome to PawConnect! Your account is ready — please log in.'
    );
    onNavigate('login');
  };

  return (
    <section className="page auth-page">
      <div className="auth-card auth-card-wide">
        <div className="card-header">
          <span className="auth-eyebrow">
            <PawIcon size={14} /> Join the Community
          </span>
          <h1 className="page-title">Create Your PawConnect Profile</h1>
          <p className="page-subtitle">
            Register to post pets for adoption, report lost pets, and connect with
            kindhearted pet lovers.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {/* Live circular preview updates immediately once Base64 image is ready */}
          <div className="avatar-upload-section">
            <div className="avatar-preview-wrapper">
              {formData.profileImage ? (
                <img
                  src={formData.profileImage}
                  alt="Profile preview"
                  className="avatar-preview-img"
                />
              ) : (
                <div className="avatar-placeholder">
                  <PawIcon size={24} />
                  <span>Preview</span>
                </div>
              )}
            </div>

            <div className="avatar-upload-controls">
              <label htmlFor="profile-image-input" className="btn btn-outline upload-label">
                {formData.profileImage ? 'Change Profile Photo' : 'Upload Profile Photo'}
              </label>
              <input
                id="profile-image-input"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="file-input-hidden"
              />
              <span className="helper-text">
                Live circular preview • Stored securely as Base64 (max 2 MB)
              </span>
              {(imageError || errors.profileImage) && (
                <span className="field-error">{imageError || errors.profileImage}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="reg-fullName" className="form-label">
                Full Name <span className="required-star">*</span>
              </label>
              <input
                id="reg-fullName"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                className={`form-input ${errors.fullName ? 'input-error' : ''}`}
              />
              {errors.fullName && <span className="field-error">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="reg-mobile" className="form-label">
                Mobile Number <span className="required-star">*</span>
              </label>
              <input
                id="reg-mobile"
                name="mobile"
                type="tel"
                maxLength={10}
                placeholder="10-digit mobile (e.g. 9876543210)"
                value={formData.mobile}
                onChange={handleChange}
                className={`form-input ${errors.mobile ? 'input-error' : ''}`}
              />
              {errors.mobile && <span className="field-error">{errors.mobile}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reg-email" className="form-label">
              Email Address <span className="required-star">*</span>
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              className={`form-input ${errors.email ? 'input-error' : ''}`}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="reg-password" className="form-label">
                Password <span className="required-star">*</span>
              </label>
              <input
                id="reg-password"
                name="password"
                type="password"
                placeholder="Minimum 6 characters"
                value={formData.password}
                onChange={handleChange}
                className={`form-input ${errors.password ? 'input-error' : ''}`}
              />
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirmPassword" className="form-label">
                Confirm Password <span className="required-star">*</span>
              </label>
              <input
                id="reg-confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`form-input ${errors.confirmPassword ? 'input-error' : ''}`}
              />
              {errors.confirmPassword && (
                <span className="field-error">{errors.confirmPassword}</span>
              )}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Create PawConnect Account
          </button>
        </form>

        <p className="auth-switch">
          Already registered?{' '}
          <button
            type="button"
            className="text-link"
            onClick={() => onNavigate('login')}
          >
            Sign in here
          </button>
        </p>
      </div>
    </section>
  );
}

export default RegisterPage;
