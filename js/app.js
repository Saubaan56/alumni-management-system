/**
 * js/app.js
 * ---------------------------------------------------------------------------
 * Main application controller for AMS (MVP 1).
 * Architecture:
 *   1. Central `state` object holds all alumni and current filter selections.
 *   2. Pure filtering function (`getFilteredAlumni`) derives the visible list.
 *   3. Render functions update the DOM cleanly whenever state changes.
 *   4. Event listeners connect user interactions (search, filters, Excel upload,
 *      card clicks, modal close) back to state updates.
 */

/* ==========================================================================
   1. APPLICATION STATE
   ========================================================================== */
const state = {
  alumni: [],
  filters: {
    search: "",
    company: "",
    year: "",
    tech: ""
  }
};

/* ==========================================================================
   2. DOM ELEMENT REFERENCES
   Cached once at startup to avoid repeated document.getElementById calls.
   ========================================================================== */
const dom = {
  searchInput: document.getElementById("searchInput"),
  companyFilter: document.getElementById("companyFilter"),
  yearFilter: document.getElementById("yearFilter"),
  techFilter: document.getElementById("techFilter"),
  resetFiltersBtn: document.getElementById("resetFiltersBtn"),
  emptyResetBtn: document.getElementById("emptyResetBtn"),
  resultsCount: document.getElementById("resultsCount"),
  alumniGrid: document.getElementById("alumniGrid"),
  emptyState: document.getElementById("emptyState"),
  statusBanner: document.getElementById("statusBanner"),
  excelFileInput: document.getElementById("excelFileInput"),
  downloadSampleBtn: document.getElementById("downloadSampleBtn"),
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
 *
 * @param {string} value
 * @returns {string}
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
 *
 * @param {string} name
 * @returns {string}
 */
function getInitials(name) {
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Displays a temporary feedback banner (for Excel upload success or errors).
 *
 * @param {string} message
 * @param {"success" | "error"} type
 */
let bannerTimerId = null;
function showStatusBanner(message, type = "success") {
  dom.statusBanner.textContent = message;
  dom.statusBanner.className = `status-banner ${type}`;

  if (bannerTimerId) clearTimeout(bannerTimerId);
  bannerTimerId = setTimeout(() => {
    dom.statusBanner.classList.add("hidden");
  }, 5000);
}

/* ==========================================================================
   4. FILTER DROPDOWN POPULATION & FILTERING LOGIC
   ========================================================================== */

/**
 * Populates Company, Graduation Year, and Tech Stack dropdowns dynamically
 * from `state.alumni`. Preserves current selections if they still exist.
 */
function populateFilterDropdowns() {
  // Collect unique values using Set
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
 * Returns the subset of `state.alumni` matching all active search & filter criteria.
 *
 * @returns {Array<Object>}
 */
function getFilteredAlumni() {
  const query = state.filters.search.trim().toLowerCase();
  const { company, year, tech } = state.filters;

  return state.alumni.filter((person) => {
    // 1. Live search matches name, company, designation, or tech stack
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

    // 2. Exact match filters for dropdowns
    if (company && person.company !== company) return false;
    if (year && String(person.graduationYear) !== year) return false;
    if (tech && !person.techStack.includes(tech)) return false;

    return true;
  });
}

/* ==========================================================================
   5. RENDERING TRADING CARDS
   ========================================================================== */

/**
 * Builds the HTML markup for a single Pokémon-inspired alumni trading card.
 *
 * @param {Object} alumni
 * @returns {string}
 */
function createTradingCardHTML(alumni) {
  const shortYear = String(alumni.graduationYear).slice(-2);
  const visibleTags = alumni.techStack.slice(0, 4);
  const extraCount = alumni.techStack.length - visibleTags.length;

  const tagsMarkup = visibleTags
    .map((skill) => `<span class="tech-tag">${escapeHtml(skill)}</span>`)
    .join("");

  const extraTagMarkup =
    extraCount > 0 ? `<span class="tech-tag">+${extraCount}</span>` : "";

  return `
    <article
      class="trading-card"
      data-id="${escapeHtml(alumni.id)}"
      tabindex="0"
      role="button"
      aria-label="View profile of ${escapeHtml(alumni.name)} at ${escapeHtml(alumni.company)}"
    >
      <div class="card-top-bar">
        <h2 class="card-name">${escapeHtml(alumni.name)}</h2>
        <span class="card-year-pill">Class of '${escapeHtml(shortYear)}</span>
      </div>

      <div class="card-showcase">
        <div class="card-avatar" aria-hidden="true">${escapeHtml(getInitials(alumni.name))}</div>
        <div class="card-role-info">
          <p class="card-company">${escapeHtml(alumni.company)}</p>
          <p class="card-designation">${escapeHtml(alumni.designation)}</p>
        </div>
      </div>

      <div class="card-body">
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
 * Re-renders the card grid, result count, and empty state based on current filters.
 */
function renderDirectory() {
  const filtered = getFilteredAlumni();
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

/* ==========================================================================
   6. DETAILED PROFILE MODAL
   ========================================================================== */

/**
 * Opens the detailed profile modal for a given alumni ID.
 *
 * @param {string} alumniId
 */
function openProfileModal(alumniId) {
  const person = state.alumni.find((item) => item.id === alumniId);
  if (!person) return;

  const techMarkup = person.techStack
    .map((skill) => `<span class="tech-tag">${escapeHtml(skill)}</span>`)
    .join("");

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

      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" data-close-modal="true">
          Close
        </button>
        <a
          href="${escapeHtml(person.linkedin)}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-primary"
        >
          View LinkedIn Profile &nearr;
        </a>
      </div>
    </div>
  `;

  dom.profileModal.classList.remove("hidden");
  document.body.style.overflow = "hidden"; // Prevent background scrolling while modal is open
}

/**
 * Closes the profile modal and restores page scroll.
 */
function closeProfileModal() {
  dom.profileModal.classList.add("hidden");
  document.body.style.overflow = "";
}

/* ==========================================================================
   7. EVENT HANDLERS & INITIALIZATION
   ========================================================================== */

/**
 * Resets all active search & dropdown filters back to default.
 */
function resetAllFilters() {
  state.filters = { search: "", company: "", year: "", tech: "" };
  dom.searchInput.value = "";
  dom.companyFilter.value = "";
  dom.yearFilter.value = "";
  dom.techFilter.value = "";
  renderDirectory();
}

/**
 * Handles Excel file selection, parses records via js/excel.js, deduplicates
 * by (name + company), persists to localStorage, and re-renders the UI.
 */
async function handleExcelUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const importedAlumni = await parseAlumniExcelFile(file);

    // Avoid adding duplicate entries if the same spreadsheet is uploaded twice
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
      // Prepend newly uploaded alumni so they appear right at the top of the grid
      state.alumni = [...newRecords, ...state.alumni];
      saveAlumniToStorage(state.alumni);
      populateFilterDropdowns();
      renderDirectory();
      showStatusBanner(
        `Successfully imported ${newRecords.length} alumni from "${file.name}".`,
        "success"
      );
    }
  } catch (error) {
    showStatusBanner(error.message, "error");
  } finally {
    // Reset input value so the user can re-upload the same file if needed
    event.target.value = "";
  }
}

