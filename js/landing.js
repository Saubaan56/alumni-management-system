/**
 * js/landing.js
 * ---------------------------------------------------------------------------
 * Controller for the immersive Opening Landing View (#landingView).
 *
 * Responsibilities:
 *   1. Selects 3 featured alumni (Prismatic, Gold, Silver) and renders them
 *      in an elevated floating 3-card fan with zero name/role truncation.
 *   2. Renders the dynamic Infinite Company Marquee from `state.alumni`.
 *   3. Powers the interactive "Match My Stack" skill picker (1–3 skills)
 *      with live match counts and avatar previews.
 *   4. Animates live count-up stats (respecting prefers-reduced-motion).
 *   5. Applies smooth mouse-tracking 3D tilt + glare on hero preview cards.
 */

const landingReducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

// Tracks the 1–3 tech stacks currently chosen in the "Match My Stack" widget
const landingState = {
  selectedStacks: []
};

/* ==========================================================================
   1. FEATURED 3-CARD HERO FAN
   ========================================================================== */

/**
 * Picks up to 3 featured alumni so the hero card fan showcases all 3 tiers:
 * Gold (left), Prismatic Principal Mentor (center), and Silver (right).
 *
 * @param {Array<Object>} alumniList
 * @returns {Array<Object>}
 */
function getFeaturedLandingAlumni(alumniList) {
  if (!Array.isArray(alumniList) || alumniList.length === 0) return [];

  const prismatic = alumniList.find((a) => getAlumniCardTier(a).className === "tier-prismatic");
  const gold = alumniList.find((a) => getAlumniCardTier(a).className === "tier-gold");
  const silver = alumniList.find((a) => getAlumniCardTier(a).className === "tier-silver");

  const picked = [];
  if (gold) picked.push(gold);
  if (prismatic) picked.push(prismatic);
  if (silver) picked.push(silver);

  for (const person of alumniList) {
    if (picked.length >= 3) break;
    if (!picked.some((p) => p.id === person.id)) {
      picked.push(person);
    }
  }

  return picked.slice(0, 3);
}

/**
 * Builds a single featured hero card wrapped in `.hero-card-slot`.
 * Wrapping separates CSS float/fan positioning (outer slot) from interactive
 * JS 3D tilt (inner card) so animations never overwrite each other.
 *
 * @param {Object} alumni
 * @param {number} slotIndex - 0 (left), 1 (center), 2 (right)
 * @returns {string}
 */
function createHeroPreviewCardHTML(alumni, slotIndex) {
  const tier = getAlumniCardTier(alumni);
  const shortYear = String(alumni.graduationYear).slice(-2);
  const slotClass =
    slotIndex === 0 ? "slot-left" : slotIndex === 1 ? "slot-center" : "slot-right";

  const tagsMarkup = (alumni.techStack || [])
    .slice(0, 3)
    .map((skill) => `<span class="tech-tag">${escapeHtml(skill)}</span>`)
    .join("");

  return `
    <div class="hero-card-slot ${slotClass}">
      <article
        class="trading-card hero-preview-card ${tier.className}"
        data-id="${escapeHtml(alumni.id)}"
        tabindex="0"
        role="button"
        aria-label="Inspect featured alumni card for ${escapeHtml(alumni.name)} at ${escapeHtml(alumni.company)}"
      >
        <div class="card-top-bar">
          <h3 class="card-name">${escapeHtml(alumni.name)}</h3>
          <span class="card-year-pill" aria-label="Class of ${escapeHtml(alumni.graduationYear)}">
            '${escapeHtml(shortYear)}
          </span>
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
            <span class="tier-badge ${tier.className}">
              <span aria-hidden="true">${tier.icon}</span> ${tier.label}
            </span>
            <span class="hero-card-exp">${escapeHtml(alumni.experienceYears)} yrs</span>
          </div>

          <div class="tech-tags">
            ${tagsMarkup}
          </div>
        </div>

        <div class="card-footer">
          <span class="card-stat">${escapeHtml(alumni.location)}</span>
          <span class="card-cta">Inspect &rarr;</span>
        </div>
      </article>
    </div>
  `;
}

/* ==========================================================================
   2. INFINITE COMPANY MARQUEE
   ========================================================================== */

/**
 * Populates the infinite horizontal marquee with all unique companies in
 * `alumniList`. Renders two identical groups side-by-side so CSS translating
 * from 0 -> -50% loops seamlessly.
 *
 * @param {Array<Object>} alumniList
 */
function renderCompanyMarquee(alumniList) {
  const track = document.getElementById("companyMarqueeTrack");
  if (!track) return;

  const companies = [...new Set(alumniList.map((a) => a.company))].sort((a, b) =>
    a.localeCompare(b)
  );

  const pillsMarkup = companies
    .map(
      (company) => `
      <button
        type="button"
        class="marquee-pill"
        data-marquee-company="${escapeHtml(company)}"
        title="Filter directory by ${escapeHtml(company)}"
      >
        <span class="marquee-pill-dot" aria-hidden="true"></span>
        ${escapeHtml(company)}
      </button>
    `
    )
    .join("");

  // Duplicate group once for a seamless 50% infinite CSS scroll loop
  track.innerHTML = `
    <div class="marquee-group">${pillsMarkup}</div>
    <div class="marquee-group" aria-hidden="true">${pillsMarkup}</div>
  `;
}

