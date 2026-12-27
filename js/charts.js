/**
 * js/charts.js
 * ---------------------------------------------------------------------------
 * Alumni Statistics & Analytics Dashboard powered by Chart.js (CDN).
 *
 * Key Viva Concept:
 *   Chart.js binds each chart to a <canvas> element. Before re-rendering a
 *   chart (for example, after uploading a new Excel sheet), we MUST call
 *   `.destroy()` on the previous chart instance to prevent the
 *   "Canvas is already in use" error and memory leaks.
 */

// Module-level references to active Chart.js instances so we can destroy them cleanly
let gradYearChartInstance = null;
let techStackChartInstance = null;

/**
 * Computes summary KPI statistics from the alumni array, bookmarks, and requests.
 *
 * @param {Array<Object>} alumniList
 * @param {Array<string>} bookmarks
 * @param {Array<Object>} requests
 * @returns {Object}
 */
function computeDashboardStats(alumniList, bookmarks, requests) {
  const totalAlumni = alumniList.length;
  const availableMentors = alumniList.filter((a) => a.availableForMentorship).length;

  // Find the company with the highest number of alumni
  const companyCounts = {};
  alumniList.forEach((person) => {
    companyCounts[person.company] = (companyCounts[person.company] || 0) + 1;
  });

  let topCompany = "—";
  let topCompanyCount = 0;
  Object.entries(companyCounts).forEach(([company, count]) => {
    if (count > topCompanyCount) {
      topCompany = company;
      topCompanyCount = count;
    }
  });

  return {
    totalAlumni,
    availableMentors,
    topCompany,
    topCompanyCount,
    bookmarkedCount: bookmarks.length,
    requestsCount: requests.length
  };
}

/**
 * Renders the KPI summary cards and both Chart.js visualizations.
 *
 * @param {Array<Object>} alumniList
 * @param {Array<string>} bookmarks
 * @param {Array<Object>} requests
 */
function renderAnalyticsDashboard(alumniList, bookmarks, requests) {
  const stats = computeDashboardStats(alumniList, bookmarks, requests);

  // 1. Update KPI summary card values in the DOM
  const kpiTotal = document.getElementById("kpiTotalAlumni");
  const kpiMentors = document.getElementById("kpiAvailableMentors");
  const kpiTopCompany = document.getElementById("kpiTopCompany");
  const kpiBookmarked = document.getElementById("kpiBookmarked");
  const kpiRequests = document.getElementById("kpiRequests");

  if (kpiTotal) kpiTotal.textContent = stats.totalAlumni;
  if (kpiMentors) kpiMentors.textContent = stats.availableMentors;
  if (kpiTopCompany) {
    kpiTopCompany.textContent =
      stats.topCompanyCount > 0
        ? `${stats.topCompany} (${stats.topCompanyCount})`
        : "—";
  }
  if (kpiBookmarked) kpiBookmarked.textContent = stats.bookmarkedCount;
  if (kpiRequests) kpiRequests.textContent = stats.requestsCount;

  // Guard in case Chart.js CDN failed to load (e.g., offline mode)
  if (typeof Chart === "undefined") {
    console.warn("Chart.js library not loaded. Skipping chart rendering.");
    return;
  }

  renderGradYearChart(alumniList);
  renderTechStackChart(alumniList);
}

/**
 * Renders the "Alumni by Graduation Year" vertical bar chart.
 *
 * @param {Array<Object>} alumniList
 */
function renderGradYearChart(alumniList) {
  const canvas = document.getElementById("gradYearChart");
  if (!canvas) return;

  // Count alumni per graduation year
  const yearCounts = {};
  alumniList.forEach((person) => {
    const yr = String(person.graduationYear);
    yearCounts[yr] = (yearCounts[yr] || 0) + 1;
  });

  const sortedYears = Object.keys(yearCounts).sort((a, b) => Number(a) - Number(b));
  const counts = sortedYears.map((yr) => yearCounts[yr]);

  if (gradYearChartInstance) {
    gradYearChartInstance.destroy();
  }

  gradYearChartInstance = new Chart(canvas, {
    type: "bar",
    data: {
      labels: sortedYears,
      datasets: [
        {
          label: "Alumni Count",
          data: counts,
          backgroundColor: "#4f46e5",
          borderRadius: 6,
          maxBarThickness: 42
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            precision: 0,
            color: "#6b7280"
          },
          grid: {
            color: "#e5e7eb"
          }
        },
        x: {
          ticks: { color: "#4b5563" },
          grid: { display: false }
        }
      }
    }
  });
}

/**
 * Renders the "Top Tech Stacks" horizontal bar chart (top 8 skills).
 *
 * @param {Array<Object>} alumniList
 */
function renderTechStackChart(alumniList) {
  const canvas = document.getElementById("techStackChart");
  if (!canvas) return;

  // Aggregate frequency of every skill across all alumni
  const skillCounts = {};
  alumniList.forEach((person) => {
    (person.techStack || []).forEach((skill) => {
      skillCounts[skill] = (skillCounts[skill] || 0) + 1;
    });
  });

  // Sort skills descending by frequency and keep the top 8
  const topSkills = Object.entries(skillCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const labels = topSkills.map(([skill]) => skill);
  const values = topSkills.map(([, count]) => count);

  if (techStackChartInstance) {
    techStackChartInstance.destroy();
  }

  techStackChartInstance = new Chart(canvas, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Alumni with Skill",
          data: values,
          backgroundColor: "#059669",
          borderRadius: 6,
          maxBarThickness: 28
        }
      ]
    },
    options: {
      indexAxis: "y", // Horizontal bar chart for crisp skill label readability
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            precision: 0,
            color: "#6b7280"
          },
          grid: {
            color: "#e5e7eb"
          }
        },
        y: {
          ticks: { color: "#111827" },
          grid: { display: false }
        }
      }
    }
  });
}
