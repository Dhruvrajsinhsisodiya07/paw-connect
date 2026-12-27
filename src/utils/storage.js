/*
  storage.js — Reusable localStorage Helper Functions
  Browser localStorage only stores plain strings, so we convert objects/arrays
  using JSON.stringify() when saving and JSON.parse() when reading.
*/

// Centralized keys prevent typos across different pages and components
export const STORAGE_KEYS = {
  USERS: 'users',
  CURRENT_USER: 'currentUser',
  PETS: 'pets',
  BOOKINGS: 'bookings',
};

/**
 * Safely reads and parses JSON data from localStorage.
 * Returns fallbackValue if the key does not exist yet or if JSON is invalid.
 */
export function getFromStorage(key, fallbackValue) {
  try {
    const raw = localStorage.getItem(key);
    // If nothing has been saved under this key yet, return the default fallback
    if (raw === null) {
      return fallbackValue;
    }
    // JSON.parse converts the stored text string back into a JS object or array
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Error reading "${key}" from localStorage:`, error);
    return fallbackValue;
  }
}

/**
 * Safely converts a JavaScript value to a JSON string and stores it in localStorage.
 * Returns true if saving worked, or false if storage quota (usually ~5 MB) is full.
 */
export function saveToStorage(key, value) {
  try {
    // JSON.stringify turns arrays/objects into a text string for localStorage
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error saving "${key}" to localStorage:`, error);
    return false;
  }
}

/**
 * Deletes a single key from localStorage (used during Logout to clear currentUser).
 */
export function removeFromStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing "${key}" from localStorage:`, error);
  }
}