/* ==========================================================================
   3. INTERACTIVE "MATCH MY STACK" SKILL FINDER
   ========================================================================== */

/**
 * Picks up to 12 popular tech stack options from the current alumni dataset,
 * prioritizing common student skills first and filling by frequency.
 *
 * @param {Array<Object>} alumniList
 * @returns {Array<string>}
 */
function getFeaturedMatcherSkills(alumniList) {
  const skillCounts = {};
  alumniList.forEach((person) => {
    (person.techStack || []).forEach((skill) => {
      skillCounts[skill] = (skillCounts[skill] || 0) + 1;
    });
  });

  const preferredOrder = [
    "JavaScript",
    "Python",
    "React",
    "Node.js",
    "TypeScript",
    "Java",
    "Go",
    "SQL",
    "System Design",
    "Docker",
    "AWS",
    "CSS3"
  ];

  const availableSkills = Object.keys(skillCounts);
  const picked = preferredOrder.filter((skill) => availableSkills.includes(skill));

  // Add remaining skills sorted by frequency up to 12 pills total
  const remaining = availableSkills
    .filter((skill) => !picked.includes(skill))
    .sort((a, b) => skillCounts[b] - skillCounts[a]);

  return [...picked, ...remaining].slice(0, 12);
}

/**
 * Returns alumni whose techStack includes at least one of the selected skills,
 * ordered by highest number of matching skills first.
 *
 * @param {Array<Object>} alumniList
 * @param {Array<string>} selectedStacks
 * @returns {Array<Object>}
 */
function getStackMatchedAlumni(alumniList, selectedStacks) {
  if (!selectedStacks.length) return [];

  return alumniList
    .map((person) => {
      const matchCount = (person.techStack || []).filter((skill) =>
        selectedStacks.includes(skill)
      ).length;
      return { person, matchCount };
    })
    .filter((entry) => entry.matchCount > 0)
    .sort((a, b) => b.matchCount - a.matchCount || b.person.experienceYears - a.person.experienceYears)
    .map((entry) => entry.person);
}

/**
 * Renders the "Match My Stack" skill pills and live match summary.
 *
 * @param {Array<Object>} alumniList
 */
function renderStackMatcher(alumniList) {
  const pillsContainer = document.getElementById("stackMatcherPills");
  const messageEl = document.getElementById("stackMatchMessage");
  const avatarsEl = document.getElementById("stackMatchAvatars");
  const exploreBtn = document.getElementById("exploreMatchesBtn");
  const clearBtn = document.getElementById("clearMatcherBtn");

  if (!pillsContainer || !messageEl || !exploreBtn) return;

  const skills = getFeaturedMatcherSkills(alumniList);

  // Drop any previously selected skill that no longer exists in the dataset
  landingState.selectedStacks = landingState.selectedStacks.filter((s) => skills.includes(s));

  pillsContainer.innerHTML = skills
    .map((skill) => {
      const isSelected = landingState.selectedStacks.includes(skill);
      return `
        <button
          type="button"
          class="stack-pill ${isSelected ? "selected" : ""}"
          data-stack-pill="${escapeHtml(skill)}"
          aria-pressed="${isSelected}"
        >
          ${isSelected ? '<span aria-hidden="true">✓</span>' : ""}
          ${escapeHtml(skill)}
        </button>
      `;
    })
    .join("");

  const selected = landingState.selectedStacks;
  const matches = getStackMatchedAlumni(alumniList, selected);

  if (clearBtn) {
    clearBtn.classList.toggle("hidden", selected.length === 0);
  }

  if (selected.length === 0) {
    messageEl.textContent = "Select 1–3 skills above to see matching seniors in real time.";
    if (avatarsEl) avatarsEl.innerHTML = "";
    exploreBtn.disabled = true;
    return;
  }

  const plural = matches.length === 1 ? "alumnus" : "alumni";
  messageEl.textContent = `Found ${matches.length} ${plural} matching your stack (${selected.join(", ")})!`;

  if (avatarsEl) {
    const preview = matches.slice(0, 4);
    const overflow = matches.length - preview.length;
    avatarsEl.innerHTML =
      preview
        .map(
          (p) =>
            `<span class="matcher-mini-avatar" title="${escapeHtml(p.name)} (${escapeHtml(
              p.company
            )})">${escapeHtml(getInitials(p.name))}</span>`
        )
        .join("") +
      (overflow > 0
        ? `<span class="matcher-mini-avatar" title="${overflow} more">+${overflow}</span>`
        : "");
  }

  exploreBtn.disabled = matches.length === 0;
}

/**
 * Toggles a skill inside "Match My Stack" (enforcing a maximum of 3 selections).
 *
 * @param {string} skill
 * @param {Array<Object>} alumniList
 */
