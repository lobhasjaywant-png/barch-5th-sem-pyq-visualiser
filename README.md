# B.Arch 3rd Year (5th Sem) — PYQ Interactive Visualiser

An offline-ready, zero-build static web app covering **86 merged master PYQs** across **27 past papers** (Dec 2019 – Dec 2025) and **6 subjects** for B.Arch 3rd Year, 5th Semester (SPA New Delhi).

## Subjects Included

| Code | Subject | Papers Covered | Master PYQs | Page |
| :--- | :--- | :--- | :---: | :--- |
| **AR 5.02** | Building Construction | Dec 2019, 2022, 2023, 2024, 2025 | 12 | `building-construction.html` |
| **AR 5.03** | Theory of Structures 5 | Dec 2019, 2023, 2024, 2025 | 18 | `theory-of-structures.html` |
| **AR 5.04** | HVAC, Mech. Mobility & Fire Safety | Dec 2019, 2022, 2023, 2024, 2025 | 17 | `hvac-mobility-fire.html` |
| **AR 5.05** | Energy Systems & Renewables | Dec 2022, 2023, 2024, 2025 | 12 | `energy-systems-renewables.html` |
| **AR 5.06** | Estimating & Costing | Dec 2019, 2022, 2023, 2024, 2025 | 15 | `estimating-costing.html` |
| **AR 5.07** | History of Architecture 4 | Dec 2022, 2023, 2024, 2025 + Sem V Question Bank | 12 (+ 4 QB) | `history-of-architecture.html` |

## Features
- **Lecture & Syllabus Study Guides (Part I)** paired with **Consolidated Master PYQs (Part II)**, **Question Bank / Glossary Extras (Part III)**, and **Pre-Exam Revision Sheets (Part IV)**.
- **Exam-Ready Answers & Drawings**: Mental Models, structured exam answers, worked numericals, IS 456 / IS 800 / NBC-2016 / ECBC references, original exam-paper crops, and architectural plates.
- **Active Recall, Stylus Annotations & Progress**: *Test Yourself Mode* blurs answers, *Mark Revised* persists progress locally, and an HTML5 `<canvas>` annotation engine (`annotate.js`) supports Apple Pencil / S Pen / mouse markups with JSON export/import.
- **Accessible & Offline-Ready**: Full `prefers-reduced-motion` support, service worker caching (`sw.js`), and accessible `<svg>` titles/descriptions.

## Run Locally

- **Instant (no server needed):** Double-click `index.html` to open directly in any browser.
- **Local dev server:**
  ```bash
  npm run dev
  ```
- **Verify integrity & syntax:**
  ```bash
  npm run verify
  ```
