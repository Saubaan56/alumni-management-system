# AMS — Alumni Management System

A centralised, client-side Alumni Directory built with **Semantic HTML5, CSS3, Vanilla JavaScript (ES6+), SheetJS, and Chart.js**. Designed for students to discover seniors across top Indian tech companies, request mentorship/referrals, bookmark favourite profiles, and explore live alumni analytics.

## Features

### Level 1 — MVP 1 (Core Mandatory)
- **Pre-loaded Realistic Dataset:** Ships with 12 alumni profiles across Indian tech companies (Razorpay, Google India, Swiggy, CRED, Microsoft IDC, Zerodha, Flipkart, Atlassian, PhonePe, Postman, Zomato, Amazon India).
- **Excel Upload & Parsing (SheetJS):** Upload `.xlsx`, `.xls`, or `.csv` files to import alumni directly in the browser, with duplicate detection and `localStorage` persistence.
- **1-Click Sample Excel Download:** Download a ready-to-use `sample-alumni.xlsx` template to test Excel uploading immediately.
- **Pokémon-Inspired Trading Cards:** Interactive collectible-style cards displaying alumni name, graduation year, company, designation, experience, availability, and tech stack tags.
- **Detailed Profile Modal:** Click (or press Enter on) any card to view full details and a direct LinkedIn profile link.
- **Live Search & Multi-Filters:** Instant search by name/company/role/skills, plus dynamic dropdown filters for **Company**, **Graduation Year**, and **Tech Stack**, along with a **Reset Filters** button.

### Level 2 — MVP 2 (Extended Functionality)
- **Mentorship & Referral Requests:** Submit Mentorship or Referral requests directly inside any alumni's profile modal. All requests persist in `localStorage` and can be tracked or withdrawn in the **My Requests** tab.
- **Bookmark / Favourite Alumni:** One-click star toggle on both trading cards and profile modals (persisted in `localStorage`), paired with a **Bookmarked Only** quick filter toggle.
- **Sorting & Mentorship Availability:** Sort alumni by **Experience (High → Low)**, **Graduation Year (Newest / Oldest)**, or **Company (A → Z)**; view live **Available / Busy** badges and filter with **Available Mentors Only**.
- **Alumni Statistics & Analytics Dashboard (Chart.js):** Dedicated **Analytics Dashboard** tab with 5 live KPI cards (Total Alumni, Available Mentors, Top Company, Bookmarked, Active Requests) and 2 Chart.js charts (**Alumni by Graduation Year** & **Top Tech Stacks**).

## Project Structure
```text
alumni-management-system/
├── index.html          # Semantic HTML5 layout, 3-tab views & profile modal
├── css/
│   └── style.css       # Monochrome minimalist design system, trading cards & dashboard styles
├── js/
│   ├── data.js         # Default mock alumni dataset (with mentorship availability)
│   ├── storage.js      # localStorage helpers for alumni, bookmarks & requests
│   ├── excel.js        # SheetJS Excel parsing & sample file generator
│   ├── charts.js       # Chart.js analytics dashboard & KPI calculations
│   └── app.js          # App state, search/filter/sort pipeline, bookmarks, requests & modal
└── README.md
```

## How to Run Locally
1. Clone or download this folder.
2. Open `index.html` directly in any modern browser (or use VS Code **Live Server**).
3. *(Optional)* Click **Sample Excel** to download `sample-alumni.xlsx`, then click **Upload Excel** to test live spreadsheet parsing and watch the Analytics Dashboard update automatically.

## Tech Stack
- **HTML5** (Semantic elements, ARIA tabs/dialogs)
- **CSS3** (Custom properties, CSS Grid, Flexbox, responsive breakpoints)
- **Vanilla JavaScript (ES6+)** (DOM manipulation, event delegation, `Array.filter`/`sort`, `localStorage`)
- **SheetJS (CDN)** for client-side Excel parsing & generation
- **Chart.js (CDN)** for responsive data visualizations

## Known Limitations (MVP 2)
- All data (alumni, bookmarks, requests) is stored locally in the browser's `localStorage` (no backend server).
- Dynamic card tiers/themes and dark mode toggle will be added in Level 3 (Extra Features).
