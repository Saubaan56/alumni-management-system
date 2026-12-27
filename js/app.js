/**
 * js/app.js
 * ---------------------------------------------------------------------------
 * Main application controller for AMS (MVP 1 + MVP 2).
 *
 * Architecture:
 *   1. Central `state` object holds alumni, bookmarks, requests, active tab,
 *      and current filter/sort settings.
 *   2. Pure pipeline (`getFilteredAndSortedAlumni`) filters and sorts without
 *      mutating `state.alumni`.
 *   3. Render functions update the Directory, Analytics Dashboard, and
 *      My Requests views cleanly on every state change.
 *   4. Event listeners connect user actions to state updates + localStorage.
 */

/* ==========================================================================
   1. APPLICATION STATE
   ========================================================================== */
const state = {
  alumni: [],
  bookmarks: [], // Array of bookmarked alumni IDs
  requests: [],  // Array of mentorship/referral request objects
  theme: "light", // "light" | "dark" (Level 3 — Extra Features)
  activeTab: "home", // "home" | "directory" | "dashboard" | "requests"
  activeModalAlumniId: null,
  filters: {
    search: "",
    company: "",
    year: "",
    tech: "",
    matchedStacks: [], // Populated when user explores 2–3 skills from Home's "Match My Stack"
    sortBy: "default",
    bookmarkedOnly: false,
    availableOnly: false
  }
};

/* ==========================================================================
   2. DOM ELEMENT REFERENCES
   ========================================================================== */
const dom = {
  // Navigation tabs, brand logo & view panels
  brandHomeBtn: document.getElementById("brandHomeBtn"),
  headerEnterDirBtn: document.getElementById("headerEnterDirBtn"),
  navTabs: document.querySelectorAll(".nav-tab"),
  requestsTabBadge: document.getElementById("requestsTabBadge"),
  landingView: document.getElementById("landingView"),
  directoryView: document.getElementById("directoryView"),
  dashboardView: document.getElementById("dashboardView"),
  requestsView: document.getElementById("requestsView"),

  // Landing view interactive controls
  heroExploreBtn: document.getElementById("heroExploreBtn"),
  heroDashboardBtn: document.getElementById("heroDashboardBtn"),
  heroCardStack: document.getElementById("heroCardStack"),
  companyMarqueeTrack: document.getElementById("companyMarqueeTrack"),
  stackMatcherPills: document.getElementById("stackMatcherPills"),
  exploreMatchesBtn: document.getElementById("exploreMatchesBtn"),
  clearMatcherBtn: document.getElementById("clearMatcherBtn"),
  bentoGrid: document.getElementById("bentoGrid"),

  // Directory search, filter, sort & quick toggles
  searchInput: document.getElementById("searchInput"),
  companyFilter: document.getElementById("companyFilter"),
  yearFilter: document.getElementById("yearFilter"),
  techFilter: document.getElementById("techFilter"),
  sortSelect: document.getElementById("sortSelect"),
  bookmarkedOnlyBtn: document.getElementById("bookmarkedOnlyBtn"),
  bookmarkCountLabel: document.getElementById("bookmarkCountLabel"),
  availableOnlyBtn: document.getElementById("availableOnlyBtn"),
  activeStackChip: document.getElementById("activeStackChip"),
  activeStackChipText: document.getElementById("activeStackChipText"),
  resetFiltersBtn: document.getElementById("resetFiltersBtn"),
  emptyResetBtn: document.getElementById("emptyResetBtn"),
  resultsCount: document.getElementById("resultsCount"),
  alumniGrid: document.getElementById("alumniGrid"),
  emptyState: document.getElementById("emptyState"),

  // Requests & Dashboard Leaderboard
  requestsList: document.getElementById("requestsList"),
  requestsEmptyState: document.getElementById("requestsEmptyState"),
  goToDirectoryBtn: document.getElementById("goToDirectoryBtn"),
  mentorLeaderboardBody: document.getElementById("mentorLeaderboardBody"),

  // Status banner, Excel controls & Theme toggle
  statusBanner: document.getElementById("statusBanner"),
  excelFileInput: document.getElementById("excelFileInput"),
  downloadSampleBtn: document.getElementById("downloadSampleBtn"),
  themeToggleBtn: document.getElementById("themeToggleBtn"),
  themeToggleIcon: document.getElementById("themeToggleIcon"),
  themeToggleText: document.getElementById("themeToggleText"),

  // Profile modal
  profileModal: document.getElementById("profileModal"),
  modalBody: document.getElementById("modalBody"),
  closeModalBtn: document.getElementById("closeModalBtn")
};

/* ==========================================================================
   3. UTILITY HELPERS
   ========================================================================== */

/**
 * Escapes HTML special characters to prevent XSS when inserting user/Excel
 * strings into template literals.
 */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Generates up to 2 uppercase initials from a full name (e.g., "Aarav Sharma" -> "AS").
 */
