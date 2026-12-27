/**
 * js/storage.js
 * ---------------------------------------------------------------------------
 * Thin wrapper around browser localStorage for MVP 1 & MVP 2 persistence:
 *   - Alumni directory list (including uploaded Excel records)
 *   - Bookmarked / favourite alumni IDs
 *   - Mentorship & referral requests submitted by the student
 *
 * Keeping all storage keys and JSON serialization in one file makes debugging
 * and explaining persistence during a viva straightforward.
 */

const STORAGE_KEYS = {
  ALUMNI: "ams_alumni_list_v1",
  BOOKMARKS: "ams_bookmarks_v1",
  REQUESTS: "ams_requests_v1",
  THEME: "ams_theme_v1"
};

/**
 * Loads the alumni list from localStorage.
 * Also backfills `availableForMentorship` for any older MVP 1 records already
 * cached in the browser so upgrading from MVP 1 -> MVP 2 is seamless.
 *
 * @returns {Array<Object>}
 */
function loadAlumniFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ALUMNI);
    if (!raw) {
      saveAlumniToStorage(DEFAULT_ALUMNI);
      return [...DEFAULT_ALUMNI];
    }

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      // Build a quick lookup of default availability for smooth MVP 1 -> MVP 2 migration
      const defaultAvailabilityMap = new Map(
        DEFAULT_ALUMNI.map((a) => [a.id, a.availableForMentorship])
      );

      let migrated = false;
      const normalized = parsed.map((person) => {
        if (typeof person.availableForMentorship !== "boolean") {
          migrated = true;
          return {
            ...person,
            availableForMentorship: defaultAvailabilityMap.has(person.id)
              ? defaultAvailabilityMap.get(person.id)
              : true
          };
        }
        return person;
      });

      if (migrated) saveAlumniToStorage(normalized);
      return normalized;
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

/**
 * Loads the array of bookmarked alumni IDs from localStorage.
 *
 * @returns {Array<string>}
 */
function loadBookmarksFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Could not read bookmarks from localStorage:", error);
    return [];
  }
}

/**
 * Persists the array of bookmarked alumni IDs into localStorage.
 *
 * @param {Array<string>} bookmarkIds
 */
function saveBookmarksToStorage(bookmarkIds) {
  try {
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarkIds));
  } catch (error) {
    console.error("Failed to save bookmarks to localStorage:", error);
  }
}

/**
 * Loads mentorship & referral requests from localStorage.
 *
 * @returns {Array<Object>}
 */
function loadRequestsFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REQUESTS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Could not read requests from localStorage:", error);
    return [];
  }
}

/**
 * Persists mentorship & referral requests into localStorage.
 *
 * @param {Array<Object>} requestsList
 */
function saveRequestsToStorage(requestsList) {
  try {
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requestsList));
  } catch (error) {
    console.error("Failed to save requests to localStorage:", error);
  }
}

/**
 * Loads the user's preferred theme ("light" | "dark") from localStorage.
 * Defaults to "light" if not previously set.
 *
 * @returns {"light" | "dark"}
 */
function loadThemeFromStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === "dark" || saved === "light") {
      return saved;
    }
  } catch (error) {
    console.warn("Could not read theme from localStorage:", error);
  }
  return "light";
}

/**
 * Persists the user's selected theme ("light" | "dark") into localStorage.
 *
 * @param {"light" | "dark"} theme
 */
function saveThemeToStorage(theme) {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch (error) {
    console.error("Failed to save theme to localStorage:", error);
  }
}
