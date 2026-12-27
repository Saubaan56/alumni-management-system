# AMS — Alumni Management System

A centralised, client-side Alumni Directory built with **Semantic HTML5, CSS3, Vanilla JavaScript (ES6+), SheetJS, and Chart.js**. Designed for students to discover seniors across top Indian tech companies, request mentorship or referrals, bookmark favourite profiles, and explore live alumni analytics.

---

## Features

### Level 1 — MVP 1 (Core Mandatory)
- **Pre-loaded Realistic Dataset:** Ships with 12 alumni profiles across Indian tech companies (Razorpay, Google India, Swiggy, CRED, Microsoft IDC, Zerodha, Flipkart, Atlassian, PhonePe, Postman, Zomato, Amazon India).
- **Excel Upload & Parsing (SheetJS):** Upload `.xlsx`, `.xls`, or `.csv` files directly in the browser with flexible column-header normalization, validation, duplicate detection, and `localStorage` persistence.
- **1-Click Sample Excel Download:** Download a ready-to-use `sample-alumni.xlsx` template to test Excel uploading immediately.
- **Pokémon-Inspired Trading Cards:** Interactive collectible-style cards displaying alumni name, graduation year, company, designation, experience, availability, and tech stack tags.
- **Detailed Profile Modal:** Click (or press Enter on) any card to view full details and a direct LinkedIn profile link.
- **Live Search & Multi-Filters:** Instant search by name/company/role/skills, plus dynamic dropdown filters for **Company**, **Graduation Year**, and **Tech Stack**, along with a **Reset Filters** button.

### Level 2 — MVP 2 (Extended Functionality)
- **Mentorship & Referral Requests:** Submit Mentorship or Referral requests directly inside any alumni's profile modal. Requests persist in `localStorage` and can be tracked or withdrawn in the **My Requests** tab.
- **Bookmark / Favourite Alumni:** One-click star toggle on both trading cards and profile modals (persisted in `localStorage`), paired with a **Bookmarked Only** quick filter toggle.
- **Sorting & Mentorship Availability:** Sort alumni by **Experience (High → Low)**, **Graduation Year (Newest / Oldest)**, or **Company (A → Z)**; view live **Available / Busy** badges and filter with **Available Mentors Only**.
- **Alumni Statistics & Analytics Dashboard (Chart.js):** Dedicated **Analytics Dashboard** tab with 5 live KPI cards (Total Alumni, Available Mentors, Top Company, Bookmarked, Active Requests) and 2 Chart.js charts (**Alumni by Graduation Year** & **Top Tech Stacks**).

### Level 3 — Extra Features
- **Dynamic Pokémon-Inspired Card Tiers:** Automatically assigns visual rarity tiers based on experience and mentorship availability:
  - **✦ Principal Mentor (`Prismatic`):** 6+ years experience and available for mentorship (prismatic gradient header + indigo border).
  - **★ Senior (`Gold`):** 5+ years experience (warm gold accent border & badge).
  - **◆ Rising (`Silver`):** Under 5 years experience (crisp slate/silver border & badge).
- **Dark Mode Toggle (Persisted & Chart-Synced):** Clean light/dark theme switcher powered by CSS custom properties (`:root` + `[data-theme="dark"]`), persisted in `localStorage`, and automatically synced with Chart.js axis/gridline colors.
- **Immersive Opening Home / Landing View:** Full-screen product landing experience (hiding the app toolbar/tabs until you enter the directory) with a layered atmospheric mesh glow, floating 3-card interactive alumni fan with 3D tilt, an infinite hover-pausing Company Marquee, an interactive **"Match My Stack"** skill finder (1–3 skills) that pre-applies Directory filters, glassmorphic count-up stats, and a 4-card Quick-Access Feature Bento Grid.
- **Interactive 3D Card Tilt & Glare:** Smooth mouse-tracking 3D perspective tilt and soft specular glare on trading cards (respecting `prefers-reduced-motion`).
- **Top Mentors Leaderboard:** Ranked table of available mentors inside the Analytics Dashboard with direct 1-click profile access.
- **Floating Toast Notifications:** Instant feedback toasts for bookmarks, mentorship/referral requests, Excel imports, and filter resets.

---

