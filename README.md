# B.Arch 3rd Year (5th Sem) — PYQ Interactive Visualiser

An offline-ready, zero-build static web app covering **243 Previous Year Questions** across **21 exam papers** (Dec 2019 – Dec 2024) and **6 subjects** for B.Arch 3rd Year, 5th Semester (SPA New Delhi).

## Subjects Included

| Code | Subject | Papers | Questions | Page |
| :--- | :--- | :--- | :---: | :--- |
| **AR 5.02** | Building Construction | Dec 2019, 2022, 2023, 2024 | 26 | `building-construction.html` |
| **AR 5.03** | Theory of Structures 5 | Dec 2019, 2023, 2024 | 41 | `theory-of-structures.html` |
| **AR 5.04** | HVAC, Mech. Mobility & Fire Safety | Dec 2019, 2022, 2023, 2024 | 49 | `hvac-mobility-fire.html` |
| **AR 5.05** | Energy Systems & Renewables | Dec 2022, 2023, 2024 | 34 | `energy-systems-renewables.html` |
| **AR 5.06** | Estimating & Costing | Dec 2019, 2022, 2023, 2024 | 71 | `estimating-costing.html` |
| **AR 5.07** | History of Architecture 4 | Dec 2022, 2023, 2024 | 20 | `history-of-architecture.html` |

## Features
- **Step-by-Step Animated Diagrams** with clickable **Step Pills** (`Step 1..N` + `All`), playback speed (`0.65×` / `1×` / `1.5×`), and **Live Step Narration** explaining what happens at each step.
- **Interactive Hotspots** on diagram components with keyboard and click support.
- **Exam-Ready Answers**: 2-line Mental Model, structured exam answers, worked numericals, IS 456 / IS 800 / NBC-2016 references, and *What to Draw in Exam* checklists.
- **Active Recall & Progress**: *Test Yourself Mode* blurs answers for self-testing, *Mark Revised* persists progress locally, and *Copy Link* shares any specific question (`#BC-Q05`, `#TOS-Q12`, etc.).
- **Accessible & Reduced-Motion Ready**: Full `prefers-reduced-motion` support and accessible `<svg>` titles/descriptions.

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

## 3 Easiest Ways to Share a Live Link with Classmates

1. **Netlify Drop (10 seconds, no Git needed):**
   Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag-and-drop this entire folder. You get a shareable `https://...netlify.app` link immediately.
2. **GitHub Pages:**
   Create a new GitHub repository, upload all files from this folder (including `.nojekyll`), then enable **Settings → Pages → Deploy from branch (`main` / root)**.
3. **Vercel:**
   Run `npx vercel` inside this folder and follow the prompt to get a live `https://...vercel.app` URL.
