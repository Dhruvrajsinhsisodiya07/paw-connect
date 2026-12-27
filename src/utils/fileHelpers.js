/*
  fileHelpers.js — Image Upload & Base64 Conversion Helper
  Because there is no backend server, uploaded photos cannot be stored as server files.
  Instead, we convert images into Base64 Data URL strings using the browser's FileReader API
  so they can be saved directly inside localStorage.
*/

// Restrict image size to 2 MB so Base64 strings do not quickly fill up localStorage (~5 MB limit)
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;

/**
 * Converts an uploaded image File into a Base64 Data URL using FileReader.
 * Returns a Promise that resolves with the Base64 string or rejects with a friendly error.
 */
export function convertImageToBase64(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No image selected.'));
      return;
    }

    // Ensure the user picked an actual image file (MIME type starts with "image/")
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please upload a valid image file (JPG, PNG, WEBP, GIF).'));
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      reject(new Error('Image size must be 2 MB or smaller.'));
      return;
    }

    // FileReader reads files asynchronously in the browser
    const reader = new FileReader();

    // Runs automatically once reading finishes; reader.result holds the Base64 string
    reader.onload = () => {
      resolve(reader.result);
    };

    reader.onerror = () => {
      reject(new Error('Unable to read the selected image file.'));
    };

    // Start reading the file as a Base64 Data URL ("data:image/png;base64,...")
    reader.readAsDataURL(file);
  });
}