/**
 * Attaches all DOM event listeners once on startup.
 */
function bindEvents() {
  // Search & Filter listeners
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
    renderDirectory();
  });

  dom.resetFiltersBtn.addEventListener("click", resetAllFilters);
  dom.emptyResetBtn.addEventListener("click", resetAllFilters);

  // Excel upload & sample template download
  dom.excelFileInput.addEventListener("change", handleExcelUpload);
  dom.downloadSampleBtn.addEventListener("click", downloadSampleExcelTemplate);

  // Event Delegation on the card grid: one listener handles clicks on all cards
  dom.alumniGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".trading-card");
    if (card) {
      openProfileModal(card.dataset.id);
    }
  });

  // Keyboard accessibility: open card modal when pressing Enter or Space on a focused card
  dom.alumniGrid.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const card = e.target.closest(".trading-card");
      if (card) {
        e.preventDefault();
        openProfileModal(card.dataset.id);
      }
    }
  });

  // Modal close listeners (X button, backdrop click, inner Close button, Escape key)
  dom.closeModalBtn.addEventListener("click", closeProfileModal);

  dom.profileModal.addEventListener("click", (e) => {
    if (e.target === dom.profileModal || e.target.dataset.closeModal === "true") {
      closeProfileModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !dom.profileModal.classList.contains("hidden")) {
      closeProfileModal();
    }
  });
}

/**
 * Entry point: loads initial data, populates filters, renders cards, and binds events.
 */
function initApp() {
  state.alumni = loadAlumniFromStorage();
  populateFilterDropdowns();
  renderDirectory();
  bindEvents();
}

// Start the application once the DOM is ready
document.addEventListener("DOMContentLoaded", initApp);