function getInitials(name) {
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Checks whether a given alumni ID is currently bookmarked.
 */
function isBookmarked(alumniId) {
  return state.bookmarks.includes(alumniId);
}

/**
 * Dynamically computes a Pokémon-inspired card rarity tier based on
 * experience years and mentorship availability (Level 3 — Extra Feature).
 *
 * - Prismatic (Principal Mentor): 6+ yrs exp AND available for mentorship
 * - Gold (Senior):                5+ yrs exp
 * - Silver (Rising):              < 5 yrs exp
 *
 * @param {Object} alumni
 * @returns {{ className: string, label: string, icon: string }}
 */
function getAlumniCardTier(alumni) {
  if (alumni.experienceYears >= 6 && alumni.availableForMentorship) {
    return { className: "tier-prismatic", label: "Principal Mentor", icon: "✦" };
  }
  if (alumni.experienceYears >= 5) {
    return { className: "tier-gold", label: "Senior", icon: "★" };
  }
  return { className: "tier-silver", label: "Rising", icon: "◆" };
}

/**
 * Applies the selected theme ("light" | "dark") to the root <html> element,
 * updates the header toggle button, and re-renders Chart.js if on Dashboard.
 *
 * @param {"light" | "dark"} theme
 */
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);

  const isDark = theme === "dark";
  dom.themeToggleBtn.setAttribute("aria-pressed", String(isDark));
  dom.themeToggleIcon.textContent = isDark ? "☀️" : "🌙";
  dom.themeToggleText.textContent = isDark ? "Light" : "Dark";

  // Keep Chart.js axis & gridline colors synced if Dashboard is currently open
  if (state.activeTab === "dashboard") {
    renderAnalyticsDashboard(state.alumni, state.bookmarks, state.requests);
  }
}

/**
 * Toggles between Light Mode and Dark Mode and persists the choice.
 */
function toggleTheme() {
  const nextTheme = state.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  saveThemeToStorage(nextTheme);
}

/**
 * Displays a floating toast notification for instant user feedback
 * (bookmarks, requests, Excel import, filter resets, etc.).
 *
 * @param {string} message
 * @param {"success" | "error" | "info"} type
 */
let bannerTimerId = null;
function showStatusBanner(message, type = "success") {
  dom.statusBanner.textContent = message;
  dom.statusBanner.className = `toast-banner ${type}`;

  if (bannerTimerId) clearTimeout(bannerTimerId);
  bannerTimerId = setTimeout(() => {
    dom.statusBanner.classList.add("hidden");
  }, 3800);
}

/* ==========================================================================
   4. TAB NAVIGATION (Home | Directory | Analytics Dashboard | My Requests)
   ========================================================================== */

/**
 * Switches between the 4 main application views and updates active tab styles.
 *
 * @param {"home" | "directory" | "dashboard" | "requests"} tabName
 */
function switchTab(tabName) {
  state.activeTab = tabName;

  // Toggle immersive landing chrome (hides app tabs & Excel toolbar on Home)
  document.body.classList.toggle("landing-mode", tabName === "home");

  dom.navTabs.forEach((btn) => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });

  dom.landingView.classList.toggle("hidden", tabName !== "home");
  dom.directoryView.classList.toggle("hidden", tabName !== "directory");
  dom.dashboardView.classList.toggle("hidden", tabName !== "dashboard");
  dom.requestsView.classList.toggle("hidden", tabName !== "requests");

  // Render view-specific dynamic data when switching tabs
  if (tabName === "home") {
    renderLandingView(state.alumni, state.bookmarks, state.requests, true);
  } else if (tabName === "dashboard") {
    renderAnalyticsDashboard(state.alumni, state.bookmarks, state.requests);
  } else if (tabName === "requests") {
    renderRequestsView();
  }

  // Smoothly return to the top of the viewport on view transition
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotionQuery.matches ? "auto" : "smooth"
  });
}

/* ==========================================================================
   5. FILTER DROPDOWNS, FILTERING & SORTING PIPELINE
   ========================================================================== */

/**
 * Populates Company, Graduation Year, and Tech Stack dropdowns dynamically
 * from `state.alumni`.
 */
function populateFilterDropdowns() {
  const companies = [...new Set(state.alumni.map((a) => a.company))].sort((a, b) =>
    a.localeCompare(b)
  );
  const years = [...new Set(state.alumni.map((a) => a.graduationYear))].sort(
    (a, b) => b - a
  );
  const techStacks = [
    ...new Set(state.alumni.flatMap((a) => a.techStack))
  ].sort((a, b) => a.localeCompare(b));

  renderSelectOptions(dom.companyFilter, "All Companies", companies, state.filters.company);
  renderSelectOptions(dom.yearFilter, "All Years", years.map(String), state.filters.year);
  renderSelectOptions(dom.techFilter, "All Tech Stacks", techStacks, state.filters.tech);
}

/**
 * Helper to rebuild a <select> element's <option> list safely.
 */
