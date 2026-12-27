/*
  petHelpers.js — Shared Constants and Dog Data Helpers
  Provides option lists for forms and helper functions for backward compatibility,
  ownership checks, and date formatting.
*/

export const ADOPTION_STATUSES = [
  'Available for Adoption',
  'Visit Scheduled',
  'Adopted',
];

export const VISITING_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const VISITING_TIME_SLOTS = [
  '09:00 AM - 11:00 AM',
  '10:00 AM - 12:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
  '05:00 PM - 07:00 PM',
];

export const VACCINATION_OPTIONS = [
  'Fully Vaccinated',
  'Partially Vaccinated',
  'Not Vaccinated Yet',
  'Unknown',
];

/**
 * Normalizes a stored pet record so older PawConnect entries (which may lack
 * newly added fields like breed or visitingDays) render safely without errors.
 */
export function normalizePet(pet) {
  if (!pet) {
    return null;
  }

  // Build a clean photo array whether the record stores `images` or only `image`
  const gallery =
    Array.isArray(pet.images) && pet.images.length > 0
      ? pet.images.filter(Boolean)
      : pet.image
        ? [pet.image]
        : [];

  const mainImage = pet.image || gallery[0] || '';
  const allImages =
    mainImage && !gallery.includes(mainImage) ? [mainImage, ...gallery] : gallery;

  // Spread original fields (...pet) first, then supply safe defaults for missing fields
  return {
    ...pet,
    name: pet.name || 'Unnamed Dog',
    breed: pet.breed || 'Indian Pariah / Mixed Breed',
    age: pet.age || 'Age not specified',
    gender: pet.gender || 'Not specified',
    healthCondition: pet.healthCondition || 'Healthy & active',
    vaccinationStatus: pet.vaccinationStatus || 'Unknown',
    personality:
      pet.personality ||
      'Friendly, gentle, and eager to meet a caring family.',
    rescueStory:
      pet.rescueStory ||
      'Cared for by a local community member while waiting for a loving home.',
    adoptionStatus: pet.adoptionStatus || 'Available for Adoption',
    location:
      pet.location || (pet.pincode ? `Pincode ${pet.pincode}` : 'Local Area'),
    visitingDays:
      Array.isArray(pet.visitingDays) && pet.visitingDays.length > 0
        ? pet.visitingDays
        : ['Saturday', 'Sunday'],
    visitingTimeSlots:
      Array.isArray(pet.visitingTimeSlots) && pet.visitingTimeSlots.length > 0
        ? pet.visitingTimeSlots
        : ['10:00 AM - 12:00 PM', '04:00 PM - 06:00 PM'],
    image: mainImage,
    images: allImages,
  };
}

/**
 * Checks whether the currently logged-in user is the owner of a pet listing.
 * Used to restrict Edit/Delete buttons, status updates, and mobile number visibility.
 */
export function isPetOwner(pet, currentUser) {
  if (!pet || !currentUser) {
    return false;
  }
  // Primary check: compare the pet's ownerId with the logged-in user's id
  if (pet.ownerId) {
    return pet.ownerId === currentUser.id;
  }
  // Fallback for older records created before ownerId existed
  return Boolean(pet.mobile && currentUser.mobile && pet.mobile === currentUser.mobile);
}

/**
 * Returns today's local date formatted as "YYYY-MM-DD" for HTML date input validation.
 */
export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  // padStart ensures single-digit months/days become two digits (e.g. "04")
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
