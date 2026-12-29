# PROJECT_PLAN.md — Audit Findings & Redesign Architecture

## 1. Phase 1 Audit Findings (Pre-Redesign Baseline)
- **Recovery Checkpoint Created:** Local Git tag `checkpoint/pre-redesign` at commit `18f17d8` (no remote push).
- **Existing Stack:** Pure static HTML5, vanilla CSS, vanilla ES6+ JavaScript, vendored `html2canvas.min.js` and `jspdf.umd.min.js`, local browser storage (`localStorage`). Zero build tools, zero backend servers, zero paid APIs.
- **Working Functionality Verified & Preserved:**
  - `tools/cv-studio/`: 10 templates, 5 bilingual font presets, 5 color themes + custom picker, A4 auto-pagination, Print A4, high-DPI PDF export, native `.docx` export, photo upload/remove/restore, JSON export/import, manual snapshot + auto-save (`executive_cv_studio_data_v2`, `executive_cv_studio_manual_snapshot_v2`).
- **Issues Identified in Baseline Hub (`18f17d8`):**
  - Header lacked clear navigation links (`Home`, `Tools`, `Guides`, `About`) and displayed an unnecessary `"1 Live Tool • Free Access"` badge.
  - Default theme started dark instead of accessible Light Mode default; no System preference option.
  - No bilingual `/en/` & `/km/` URLs, no `locales/*.json` translation dictionaries, and no in-place language switcher inside CV Studio.
  - Letter-only icon badges (`CV`, `CL`, `IN`, `PF`) instead of semantic SVG icons.
  - Coming Soon cards visually competed with the single live tool and displayed fake vote toasts.
  - Missing educational guides, FAQ accordion, About/Contact/Privacy/Terms/Cookie/Disclaimer pages, `sitemap.xml`, `robots.txt`, custom `404.html`, `_headers`, `_redirects`, Open Graph PNG, and Google AdSense policy guardrails.

## 2. Implementation Architecture Chosen
- **Static Bilingual Generation (`scripts/build-pages.mjs`):** Generates 34 crawlable static HTML pages (`/`, `/en/*`, `/km/*`, `/404.html`) plus `sitemap.xml`, `robots.txt`, `_headers`, `_redirects`, `assets/favicon.svg`, and `assets/og-cover.svg` (rendered to `assets/og-cover.png`).
- **Zero Framework Migration:** Preserved 100% of existing Executive CV Studio business logic, templates, storage keys, and exporters.
- **Strict AdSense Safety:** Added `shared/adsense.js` with `ADS_ENABLED = false`, excluding Khmer pages (`km`), CV editor (`cv-editor`), print/export flows, 404, and non-production hosts.

## 3. Rollback Plan
To revert all redesign changes back to the pre-redesign state locally:
```powershell
git checkout checkpoint/pre-redesign
```
Or create a recovery branch from the checkpoint:
```powershell
git checkout -b rollback/pre-redesign checkpoint/pre-redesign
```
