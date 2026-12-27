/**
 * js/landing.js
 * ---------------------------------------------------------------------------
 * Controller for the interactive Opening Landing View (#landingView).
 *
 * Responsibilities:
 *   1. Selects 3 featured alumni (ideally 1 Prismatic, 1 Gold, 1 Silver) to
 *      showcase all card tiers in the interactive hero card fan.
 *   2. Animates live count-up metrics (respecting prefers-reduced-motion).
 *   3. Updates live Bento card badges (profiles, bookmarks, requests).
 *   4. Applies smooth mouse-tracking 3D tilt + glare on hero preview cards.
 */

const landingReducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

/**
 * Picks up to 3 featured alumni from the directory so the hero card fan
 * showcases diverse tiers: Prismatic (center), Gold (left), and Silver (right).
 *
 * @param {Array<Object>} alumniList
 * @returns {Array<Object>} Up to 3 alumni ordered [left, center, right]
 */
function getFeaturedLandingAlumni(alumniList) {
  if (!Array.isArray(alumniList) || alumniList.length === 0) return [];

  const prismatic = alumniList.find((a) => getAlumniCardTier(a).className === "tier-prismatic");
  const gold = alumniList.find((a) => getAlumniCardTier(a).className === "tier-gold");
  const silver = alumniList.find((a) => getAlumniCardTier(a).className === "tier-silver");

  // Place the Prismatic Principal Mentor front-and-center in the 3-card fan
  const picked = [];
  if (gold) picked.push(gold);
  if (prismatic) picked.push(prismatic);
  if (silver) picked.push(silver);

  // Fill any remaining slots if a custom uploaded dataset lacks one of the tiers
  for (const person of alumniList) {
    if (picked.length >= 3) break;
    if (!picked.some((p) => p.id === person.id)) {
      picked.push(person);
    }
  }

  return picked.slice(0, 3);
}

/**
 * Builds the compact trading-card markup for a featured hero preview card.
 * Clicking any preview card opens its full detailed profile modal.
 *
 * @param {Object} alumni
 * @param {number} slotIndex - 0 (left), 1 (center/featured), 2 (right)
 * @returns {string}
 */
function createHeroPreviewCardHTML(alumni, slotIndex) {
  const tier = getAlumniCardTier(alumni);
  const shortYear = String(alumni.graduationYear).slice(-2);
  const slotClass =
    slotIndex === 0 ? "fan-left" : slotIndex === 1 ? "fan-center" : "fan-right";

  const tagsMarkup = (alumni.techStack || [])
    .slice(0, 3)
    .map((skill) => `<span class="tech-tag">${escapeHtml(skill)}</span>`)
    .join("");

  return `
    <article
      class="trading-card hero-preview-card ${tier.className} ${slotClass}"
      data-id="${escapeHtml(alumni.id)}"
      tabindex="0"
      role="button"
      aria-label="Inspect featured alumni card for ${escapeHtml(alumni.name)} at ${escapeHtml(alumni.company)}"
    >
      <div class="card-top-bar">
        <h3 class="card-name">${escapeHtml(alumni.name)}</h3>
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
  `;
}

/**
 * Smoothly animates a numeric stat counter from 0 to `targetValue` using
 * requestAnimationFrame. Immediately sets the final value if reduced motion
 * is preferred or if the value is 0.
 *
 * @param {HTMLElement|null} el
 * @param {number} targetValue
 * @param {boolean} shouldAnimate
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
    // Ease-out cubic curve for a crisp deceleration at the end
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
 * Renders the full Landing View: featured card stack, live stat strip,
 * activity micro-pill, and Bento card dynamic counts.
 *
 * @param {Array<Object>} alumniList
 * @param {Array<string>} bookmarks
 * @param {Array<Object>} requests
 * @param {boolean} animateStats - Whether to run the count-up animation
 */
function renderLandingView(alumniList, bookmarks, requests, animateStats = true) {
  // 1. Render 3-card interactive hero stack
  const stackEl = document.getElementById("heroCardStack");
  if (stackEl) {
    const featured = getFeaturedLandingAlumni(alumniList);
    stackEl.innerHTML = featured
      .map((person, idx) => createHeroPreviewCardHTML(person, idx))
      .join("");
  }

  // 2. Compute live directory metrics
  const totalAlumni = alumniList.length;
  const availableMentors = alumniList.filter((a) => a.availableForMentorship).length;
  const partnerCompanies = new Set(alumniList.map((a) => a.company)).size;
  const uniqueTechStacks = new Set(alumniList.flatMap((a) => a.techStack || [])).size;

  // 3. Animate the 4 hero stat counters
  animateCountUp(document.getElementById("statTotalAlumni"), totalAlumni, animateStats);
  animateCountUp(document.getElementById("statAvailableMentors"), availableMentors, animateStats);
  animateCountUp(document.getElementById("statPartnerCompanies"), partnerCompanies, animateStats);
  animateCountUp(document.getElementById("statTechStacks"), uniqueTechStacks, animateStats);

  // 4. Keep personal activity & Bento badges live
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

/**
 * Attaches delegated mouse-tracking 3D tilt + specular glare to the hero card stack.
 * When the pointer leaves a card, removing inline `transform` smoothly snaps it
 * back into its fanned CSS resting position.
 *
 * @param {HTMLElement|null} stackContainer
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
    card.style.transform = `perspective(950px) translateY(-14px) scale(1.04) rotateX(${rotateX.toFixed(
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
