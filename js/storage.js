/**
 * js/storage.js
 * ---------------------------------------------------------------------------
 * Thin wrapper around browser localStorage.
 * Keeping storage keys and JSON parse/stringify logic in one place makes the
 * codebase easy to maintain and debug during a viva.
 */

const STORAGE_KEYS = {
  ALUMNI: "ams_alumni_list_v1"
};

/**
 * Loads the alumni list from localStorage.
 * Falls back to a fresh copy of DEFAULT_ALUMNI if nothing is saved yet
 * or if stored JSON is corrupted.
 *
 * @returns {Array<Object>} Array of alumni profile objects
 */
function loadAlumniFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ALUMNI);
    if (!raw) {
      // First visit: seed localStorage with the default dataset
      saveAlumniToStorage(DEFAULT_ALUMNI);
      return [...DEFAULT_ALUMNI];
    }

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (error) {
    console.warn("Could not read alumni from localStorage, using defaults:", error);
  }

  return [...DEFAULT_ALUMNI];
}

/**
 * Persists the current alumni array into localStorage.
 *
 * @param {Array<Object>} alumniList
 */
function saveAlumniToStorage(alumniList) {
  try {
    localStorage.setItem(STORAGE_KEYS.ALUMNI, JSON.stringify(alumniList));
  } catch (error) {
    console.error("Failed to save alumni to localStorage:", error);
  }
}
