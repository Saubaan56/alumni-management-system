/**
 * js/excel.js
 * ---------------------------------------------------------------------------
 * Handles Excel (.xlsx / .xls / .csv) file parsing and sample template
 * generation using the SheetJS (XLSX) library loaded via CDN.
 */

/**
 * Normalizes a raw row object from SheetJS into our standard alumni schema.
 * Accepts flexible column header names (e.g., "Graduation Year", "graduationYear", "Year")
 * so users don't get stuck on minor capitalization or spacing differences.
 *
 * @param {Object} rawRow - Single row returned by XLSX.utils.sheet_to_json()
 * @param {number} index  - Row index used to create a unique fallback ID
 * @returns {Object|null} Normalized alumni object, or null if required fields are missing
 */
function normalizeExcelRow(rawRow, index) {
  // Build a lowercase, space-stripped lookup map for the row's keys
  const normalized = {};
  Object.keys(rawRow).forEach((key) => {
    const cleanKey = key.toLowerCase().replace(/[\s_-]+/g, "");
    normalized[cleanKey] = rawRow[key];
  });

  const name = String(normalized.name || normalized.alumniname || "").trim();
  const company = String(normalized.company || normalized.organization || "").trim();
  const designation = String(
    normalized.designation || normalized.role || normalized.title || "Software Engineer"
  ).trim();

  // Name and Company are the minimum required fields for a valid alumni card
  if (!name || !company) {
    return null;
  }

  const currentYear = new Date().getFullYear();
  const parsedYear = parseInt(
    normalized.graduationyear || normalized.gradyear || normalized.year || currentYear - 2,
    10
  );
  const graduationYear = Number.isNaN(parsedYear) ? currentYear - 2 : parsedYear;

  // Estimate experience from graduation year if not explicitly provided
  const parsedExp = parseInt(normalized.experience || normalized.experienceyears, 10);
  const experienceYears = Number.isNaN(parsedExp)
    ? Math.max(1, currentYear - graduationYear)
    : Math.max(0, parsedExp);

  // Split comma-separated tech stack strings into a clean array
  const rawTech = String(
    normalized.techstack || normalized.skills || normalized.tech || "JavaScript"
  );
  const techStack = rawTech
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  // Ensure LinkedIn URL has a valid protocol
  let linkedin = String(normalized.linkedin || normalized.linkedinurl || "").trim();
  if (linkedin && !linkedin.startsWith("http://") && !linkedin.startsWith("https://")) {
    linkedin = "https://" + linkedin;
  }
  if (!linkedin) {
    // Fallback LinkedIn search URL if omitted in spreadsheet
    linkedin = `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(
      `${name} ${company}`
    )}`;
  }

  const location = String(normalized.location || normalized.city || "India").trim();
  const bio = String(
    normalized.bio ||
      `${designation} at ${company} (Class of ${graduationYear}). Open to connecting with juniors.`
  ).trim();

  // Parse optional mentorship availability column (defaults to true if omitted)
  const rawAvail = String(
    normalized.mentorship || normalized.available || normalized.availableformentorship || "yes"
  )
    .trim()
    .toLowerCase();
  const availableForMentorship = !["no", "false", "0", "busy", "unavailable"].includes(rawAvail);

  return {
    id: `excel-${Date.now()}-${index}`,
    name,
    company,
    designation,
    graduationYear,
    experienceYears,
    location,
    techStack: techStack.length > 0 ? techStack : ["Generalist"],
    linkedin,
    availableForMentorship,
    bio
  };
}

/**
 * Reads an uploaded Excel/CSV File object via FileReader + SheetJS and
 * returns a Promise resolving to an array of validated alumni objects.
 *
 * @param {File} file
 * @returns {Promise<Array<Object>>}
 */
function parseAlumniExcelFile(file) {
  return new Promise((resolve, reject) => {
    if (typeof XLSX === "undefined") {
      reject(new Error("SheetJS library failed to load. Please check your internet connection."));
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        // Convert file bytes into a Uint8Array so SheetJS can read .xlsx, .xls, and .csv
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: "array" });

        // Read the first worksheet in the workbook
        const firstSheetName = workbook.SheetNames[0];
        if (!firstSheetName) {
          reject(new Error("The uploaded Excel file has no sheets."));
          return;
        }

        const worksheet = workbook.Sheets[firstSheetName];
        const rawRows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

        if (!rawRows.length) {
          reject(new Error("The spreadsheet is empty. Add at least one alumni row."));
          return;
        }

        const validAlumni = rawRows
          .map((row, idx) => normalizeExcelRow(row, idx))
          .filter(Boolean);

        if (!validAlumni.length) {
          reject(
            new Error(
              'No valid rows found. Ensure your sheet has at least "Name" and "Company" columns.'
            )
          );
          return;
        }

        resolve(validAlumni);
      } catch (err) {
        reject(new Error("Could not parse the file. Please upload a valid .xlsx, .xls, or .csv file."));
      }
    };

    reader.onerror = () => {
      reject(new Error("Failed to read the selected file."));
    };

    reader.readAsArrayBuffer(file);
  });
}

/**
 * Generates and triggers a download for a ready-to-use sample Excel file
 * (`sample-alumni.xlsx`) so students/evaluators can test Excel import in 1 click.
 */
function downloadSampleExcelTemplate() {
  if (typeof XLSX === "undefined") {
    alert("SheetJS library is still loading or offline. Please check your connection.");
    return;
  }

  const sampleRows = [
    {
      Name: "Ishaan Chatterjee",
      Company: "Freshworks",
      Designation: "Frontend Engineer",
      "Graduation Year": 2022,
      "Tech Stack": "JavaScript, HTML5, CSS3, Ember.js",
      LinkedIn: "https://www.linkedin.com/in/ishaan-chatterjee-dev",
      Location: "Chennai",
      Mentorship: "Yes",
      Bio: "Builds customer support web apps at Freshworks. Happy to guide juniors on frontend projects."
    },
    {
      Name: "Tanvi Joshi",
      Company: "BrowserStack",
      Designation: "Senior Software Engineer",
      "Graduation Year": 2020,
      "Tech Stack": "Node.js, React, Docker, Testing",
      LinkedIn: "https://www.linkedin.com/in/tanvi-joshi-bstack",
      Location: "Mumbai",
      Mentorship: "No",
      Bio: "Works on cross-browser cloud testing infrastructure at BrowserStack."
    },
    {
      Name: "Devansh Patel",
      Company: "Meesho",
      Designation: "Backend SDE-2",
      "Graduation Year": 2021,
      "Tech Stack": "Java, Spring Boot, Kafka, MySQL",
      LinkedIn: "https://www.linkedin.com/in/devansh-patel-meesho",
      Location: "Bengaluru",
      Mentorship: "Yes",
      Bio: "Focuses on high-scale e-commerce catalog services and mentoring students for SDE roles."
    }
  ];

  // Create a new workbook, attach our sample JSON as a worksheet, and download
  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Alumni");
  XLSX.writeFile(workbook, "sample-alumni.xlsx");
}
