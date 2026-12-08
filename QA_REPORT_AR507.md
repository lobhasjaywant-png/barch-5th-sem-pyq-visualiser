# Technical & Functional QA Report — AR 5.07 (History of Architecture IV)

**Live URL:** `https://lobhasjaywant-png.github.io/barch-5th-sem-pyq-visualiser/history-of-architecture.html`  
**Build Version Verified:** `v20261208i`  
**QA Date:** 2026-12-08

---

## 1. Automated Repository Verification (`npm run verify`)
- **Command:** `npm run verify` (`python scripts/verify.py`)
- **Result:** **PASSED** (`exit code 0`)
- **Scope Verified:**
  - `building-construction.html`: `12/12` cards | Visuals & Accessible SVGs OK
  - `theory-of-structures.html`: `18/18` cards | Visuals & Accessible SVGs OK
  - `hvac-mobility-fire.html`: `17/17` cards | Visuals & Accessible SVGs OK
  - `energy-systems-renewables.html`: `12/12` cards | Visuals & Accessible SVGs OK
  - `estimating-costing.html`: `15/15` cards | Visuals & Accessible SVGs OK
  - `history-of-architecture.html`: `12/12` cards | Visuals & Accessible SVGs OK
  - Total: **86 questions**, **18 accessible SVGs**, **378 local images**, `#guideToc` ↔ `.chapter[id]` invariant verified, Node JS syntax check `True`.

---

## 2. Live Browser QA Results (`v20261208i`)

| Test Area | Check Performed | Observed Result | Status |
|---|---|---|---|
| **Assets & Console** | Loaded `styles.css?v=20261208i`, `annotate.js?v=20261208i`, `core.js?v=20261208i` | All HTTP 200; **0 console/page errors** across all interactions | **PASS** |
| **Initial Empty State** | Checked `#emptyState` visibility on initial load | Hidden (`isVisible() === false`), all 12 PYQ cards visible | **PASS** |
| **Search Filtering** | Searched `"Lutyens"`, `"zzzznotfound"`, then cleared | `"Lutyens"` → 3 cards (`HOA-Q01`, `HOA-Q03`, `HOA-Q06`); `"zzzznotfound"` → `#emptyState` shown; clear → 12 cards restored | **PASS** |
| **Session & Repeat Filters** | Selected `Dec 2025`, toggled `#repeatOnly`, reset to `All` | `Dec 2025` → 6 cards (`Q01, Q02, Q03, Q06, Q08, Q12`); reset → 12 cards | **PASS** |
| **Active Recall & Progress** | Clicked `Test Yourself`, marked `HOA-Q01` revised, reloaded page, unmarked | `0/12` → `1/12` (`Revised ✓`), persisted across reload, reset cleanly to `0/12` | **PASS** |
| **Sidebar TOC & Tabs** | Verified `#guideToc` (`Ch.1`–`Ch.13`), `#jumpList` (`Q01`–`Q12`), `#qbToc` (`QB-01`–`04`), `#revisionToc` (`L01`–`L13`), and `guide`/`qa`/`all` tabs | All 4 sidebar groups populated; `data-view-mode` tabs scope Parts I–IV cleanly | **PASS** |
| **Dark Mode & Contrast** | Toggled `#themeToggle` (`Dark` → `Light`) | `html[data-theme="dark"]` legible with high contrast on `#rev-recall` & `#HOA-Q01` | **PASS** |
| **Architect Recall & Sources** | Checked `#rev-recall` in Part IV | Visible (`textLen: 1473`), 8-row recall table + primary bibliography rendered | **PASS** |
| **Images & Layout Overflow** | Scrolled all 112 visible `<img>` tags; tested `1280×800` & `390×844` | All 112 images loaded (HTTP 200); **0 horizontal page overflow** (tables scroll inside `.table-scroll`) | **PASS** |

---

## 3. Changes Implemented & Known Limitations
- **Fixed Bugs Found During Audit:**
  1. Restored missing `.chapter` class on `ch-1`–`ch-13` (which had left `#guideToc` empty) and added a permanent `#guideToc` ↔ `.chapter[id]` guard in `scripts/verify.py`.
  2. Scoped `styles.css` `[data-view-mode]` rules so Part III (`#questionBankPart`) and Part IV (`#quickRevisionPart`) hide cleanly in `Study Guide` / `Solved PYQs` tabs.
  3. Applied 22+ historical, technical, and interpretive corrections across `history-of-architecture.html` (detailed in `AUDIT_AR507_HISTORY_OF_ARCHITECTURE.md`).
- **Known Limitations:**
  - Original scanned PDFs/images in `scratch/pages/` cover Dec 2022, Dec 2023, Dec 2024, and Dec 2025; no pre-2022 HOA papers exist in the local archive, so trend frequencies reflect the 4-year archive only.