function renderSelectOptions(selectEl, defaultLabel, items, selectedValue) {
  selectEl.innerHTML = `<option value="">${escapeHtml(defaultLabel)}</option>`;
  items.forEach((item) => {
    const option = document.createElement("option");
    option.value = item;
    option.textContent = item;
    if (item === selectedValue) {
      option.selected = true;
    }
    selectEl.appendChild(option);
  });
}

/**
 * Filters `state.alumni` by all active criteria and returns a newly sorted copy.
 *
 * @returns {Array<Object>}
 */
function getFilteredAndSortedAlumni() {
  const query = state.filters.search.trim().toLowerCase();
  const {
    company,
    year,
    tech,
    matchedStacks,
    sortBy,
    bookmarkedOnly,
    availableOnly
  } = state.filters;

  // Step 1: Filter
  const filtered = state.alumni.filter((person) => {
    if (query) {
      const searchableText = [
        person.name,
        person.company,
        person.designation,
        person.techStack.join(" ")
      ]
        .join(" ")
        .toLowerCase();

      if (!searchableText.includes(query)) return false;
    }

    if (company && person.company !== company) return false;
    if (year && String(person.graduationYear) !== year) return false;
    if (tech && !person.techStack.includes(tech)) return false;
    if (
      matchedStacks.length > 0 &&
      !person.techStack.some((skill) => matchedStacks.includes(skill))
    ) {
      return false;
    }
    if (bookmarkedOnly && !isBookmarked(person.id)) return false;
    if (availableOnly && !person.availableForMentorship) return false;

    return true;
  });

  // Step 2: Sort a shallow copy so we never mutate the original order unexpectedly
  const sorted = [...filtered];
  if (sortBy === "exp-desc") {
    sorted.sort((a, b) => b.experienceYears - a.experienceYears);
  } else if (sortBy === "year-desc") {
    sorted.sort((a, b) => b.graduationYear - a.graduationYear);
  } else if (sortBy === "year-asc") {
    sorted.sort((a, b) => a.graduationYear - b.graduationYear);
  } else if (sortBy === "company-asc") {
    sorted.sort((a, b) => a.company.localeCompare(b.company));
  } else if (matchedStacks.length > 0) {
    // When viewing "Match My Stack" results in default order, surface strongest matches first
    sorted.sort((a, b) => {
      const countA = a.techStack.filter((s) => matchedStacks.includes(s)).length;
      const countB = b.techStack.filter((s) => matchedStacks.includes(s)).length;
      return countB - countA || b.experienceYears - a.experienceYears;
    });
  }

  return sorted;
}

/* ==========================================================================
   6. RENDERING TRADING CARDS, COUNTS & REQUESTS VIEW
   ========================================================================== */

/**
 * Updates live counters in the UI (Bookmark chip count & My Requests tab badge).
 */
function updateCounters() {
  dom.bookmarkCountLabel.textContent = String(state.bookmarks.length);
  dom.requestsTabBadge.textContent = String(state.requests.length);
}

/**
 * Builds the HTML markup for a single Pokémon-inspired alumni trading card.
 */
function createTradingCardHTML(alumni) {
  const shortYear = String(alumni.graduationYear).slice(-2);
  const visibleTags = alumni.techStack.slice(0, 4);
  const extraCount = alumni.techStack.length - visibleTags.length;
  const bookmarked = isBookmarked(alumni.id);
  const tier = getAlumniCardTier(alumni);

  const tagsMarkup = visibleTags
    .map((skill) => `<span class="tech-tag">${escapeHtml(skill)}</span>`)
    .join("");
  const extraTagMarkup =
    extraCount > 0 ? `<span class="tech-tag">+${extraCount}</span>` : "";

  const availClass = alumni.availableForMentorship ? "available" : "busy";
  const availLabel = alumni.availableForMentorship ? "Available for Mentorship" : "Currently Busy";

  return `
    <article
      class="trading-card ${tier.className}"
      data-id="${escapeHtml(alumni.id)}"
      tabindex="0"
      role="button"
      aria-label="View profile of ${escapeHtml(alumni.name)} at ${escapeHtml(alumni.company)}"
    >
      <div class="card-top-bar">
        <h2 class="card-name">${escapeHtml(alumni.name)}</h2>
        <div class="card-top-actions">
          <span class="card-year-pill">Class of '${escapeHtml(shortYear)}</span>
          <button
            type="button"
            class="bookmark-btn ${bookmarked ? "bookmarked" : ""}"
            data-bookmark-id="${escapeHtml(alumni.id)}"
            aria-label="${bookmarked ? "Remove bookmark for" : "Bookmark"} ${escapeHtml(alumni.name)}"
            aria-pressed="${bookmarked}"
            title="${bookmarked ? "Remove from bookmarks" : "Bookmark alumni"}"
          >
            ${bookmarked ? "★" : "☆"}
          </button>
        </div>
      </div>

      <div class="card-showcase">
        <div class="card-avatar" aria-hidden="true">${escapeHtml(getInitials(alumni.name))}</div>
        <div class="card-role-info">
          <p class="card-company">${escapeHtml(alumni.company)}</p>
          <p class="card-designation">${escapeHtml(alumni.designation)}</p>
        </div>
      </div>

      <div class="card-body">
        <div class="card-badges-row">
          <span class="availability-pill ${availClass}">
            <span class="status-dot ${availClass}" aria-hidden="true"></span>
            ${availLabel}
          </span>
          <span class="tier-badge ${tier.className}">
            <span aria-hidden="true">${tier.icon}</span> ${tier.label}
          </span>
        </div>

        <span class="card-section-label">Tech Stack</span>
        <div class="tech-tags">
          ${tagsMarkup}
          ${extraTagMarkup}
        </div>
      </div>

      <div class="card-footer">
        <span class="card-stat">${escapeHtml(alumni.experienceYears)} yrs exp &middot; ${escapeHtml(alumni.location)}</span>
        <span class="card-cta">View Card &rarr;</span>
      </div>
    </article>
  `;
}