function toggleMatcherSkill(skill, alumniList) {
  const exists = landingState.selectedStacks.includes(skill);

  if (exists) {
    landingState.selectedStacks = landingState.selectedStacks.filter((s) => s !== skill);
  } else {
    if (landingState.selectedStacks.length >= 3) {
      showStatusBanner("Select up to 3 skills at a time — click one to deselect it.", "info");
      return;
    }
    landingState.selectedStacks = [...landingState.selectedStacks, skill];
  }

  renderStackMatcher(alumniList);
}

/* ==========================================================================
   4. LIVE STAT COUNT-UP & MASTER LANDING RENDERER
   ========================================================================== */

/**
 * Smoothly animates a numeric stat counter from 0 to `targetValue`.
 */
function animateCountUp(el, targetValue, shouldAnimate = true) {
  if (!el) return;

  const target = Math.max(0, Number(targetValue) || 0);
  if (!shouldAnimate || landingReducedMotionQuery.matches || target === 0) {
    el.textContent = String(target);
    return;
  }

  const durationMs = 680;
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min((now - startTime) / durationMs, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = String(Math.round(eased * target));

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = String(target);
    }
  }

  requestAnimationFrame(tick);
}

/**
 * Renders every dynamic part of the Opening Landing View.
 */
function renderLandingView(alumniList, bookmarks, requests, animateStats = true) {
  // 1. Featured 3-card hero stack
  const stackEl = document.getElementById("heroCardStack");
  if (stackEl) {
    const featured = getFeaturedLandingAlumni(alumniList);
    stackEl.innerHTML = featured
      .map((person, idx) => createHeroPreviewCardHTML(person, idx))
      .join("");
  }

  // 2. Infinite company marquee & interactive skill matcher
  renderCompanyMarquee(alumniList);
  renderStackMatcher(alumniList);

  // 3. Live network stats
  const totalAlumni = alumniList.length;
  const availableMentors = alumniList.filter((a) => a.availableForMentorship).length;
  const partnerCompanies = new Set(alumniList.map((a) => a.company)).size;
  const uniqueTechStacks = new Set(alumniList.flatMap((a) => a.techStack || [])).size;

  animateCountUp(document.getElementById("statTotalAlumni"), totalAlumni, animateStats);
  animateCountUp(document.getElementById("statAvailableMentors"), availableMentors, animateStats);
  animateCountUp(document.getElementById("statPartnerCompanies"), partnerCompanies, animateStats);
  animateCountUp(document.getElementById("statTechStacks"), uniqueTechStacks, animateStats);

  // 4. Activity counters & Bento badges
  const heroBookmarksEl = document.getElementById("heroBookmarksCount");
  const heroRequestsEl = document.getElementById("heroRequestsCount");
  const bentoDirectoryBadge = document.getElementById("bentoDirectoryBadge");
  const bentoMentorsBadge = document.getElementById("bentoMentorsBadge");
  const bentoRequestsBadge = document.getElementById("bentoRequestsBadge");

  if (heroBookmarksEl) heroBookmarksEl.textContent = String(bookmarks.length);
  if (heroRequestsEl) heroRequestsEl.textContent = String(requests.length);
  if (bentoDirectoryBadge) bentoDirectoryBadge.textContent = `${totalAlumni} Profiles`;
  if (bentoMentorsBadge) bentoMentorsBadge.textContent = `${availableMentors} Mentors`;
  if (bentoRequestsBadge) {
    bentoRequestsBadge.textContent = `${requests.length} Requests · ${bookmarks.length} Saved`;
  }
}

/* ==========================================================================
   5. HERO CARD 3D MOUSE-TRACKING TILT & GLARE
   ========================================================================== */

/**
 * Attaches delegated 3D perspective tilt + specular glare to `.hero-preview-card`.
 * Because the outer `.hero-card-slot` owns fan position & hover elevation,
 * tilting the inner card works seamlessly without fighting CSS animations.
 */
function bindHeroCardTilt(stackContainer) {
  if (!stackContainer) return;

  let activeCard = null;

  function clearTilt(card) {
    if (!card) return;
    card.classList.remove("tilting");
    card.style.transform = "";
    card.style.removeProperty("--glare-x");
    card.style.removeProperty("--glare-y");
  }

  stackContainer.addEventListener("mousemove", (event) => {
    if (landingReducedMotionQuery.matches) return;

    const card = event.target.closest(".hero-preview-card");
    if (card !== activeCard) {
      clearTilt(activeCard);
      activeCard = card;
    }

    if (!card) return;

    const rect = card.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width;
    const relY = (event.clientY - rect.top) / rect.height;

    const maxTiltDeg = 7;
    const rotateY = (relX - 0.5) * (maxTiltDeg * 2);
    const rotateX = (0.5 - relY) * (maxTiltDeg * 2);

    card.classList.add("tilting");
    card.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(
      2
    )}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    card.style.setProperty("--glare-x", `${(relX * 100).toFixed(1)}%`);
    card.style.setProperty("--glare-y", `${(relY * 100).toFixed(1)}%`);
  });

  stackContainer.addEventListener("mouseleave", () => {
    clearTilt(activeCard);
    activeCard = null;
  });
}