## Project Structure
```text
alumni-management-system/
├── index.html          # Semantic HTML5 layout, 4 views (Home, Directory, Dashboard, Requests), theme toggle & modal
├── css/
│   └── style.css       # Monochrome minimalist design system, dark mode tokens & card tiers
├── js/
│   ├── data.js         # Default mock alumni dataset (12 realistic Indian tech profiles)
│   ├── storage.js      # localStorage helpers for alumni, bookmarks, requests & theme
│   ├── excel.js        # SheetJS Excel parsing, validation & sample .xlsx generator
│   ├── charts.js       # Theme-aware Chart.js analytics dashboard & mentor leaderboard
│   ├── landing.js      # Interactive Home screen: featured card fan, count-up stats & tilt
│   └── app.js          # Central state, tab navigation, search/filter/sort pipeline & modals
└── README.md
```

---

## Architecture

AMS runs 100% client-side using a unidirectional state-to-DOM flow (`state` → filter/sort → render → `localStorage`), with six focused vanilla ES6+ modules loaded in order via `defer`.

```mermaid
flowchart TD
    HTML["index.html (Layout & Views)"] --> CSS["css/style.css (Design Tokens & Dark Mode)"]
    HTML --> JS

    subgraph CDN["External Libraries (CDN)"]
        XLSX["SheetJS (XLSX)"]
        CHART["Chart.js"]
    end

    subgraph JS["Vanilla JS Modules (defer)"]
        DATA["js/data.js (Mock Alumni)"]
        STORAGE["js/storage.js (Persistence)"]
        EXCEL["js/excel.js (Excel I/O)"]
        CHARTS["js/charts.js (Charts & Leaderboard)"]
        LANDING["js/landing.js (Home Hero & Matcher)"]
        APP["js/app.js (State, Filters & Events)"]
    end

    LS[("localStorage (4 keys)")]
    DOM["Browser DOM"]

    DATA --> STORAGE
    STORAGE <--> LS
    XLSX --> EXCEL
    CHART --> CHARTS

    STORAGE --> APP
    EXCEL --> APP
    CHARTS --> APP
    LANDING <--> APP

    APP <--> DOM
    CHARTS --> DOM
    LANDING --> DOM
```

---

## Setup & How to Run Locally
1. Clone this repository or download the folder:
   ```bash
   git clone <your-repo-url>
   cd alumni-management-system
   ```
2. Open `index.html` directly in any modern browser (Chrome, Edge, Safari, Firefox), or launch it using the **Live Server** extension in VS Code.
3. **Quick Demo Walkthrough:**
   - Click **Sample Excel** to download `sample-alumni.xlsx`, then click **Upload Excel** to import 3 new alumni live.
   - Use search, Company/Year/Tech filters, **Sort By**, **Bookmarked Only**, and **Available Mentors Only**.
   - Click any card to open the detailed modal, bookmark the profile, or submit a **Mentorship / Referral** request.
   - Switch to **Analytics Dashboard** to view live Chart.js stats, and toggle **Dark Mode** in the top-right header to see both the UI and charts adapt immediately.

---

## Technologies Used
- **HTML5** — Semantic elements (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`), ARIA roles/labels.
- **CSS3** — CSS custom properties (`:root` & `[data-theme="dark"]`), CSS Grid, Flexbox, responsive media queries.
- **Vanilla JavaScript (ES6+)** — Modular scripts, event delegation, `Array.filter`/`sort`/`map`, `Set`, `FileReader`, `localStorage`.
- **SheetJS (CDN)** — Client-side `.xlsx`/`.xls`/`.csv` parsing and sample spreadsheet generation.
- **Chart.js (CDN)** — Responsive bar charts for graduation year and tech stack analytics.

---

## Known Limitations
- **Client-Side Persistence Only:** All data (imported alumni, bookmarks, mentorship/referral requests, and theme preference) is stored in the browser's `localStorage` rather than a remote backend database, so data does not sync across different devices or browsers.
- **CDN Dependency:** Excel parsing (SheetJS) and dashboard charts (Chart.js) require an active internet connection to load their CDN scripts; the core directory, search/filtering, bookmarks, and requests continue working offline.
- **Simulated Request Delivery:** Mentorship and referral requests are stored locally as `Pending` for demonstration purposes and do not send real emails or notifications.