/**
 * Re-renders the Directory card grid, result count, and empty state.
 */
function renderDirectory() {
  updateCounters();

  // Keep the removable multi-stack chip synced with state.filters.matchedStacks
  if (dom.activeStackChip && dom.activeStackChipText) {
    const hasMultiStack = state.filters.matchedStacks.length > 0;
    dom.activeStackChip.classList.toggle("hidden", !hasMultiStack);
    if (hasMultiStack) {
      dom.activeStackChipText.textContent = `Matched Stack: ${state.filters.matchedStacks.join(", ")}`;
    }
  }

  const filtered = getFilteredAndSortedAlumni();
  const total = state.alumni.length;

  dom.resultsCount.textContent =
    filtered.length === total
      ? `Showing all ${total} alumni`
      : `Showing ${filtered.length} of ${total} alumni`;

  if (filtered.length === 0) {
    dom.alumniGrid.innerHTML = "";
    dom.emptyState.classList.remove("hidden");
    return;
  }

  dom.emptyState.classList.add("hidden");
  dom.alumniGrid.innerHTML = filtered.map(createTradingCardHTML).join("");
}

/**
 * Renders the "My Requests" tab showing all submitted mentorship/referral requests.
 */
function renderRequestsView() {
  updateCounters();

  if (state.requests.length === 0) {
    dom.requestsList.innerHTML = "";
    dom.requestsEmptyState.classList.remove("hidden");
    return;
  }

  dom.requestsEmptyState.classList.add("hidden");
  dom.requestsList.innerHTML = state.requests
    .map(
      (req) => `
      <article class="request-card">
        <div class="request-card-main">
          <div class="request-meta">
            <h3 class="request-alumni-name">${escapeHtml(req.alumniName)}</h3>
            <span class="request-type-badge">${escapeHtml(req.type)}</span>
            <span class="request-status-badge">${escapeHtml(req.status)}</span>
          </div>
          <p class="request-message">
            <strong>${escapeHtml(req.alumniCompany)}</strong> &mdash; ${escapeHtml(req.message)}
          </p>
          <p class="request-date">Sent on ${escapeHtml(req.createdAt)}</p>
        </div>

        <button
          type="button"
          class="btn btn-danger-outline"
          data-cancel-request-id="${escapeHtml(req.id)}"
        >
          Withdraw Request
        </button>
      </article>
    `
    )
    .join("");
}

/* ==========================================================================
   7. BOOKMARKS & MENTORSHIP / REFERRAL REQUESTS
   ========================================================================== */

/**
 * Toggles a bookmark for an alumni ID, persists to localStorage, and refreshes UI.
 */
function toggleBookmark(alumniId) {
  const person = state.alumni.find((item) => item.id === alumniId);
  const wasBookmarked = isBookmarked(alumniId);

  if (wasBookmarked) {
    state.bookmarks = state.bookmarks.filter((id) => id !== alumniId);
  } else {
    state.bookmarks = [...state.bookmarks, alumniId];
  }

  saveBookmarksToStorage(state.bookmarks);
  renderDirectory();

  if (person) {
    showStatusBanner(
      wasBookmarked
        ? `Removed ${person.name} from bookmarks.`
        : `Bookmarked ${person.name}!`,
      wasBookmarked ? "info" : "success"
    );
  }

  // Keep modal bookmark button in sync if the modal is currently open for this alumni
  if (state.activeModalAlumniId === alumniId) {
    openProfileModal(alumniId);
  }

  // Keep dashboard or landing screen live counters in sync
  if (state.activeTab === "dashboard") {
    renderAnalyticsDashboard(state.alumni, state.bookmarks, state.requests);
  } else if (state.activeTab === "home") {
    renderLandingView(state.alumni, state.bookmarks, state.requests, false);
  }
}

/**
 * Creates a new Mentorship or Referral request and persists it to localStorage.
 */
