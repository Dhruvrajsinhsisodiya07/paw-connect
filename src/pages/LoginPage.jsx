/*
  LoginPage.jsx — User Login Page
  Validates email & password format, checks credentials against registered users
  in localStorage ("users"), and saves the active session under "currentUser".
*/
import React, { useState } from 'react';
import PawIcon from '../components/PawIcon';
import { getFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { validateLoginForm } from '../utils/validation';

function LoginPage({ onLoginSuccess, onNavigate, onShowAlert }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    // First validate basic format (non-empty, valid email, min 6 chars)
    const validationErrors = validateLoginForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      onShowAlert('error', 'Please enter valid login credentials.');
      return;
    }

    // Look up matching user inside localStorage ("users")
    const users = getFromStorage(STORAGE_KEYS.USERS, []);
    const matchedUser = users.find(
      (user) =>
        user.email.toLowerCase() === formData.email.trim().toLowerCase() &&
        user.password === formData.password
    );

    if (!matchedUser) {
      onShowAlert('error', 'Invalid email or password. Please check and try again.');
      return;
    }

    // Persist logged-in user session in localStorage and update App state
    saveToStorage(STORAGE_KEYS.CURRENT_USER, matchedUser);
    onLoginSuccess(matchedUser);
  };

  return (
    <section className="page auth-page">
      <div className="auth-card">
        <div className="card-header">
          <span className="auth-eyebrow">
            <PawIcon size={14} /> Member Sign In
          </span>
          <h1 className="page-title">Welcome Back</h1>
          <p className="page-subtitle">
            Sign in to view your profile dashboard and manage pet listings.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email Address <span className="required-star">*</span>
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              className={`form-input ${errors.email ? 'input-error' : ''}`}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Password <span className="required-star">*</span>
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              className={`form-input ${errors.password ? 'input-error' : ''}`}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Sign In to PawConnect
          </button>
        </form>

        <p className="auth-switch">
          New to PawConnect?{' '}
          <button
            type="button"
            className="text-link"
            onClick={() => onNavigate('register')}
          >
            Create a free profile
          </button>
        </p>
      </div>
    </section>
  );
}

export default LoginPage;
