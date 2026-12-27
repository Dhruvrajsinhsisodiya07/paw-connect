/*
  validation.js — Form Validation Rules
  Keeping validation functions in one separate file keeps UI components clean
  and makes rules easy to test and explain.
*/

// Regular expression for basic email format: text@domain.extension
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Indian mobile numbers have 10 digits and start with 6, 7, 8, or 9
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

// Indian pincodes have 6 digits and cannot start with 0
const INDIAN_PINCODE_REGEX = /^[1-9]\d{5}$/;

export function validateEmail(email) {
  return EMAIL_REGEX.test(email.trim());
}

export function validateIndianMobile(mobile) {
  return INDIAN_MOBILE_REGEX.test(mobile.trim());
}

export function validatePincode(pincode) {
  return INDIAN_PINCODE_REGEX.test(pincode.trim());
}

/**
 * Validates all user registration fields and checks whether the email is already used.
 * Returns an errors object: empty {} means valid; otherwise keys map to error messages.
 */
export function validateRegistrationForm(values, existingUsers = []) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  // Convert email to lowercase so "User@Mail.com" and "user@mail.com" are treated as the same
  const normalizedEmail = values.email.trim().toLowerCase();
  if (!normalizedEmail) {
    errors.email = 'Email address is required.';
  } else if (!validateEmail(normalizedEmail)) {
    errors.email = 'Please enter a valid email address.';
  } else if (existingUsers.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    // .some() returns true if any registered user already uses this email
    errors.email = 'An account with this email is already registered.';
  }

  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters long.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!values.mobile.trim()) {
    errors.mobile = 'Mobile number is required.';
  } else if (!validateIndianMobile(values.mobile)) {
    errors.mobile = 'Enter a valid 10-digit Indian mobile number (starts with 6-9).';
  }

  if (!values.profileImage) {
    errors.profileImage = 'Please upload a profile photo.';
  }

  return errors;
}

/**
 * Validates login email and password format before checking against stored users.
 */
export function validateLoginForm(values) {
  const errors = {};

  if (!values.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!validateEmail(values.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
}

/**
 * Validates all dog profile fields inside the Add/Edit Pet modal.
 */
export function validatePetForm(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = 'Dog name is required.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Dog name must be at least 2 characters.';
  }

  if (!values.breed.trim()) {
    errors.breed = 'Breed is required.';
  }

  if (!values.age.trim()) {
    errors.age = 'Age is required (e.g. 2 years, 6 months).';
  }

  if (!values.gender) {
    errors.gender = 'Please select gender.';
  }

  if (!values.healthCondition.trim()) {
    errors.healthCondition = 'Health condition is required.';
  }

  if (!values.vaccinationStatus) {
    errors.vaccinationStatus = 'Vaccination status is required.';
  }

  if (!values.personality.trim()) {
    errors.personality = 'Personality and behaviour notes are required.';
  }

  if (!values.rescueStory.trim()) {
    errors.rescueStory = 'Rescue story or description is required.';
  }

  if (!values.location.trim()) {
    errors.location = 'Location is required.';
  }

  if (!values.mobile.trim()) {
    errors.mobile = 'Owner mobile number is required.';
  } else if (!validateIndianMobile(values.mobile)) {
    errors.mobile = 'Enter a valid 10-digit Indian mobile number (starts with 6-9).';
  }

  if (!values.pincode.trim()) {
    errors.pincode = 'Pincode is required.';
  } else if (!validatePincode(values.pincode)) {
    errors.pincode = 'Enter a valid 6-digit Indian pincode.';
  }

  // Ensure the owner selects at least one visiting day and time slot for adopters
  if (!Array.isArray(values.visitingDays) || values.visitingDays.length === 0) {
    errors.visitingDays = 'Select at least one visiting day.';
  }

  if (!Array.isArray(values.visitingTimeSlots) || values.visitingTimeSlots.length === 0) {
    errors.visitingTimeSlots = 'Select at least one visiting time slot.';
  }

  if (!values.image) {
    errors.image = 'Please upload a primary photo of the dog.';
  }

  return errors;
}

/**
 * Validates visit booking fields: prevents empty fields, past dates,
 * and duplicate Pending/Approved bookings by the same user for the same dog.
 */
export function validateBookingForm(values, existingBookings = [], dogId, userId, todayStr) {
  const errors = {};

  if (!values.date) {
    errors.date = 'Please select a preferred visit date.';
  } else if (values.date < todayStr) {
    // YYYY-MM-DD strings can be compared directly using <
    errors.date = 'Visit date cannot be in the past.';
  }

  if (!values.timeSlot) {
    errors.timeSlot = 'Please select an available time slot.';
  }

  // Prevent a user from submitting multiple active requests for the same dog
  const hasDuplicateActive = existingBookings.some(
    (booking) =>
      booking.dogId === dogId &&
      booking.userId === userId &&
      (booking.status === 'Pending' || booking.status === 'Approved')
  );

  if (hasDuplicateActive) {
    errors.duplicate =
      'You already have an active visit request (Pending or Approved) for this dog.';
  }

  return errors;
}