function submitConnectionRequest(alumniId, type, message) {
  const person = state.alumni.find((item) => item.id === alumniId);
  if (!person) return;

  const newRequest = {
    id: `req-${Date.now()}`,
    alumniId: person.id,
    alumniName: person.name,
    alumniCompany: person.company,
    type,
    message: message.trim(),
    status: "Pending",
    createdAt: new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    })
  };

  state.requests = [newRequest, ...state.requests];
  saveRequestsToStorage(state.requests);
  updateCounters();
  if (state.activeTab === "home") {
    renderLandingView(state.alumni, state.bookmarks, state.requests, false);
  }
  closeProfileModal();
  showStatusBanner(
    `${type} request sent to ${person.name} (${person.company})! View it in "My Requests".`,
    "success"
  );
}

/**
 * Cancels/withdraws a saved request by ID and refreshes the Requests view.
 */
function cancelRequest(requestId) {
  state.requests = state.requests.filter((req) => req.id !== requestId);
  saveRequestsToStorage(state.requests);
  renderRequestsView();
  showStatusBanner("Request withdrawn.", "success");
}

/* ==========================================================================
   8. DETAILED PROFILE MODAL
   ========================================================================== */

/**
 * Opens the detailed profile modal for a given alumni ID, including bookmark
 * toggle and the Mentorship / Referral request form.
 */
