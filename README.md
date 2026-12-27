# AMS — Alumni Management System

A centralised, client-side Alumni Directory built with **Semantic HTML5, CSS3, Vanilla JavaScript (ES6+), and SheetJS**. Designed for students to discover seniors across top Indian tech companies, explore their tech stacks, and connect via LinkedIn.

## Features (Level 1 — MVP 1)
- **Pre-loaded Realistic Dataset:** Ships with 12 alumni profiles across Indian tech companies (Razorpay, Google India, Swiggy, CRED, Microsoft IDC, Zerodha, Flipkart, Atlassian, PhonePe, Postman, Zomato, Amazon India).
- **Excel Upload & Parsing (SheetJS):** Upload `.xlsx`, `.xls`, or `.csv` files to import alumni directly in the browser, with duplicate detection and `localStorage` persistence.
- **1-Click Sample Excel Download:** Download a ready-to-use `sample-alumni.xlsx` template to test Excel uploading immediately.
- **Pokémon-Inspired Trading Cards:** Interactive collectible-style cards displaying alumni name, graduation year, company, designation, experience, and tech stack tags.
- **Detailed Profile Modal:** Click (or press Enter on) any card to view the full bio, stats, complete tech stack, and a direct LinkedIn profile link.
- **Live Search & Multi-Filters:** Instant search by name/company/role/skills, plus dynamic dropdown filters for **Company**, **Graduation Year**, and **Tech Stack**, along with a **Reset Filters** button.

## Project Structure
```text
alumni-management-system/
├── index.html          # Semantic HTML5 layout & modal markup
├── css/
│   └── style.css       # Monochrome minimalist design system & trading card styles
├── js/
│   ├── data.js         # Default mock alumni dataset
│   ├── storage.js      # localStorage read/write helpers
│   ├── excel.js        # SheetJS Excel parsing & sample file generator
│   └── app.js          # App state, search/filter logic, card rendering & modal
└── README.md
```

## How to Run Locally
1. Clone or download this folder.
2. Open `index.html` directly in any modern browser (or use VS Code **Live Server**).
3. *(Optional)* Click **Sample Excel** to download `sample-alumni.xlsx`, then click **Upload Excel** to test live spreadsheet parsing.

## Tech Stack
- **HTML5** (Semantic elements, ARIA attributes)
- **CSS3** (Custom properties, CSS Grid, Flexbox, responsive breakpoints)
- **Vanilla JavaScript (ES6+)** (DOM manipulation, event delegation, `Array.filter`, `localStorage`)
- **SheetJS (CDN)** for client-side Excel parsing and generation

## Known Limitations (MVP 1)
- Data is stored locally in the browser's `localStorage` (no backend database).
- Mentorship/referral requests, bookmarks, analytics dashboard, and dark mode will be added in MVP 2 and Extra Features.