function openProfileModal(alumniId) {
  const person = state.alumni.find((item) => item.id === alumniId);
  if (!person) return;

  state.activeModalAlumniId = alumniId;
  const bookmarked = isBookmarked(person.id);
  const tier = getAlumniCardTier(person);
  const availClass = person.availableForMentorship ? "available" : "busy";
  const availLabel = person.availableForMentorship ? "Available for Mentorship" : "Currently Busy";

  const techMarkup = person.techStack
    .map((skill) => `<span class="tech-tag">${escapeHtml(skill)}</span>`)
    .join("");

  // If alumni is busy, default the request type dropdown to Referral
  const mentorshipOption = person.availableForMentorship
    ? `<option value="Mentorship">Mentorship Guidance</option>`
    : `<option value="Mentorship" disabled>Mentorship (Currently Busy)</option>`;

  dom.modalBody.innerHTML = `
    <div class="modal-header-band">
      <div class="modal-avatar" aria-hidden="true">${escapeHtml(getInitials(person.name))}</div>
      <div>
        <h2 id="modalAlumniName" class="modal-title">${escapeHtml(person.name)}</h2>
        <p class="modal-subtitle">
          ${escapeHtml(person.designation)} at <strong>${escapeHtml(person.company)}</strong>
        </p>
      </div>
    </div>

    <div class="modal-content-section">
      <div class="modal-stats-row">
        <div class="modal-stat-box">
          <span class="modal-stat-value">${escapeHtml(person.graduationYear)}</span>
          <span class="modal-stat-label">Grad Year</span>
        </div>
        <div class="modal-stat-box">
          <span class="modal-stat-value">${escapeHtml(person.experienceYears)} yrs</span>
          <span class="modal-stat-label">Experience</span>
        </div>
        <div class="modal-stat-box">
          <span class="modal-stat-value">${escapeHtml(person.location)}</span>
          <span class="modal-stat-label">Location</span>
        </div>
      </div>

      <div class="card-badges-row">
        <span class="availability-pill ${availClass}">
          <span class="status-dot ${availClass}" aria-hidden="true"></span>
          ${availLabel}
        </span>
        <span class="tier-badge ${tier.className}">
          <span aria-hidden="true">${tier.icon}</span> ${tier.label} Tier
        </span>
      </div>

      <div>
        <span class="card-section-label">About</span>
        <p class="modal-bio">${escapeHtml(person.bio)}</p>
      </div>

      <div>
        <span class="card-section-label">Tech Stack</span>
        <div class="tech-tags" style="margin-top: 0.45rem;">
          ${techMarkup}
        </div>
      </div>

      <!-- Mentorship & Referral Request Form (MVP 2) -->
      <div class="request-box">
        <h3 class="request-box-title">Send a Mentorship or Referral Request</h3>
        ${
          !person.availableForMentorship
            ? `<p class="request-note">${escapeHtml(person.name)} is currently busy for mentorship, but you can still request a referral.</p>`
            : ""
        }
        <form id="connectionRequestForm" class="request-form" data-alumni-id="${escapeHtml(person.id)}">
          <select id="requestTypeSelect" class="control-select" aria-label="Request type">
            ${mentorshipOption}
            <option value="Referral" ${!person.availableForMentorship ? "selected" : ""}>Job / Internship Referral</option>
          </select>
          <textarea
            id="requestMessageInput"
            class="request-textarea"
            placeholder="Write a brief note (e.g., your year, skills, and what you'd like help with)..."
            required
            minlength="10"
          ></textarea>
          <button type="submit" class="btn btn-primary">Send Request</button>
        </form>
      </div>

      <div class="modal-actions">
        <button
          type="button"
          class="btn btn-secondary"
          data-bookmark-id="${escapeHtml(person.id)}"
        >
          ${bookmarked ? "★ Bookmarked" : "☆ Bookmark"}
        </button>

        <div style="display: flex; gap: 0.5rem;">
          <button type="button" class="btn btn-ghost" data-close-modal="true">
            Close
          </button>
          <a
            href="${escapeHtml(person.linkedin)}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-primary"
          >
            LinkedIn &nearr;
          </a>
        </div>
      </div>
    </div>
  `;

  dom.profileModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

/**
 * Closes the profile modal and restores page scroll.
 */
function closeProfileModal() {
  state.activeModalAlumniId = null;
  dom.profileModal.classList.add("hidden");
  document.body.style.overflow = "";
}

/* ==========================================================================
   9. EVENT HANDLERS & INITIALIZATION
   ========================================================================== */

/**
 * Resets all active search, dropdown, sort, and toggle filters back to default.
 */
function resetAllFilters(silent = false) {
  state.filters = {
    search: "",
    company: "",
    year: "",
    tech: "",
    matchedStacks: [],
    sortBy: "default",
    bookmarkedOnly: false,
    availableOnly: false
  };

  dom.searchInput.value = "";
  dom.companyFilter.value = "";
  dom.yearFilter.value = "";
  dom.techFilter.value = "";
  dom.sortSelect.value = "default";

  dom.bookmarkedOnlyBtn.classList.remove("active");
  dom.bookmarkedOnlyBtn.setAttribute("aria-pressed", "false");
  dom.availableOnlyBtn.classList.remove("active");
  dom.availableOnlyBtn.setAttribute("aria-pressed", "false");

  renderDirectory();
  if (!silent) {
    showStatusBanner("All search and filter selections reset.", "info");
  }
}

/* ==========================================================================
   9b. INTERACTIVE 3D TRADING CARD TILT & GLARE
   Uses event delegation on #alumniGrid so newly rendered cards work
   automatically without attaching/leaking per-card event listeners.
   ========================================================================== */
let activeTiltCard = null;
const prefersReducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

/**
 * Resets transform and glare state on a previously tilted trading card.
 */
function resetCardTilt(card) {
  if (!card) return;
  card.classList.remove("tilting");
  card.style.transform = "";
  card.style.removeProperty("--glare-x");
  card.style.removeProperty("--glare-y");
}

/**
 * Computes a gentle 3D perspective tilt (±6 deg) and cursor glare position
 * based on pointer coordinates inside the hovered `.trading-card`.
 */
function handleGridMouseMove(event) {
  // Respect OS-level reduced motion accessibility preference
  if (prefersReducedMotionQuery.matches) return;

  const card = event.target.closest(".trading-card");
  if (card !== activeTiltCard) {
    resetCardTilt(activeTiltCard);
    activeTiltCard = card;
  }

  if (!card) return;

  const rect = card.getBoundingClientRect();
  const relX = (event.clientX - rect.left) / rect.width;  // 0.0 -> 1.0
  const relY = (event.clientY - rect.top) / rect.height;  // 0.0 -> 1.0

  // Map cursor offset to a subtle ±6 degree rotation around X and Y axes
  const maxTiltDeg = 6;
  const rotateY = (relX - 0.5) * (maxTiltDeg * 2);
  const rotateX = (0.5 - relY) * (maxTiltDeg * 2);

  card.classList.add("tilting");
  card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
  card.style.setProperty("--glare-x", `${(relX * 100).toFixed(1)}%`);
  card.style.setProperty("--glare-y", `${(relY * 100).toFixed(1)}%`);
}

/**
 * Handles Excel file selection, parses records via js/excel.js, deduplicates,
 * persists to localStorage, and refreshes active views.
 */
async function handleExcelUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const importedAlumni = await parseAlumniExcelFile(file);

    const existingKeys = new Set(
      state.alumni.map((a) => `${a.name.toLowerCase()}|${a.company.toLowerCase()}`)
    );

    const newRecords = importedAlumni.filter((person) => {
      const key = `${person.name.toLowerCase()}|${person.company.toLowerCase()}`;
      if (existingKeys.has(key)) return false;
      existingKeys.add(key);
      return true;
    });

    if (newRecords.length === 0) {
      showStatusBanner(
        `All ${importedAlumni.length} alumni in "${file.name}" are already in the directory.`,
        "error"
      );
    } else {
      state.alumni = [...newRecords, ...state.alumni];
      saveAlumniToStorage(state.alumni);
      populateFilterDropdowns();
      renderDirectory();

      if (state.activeTab === "dashboard") {
        renderAnalyticsDashboard(state.alumni, state.bookmarks, state.requests);
      } else if (state.activeTab === "home") {
        renderLandingView(state.alumni, state.bookmarks, state.requests, true);
      }

      showStatusBanner(
        `Successfully imported ${newRecords.length} alumni from "${file.name}".`,
        "success"
      );
    }
  } catch (error) {
    showStatusBanner(error.message, "error");
  } finally {
    event.target.value = "";
  }
}

/**
 * Attaches all DOM event listeners once on startup.
 */
function bindEvents() {
  // Tab switching & Brand logo -> Home screen
  dom.navTabs.forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => switchTab(tabBtn.dataset.tab));
  });

  if (dom.brandHomeBtn) {
    dom.brandHomeBtn.addEventListener("click", () => switchTab("home"));
  }

  if (dom.headerEnterDirBtn) {
    dom.headerEnterDirBtn.addEventListener("click", () => switchTab("directory"));
  }

  dom.goToDirectoryBtn.addEventListener("click", () => switchTab("directory"));

  // Landing View CTAs, Featured Card Stack, Marquee, Stack Matcher & Bento Grid
  if (dom.heroExploreBtn) {
    dom.heroExploreBtn.addEventListener("click", () => switchTab("directory"));
  }

  if (dom.heroDashboardBtn) {
    dom.heroDashboardBtn.addEventListener("click", () => switchTab("dashboard"));
  }

  // Clicking a company in the infinite marquee jumps straight to Directory filtered by it
  if (dom.companyMarqueeTrack) {
    dom.companyMarqueeTrack.addEventListener("click", (e) => {
      const companyBtn = e.target.closest("[data-marquee-company]");
      if (!companyBtn) return;

      const selectedCompany = companyBtn.dataset.marqueeCompany;
      resetAllFilters(true);
      state.filters.company = selectedCompany;
      dom.companyFilter.value = selectedCompany;
      renderDirectory();
      switchTab("directory");
      showStatusBanner(`Showing alumni from ${selectedCompany}.`, "info");
    });
  }

  // Interactive "Match My Stack" skill pills, Clear & Explore buttons
  if (dom.stackMatcherPills) {
    dom.stackMatcherPills.addEventListener("click", (e) => {
      const pill = e.target.closest("[data-stack-pill]");
      if (pill) {
        toggleMatcherSkill(pill.dataset.stackPill, state.alumni);
      }
    });
  }

  if (dom.clearMatcherBtn) {
    dom.clearMatcherBtn.addEventListener("click", () => {
      landingState.selectedStacks = [];
      renderStackMatcher(state.alumni);
    });
  }

  if (dom.exploreMatchesBtn) {
    dom.exploreMatchesBtn.addEventListener("click", () => {
      const selected = [...landingState.selectedStacks];
      if (!selected.length) return;

      resetAllFilters(true);
      if (selected.length === 1) {
        // Single skill maps cleanly into the standard Tech Stack dropdown
        state.filters.tech = selected[0];
        dom.techFilter.value = selected[0];
      } else {
        // 2–3 skills use the multi-stack matcher filter + removable chip in Directory
        state.filters.matchedStacks = selected;
      }

      renderDirectory();
      switchTab("directory");
      showStatusBanner(`Filtered directory by your stack: ${selected.join(", ")}.`, "success");
    });
  }

  if (dom.heroCardStack) {
    bindHeroCardTilt(dom.heroCardStack);

    dom.heroCardStack.addEventListener("click", (e) => {
      const card = e.target.closest(".hero-preview-card");
      if (card) openProfileModal(card.dataset.id);
    });

    dom.heroCardStack.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest(".hero-preview-card");
        if (card) {
          e.preventDefault();
          openProfileModal(card.dataset.id);
        }
      }
    });
  }

  /**
   * Handles quick-access actions from the Landing View Bento cards & activity strip.
   */
  function handleLandingAction(action) {
    if (action === "directory") {
      switchTab("directory");
    } else if (action === "dashboard") {
      switchTab("dashboard");
    } else if (action === "requests") {
      switchTab("requests");
    } else if (action === "bookmarks") {
      state.filters.bookmarkedOnly = true;
      dom.bookmarkedOnlyBtn.classList.add("active");
      dom.bookmarkedOnlyBtn.setAttribute("aria-pressed", "true");
      renderDirectory();
      switchTab("directory");
    } else if (action === "excel") {
      dom.excelFileInput.click();
    } else if (action === "sample-excel") {
      downloadSampleExcelTemplate();
    }
  }

  if (dom.landingView) {
    dom.landingView.addEventListener("click", (e) => {
      const actionEl = e.target.closest("[data-bento-action]");
      if (actionEl) {
        e.stopPropagation();
        handleLandingAction(actionEl.dataset.bentoAction);
      }
    });

    dom.landingView.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const actionEl = e.target.closest("[data-bento-action]");
        if (actionEl) {
          e.preventDefault();
          handleLandingAction(actionEl.dataset.bentoAction);
        }
      }
    });
  }

  // Search, Filter & Sort listeners
  dom.searchInput.addEventListener("input", (e) => {
    state.filters.search = e.target.value;
    renderDirectory();
  });

  dom.companyFilter.addEventListener("change", (e) => {
    state.filters.company = e.target.value;
    renderDirectory();
  });

  dom.yearFilter.addEventListener("change", (e) => {
    state.filters.year = e.target.value;
    renderDirectory();
  });

  dom.techFilter.addEventListener("change", (e) => {
    state.filters.tech = e.target.value;
    if (e.target.value) state.filters.matchedStacks = [];
    renderDirectory();
  });

  if (dom.activeStackChip) {
    dom.activeStackChip.addEventListener("click", () => {
      state.filters.matchedStacks = [];
      renderDirectory();
      showStatusBanner("Cleared matched stack filter.", "info");
    });
  }

  dom.sortSelect.addEventListener("change", (e) => {
    state.filters.sortBy = e.target.value;
    renderDirectory();
  });

  // Quick toggle chips
  dom.bookmarkedOnlyBtn.addEventListener("click", () => {
    state.filters.bookmarkedOnly = !state.filters.bookmarkedOnly;
    dom.bookmarkedOnlyBtn.classList.toggle("active", state.filters.bookmarkedOnly);
    dom.bookmarkedOnlyBtn.setAttribute("aria-pressed", String(state.filters.bookmarkedOnly));
    renderDirectory();
  });

  dom.availableOnlyBtn.addEventListener("click", () => {
    state.filters.availableOnly = !state.filters.availableOnly;
    dom.availableOnlyBtn.classList.toggle("active", state.filters.availableOnly);
    dom.availableOnlyBtn.setAttribute("aria-pressed", String(state.filters.availableOnly));
    renderDirectory();
  });

  dom.resetFiltersBtn.addEventListener("click", () => resetAllFilters(false));
  dom.emptyResetBtn.addEventListener("click", () => resetAllFilters(false));

  // Excel upload, sample template download & Dark Mode toggle
  dom.excelFileInput.addEventListener("change", handleExcelUpload);
  dom.downloadSampleBtn.addEventListener("click", downloadSampleExcelTemplate);
  dom.themeToggleBtn.addEventListener("click", toggleTheme);

  // Event Delegation on the card grid: handle bookmark clicks separately from card clicks
  dom.alumniGrid.addEventListener("click", (e) => {
    const bookmarkBtn = e.target.closest("[data-bookmark-id]");
    if (bookmarkBtn) {
      e.stopPropagation();
      toggleBookmark(bookmarkBtn.dataset.bookmarkId);
      return;
    }

    const card = e.target.closest(".trading-card");
    if (card) {
      openProfileModal(card.dataset.id);
    }
  });

  dom.alumniGrid.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const card = e.target.closest(".trading-card");
      if (card && !e.target.closest("button")) {
        e.preventDefault();
        openProfileModal(card.dataset.id);
      }
    }
  });

  // Interactive 3D tilt & glare on trading cards (event delegation)
  dom.alumniGrid.addEventListener("mousemove", handleGridMouseMove);
  dom.alumniGrid.addEventListener("mouseleave", () => {
    resetCardTilt(activeTiltCard);
    activeTiltCard = null;
  });

  // Open profile modal directly from the Top Mentors Leaderboard in Dashboard
  if (dom.mentorLeaderboardBody) {
    dom.mentorLeaderboardBody.addEventListener("click", (e) => {
      const profileBtn = e.target.closest("[data-open-profile-id]");
      if (profileBtn) {
        openProfileModal(profileBtn.dataset.openProfileId);
      }
    });
  }

  // Event Delegation on My Requests list for withdrawing requests
  dom.requestsList.addEventListener("click", (e) => {
    const cancelBtn = e.target.closest("[data-cancel-request-id]");
    if (cancelBtn) {
      cancelRequest(cancelBtn.dataset.cancelRequestId);
    }
  });

  // Modal interactions (close, bookmark button, and Mentorship/Referral form submission)
  dom.closeModalBtn.addEventListener("click", closeProfileModal);

  dom.profileModal.addEventListener("click", (e) => {
    if (e.target === dom.profileModal || e.target.dataset.closeModal === "true") {
      closeProfileModal();
      return;
    }

    const bookmarkBtn = e.target.closest("[data-bookmark-id]");
    if (bookmarkBtn) {
      toggleBookmark(bookmarkBtn.dataset.bookmarkId);
    }
  });

  dom.profileModal.addEventListener("submit", (e) => {
    if (e.target.id === "connectionRequestForm") {
      e.preventDefault();
      const alumniId = e.target.dataset.alumniId;
      const type = document.getElementById("requestTypeSelect").value;
      const message = document.getElementById("requestMessageInput").value;
      if (message.trim().length < 10) {
        showStatusBanner("Please write at least 10 characters in your request note.", "error");
        return;
      }
      submitConnectionRequest(alumniId, type, message);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !dom.profileModal.classList.contains("hidden")) {
      closeProfileModal();
    }
  });
}

/**
 * Entry point: loads saved state, populates filters, renders directory, and binds events.
 */
function initApp() {
  state.alumni = loadAlumniFromStorage();
  state.bookmarks = loadBookmarksFromStorage();
  state.requests = loadRequestsFromStorage();

  // Apply persisted Light/Dark theme before rendering UI
  applyTheme(loadThemeFromStorage());

  // Start in immersive Landing Mode on initial page load
  document.body.classList.add("landing-mode");

  populateFilterDropdowns();
  renderDirectory();
  renderLandingView(state.alumni, state.bookmarks, state.requests, true);
  bindEvents();
}

document.addEventListener("DOMContentLoaded", initApp);
