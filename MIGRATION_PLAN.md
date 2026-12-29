# MIGRATION_PLAN.md — ProTools Studio V1 → V2.0 (Astro + React + TypeScript)

## 1. Phase 0 Audit Summary (Baseline V1)
- **Git Branch Created:** `feature/protools-v2-migration` (branched cleanly from `main` at `d55429c`).
- **Recovery Checkpoints:**
  - `checkpoint/pre-redesign` (`18f17d8`) — Original static hub before V1 redesign.
  - `checkpoint/v1-before-astro-migration` (`d55429c`) — Completed static HTML/JS bilingual V1 before Astro V2 migration.
- **Uncommitted Changes:** None at audit start; `_private_backup/` remains strictly gitignored and untouched.
- **Existing V1 Stack:** Vanilla HTML5/CSS/JS, static generator (`scripts/build-pages.mjs`), vendored `html2canvas.min.js` & `jspdf.umd.min.js`, native browser OOXML `.docx` exporter (`tools/cv-studio/js/docx-exporter.js`), `localStorage` persistence.
- **Existing Storage Keys Audited (MUST Preserve via Backward-Compatible Migration):**
  - `executive_cv_studio_data_v2` — Active user CV document JSON (personal, photo, summary, experience, technicalSkills, professionalSkills, projects, education, certifications, languages, references, customSections, sectionsOrder, settings).
  - `executive_cv_studio_manual_snapshot_v2` — User manual snapshot backup.
  - `executive_cv_studio_theme` / `protools_theme_mode` — Theme preference (`light | dark | system`).
  - `protools_lang` — Interface language preference (`en | km`).
- **Existing Functional Tools Audited:**
  - **Executive CV Studio:** 10 templates (`modern-corporate`, `minimalist-ats`, `software-engineer`, `executive-professional`, `elegant-two-column`, `harvard-classic`, `swiss-clean-grid`, `navy-sidebar`, `right-sidebar`, `nordic-timeline`), 5 English+Khmer font presets, 5 corporate theme colors + custom color picker, live A4 pagination preview, Print A4, high-DPI PDF export, editable `.docx` export, photo upload/remove/restore, JSON export/import, bilingual UI switch.

## 2. Target V2.0 Stack
- **Static Site & Islands:** Astro (`output: 'static'`) + `@astrojs/react` + `@astrojs/sitemap`
- **UI & Styling:** React 19 + TypeScript (`strict: true`) + Tailwind CSS v4 (`@tailwindcss/vite`) + shadcn/ui-pattern accessible primitives (`Button`, `Card`, `Input`, `Badge`, `Accordion`, `Dialog`, `Tabs`) + `lucide-react`
- **State, Forms & Validation:** Zustand + React Hook Form + Zod
- **Local Persistence:** Dexie.js (IndexedDB) for multi-document CV storage & versioned drafts + `localStorage` for lightweight UI preferences + safe non-destructive migration from legacy `executive_cv_studio_data_v2`
- **Document Processing:** Lazy-loaded PDF export (`html2canvas` + `jspdf`, preserving existing battle-tested multi-page A4 sheet renderer) + preserved native OOXML `.docx` engine ported cleanly to TypeScript (zero server dependency, zero homepage bundle impact)
- **Quality & Testing:** Vitest (unit tests), Playwright (E2E + 9-viewport responsive tests), ESLint, Prettier, `astro check`
- **Hosting:** 100% static `dist/` output on GitHub + Cloudflare Pages Free (`$0/month` mandatory infrastructure cost)

## 3. Migration Risks & Mitigations
| Risk | Mitigation |
|---|---|
| Losing existing users' saved CVs in `localStorage` | On first load of V2 CV Studio, read & validate `executive_cv_studio_data_v2` via Zod, save into Dexie IndexedDB (`protools_cv_db`), and NEVER delete legacy keys until validated in IndexedDB. |
| Regressing any of the 10 CV templates or A4 pagination | Port `templates.css`, `print.css`, `templates.ts`, and A4 measurement pagination cleanly into `src/features/cv-builder/` and verify all 10 templates via Vitest + Playwright. |
| Heavy PDF/DOCX libs slowing down Homepage | Keep PDF (`html2canvas`, `jspdf`) and DOCX exporter modules dynamically imported (`import(...)`) ONLY when user clicks Export PDF / Export Word inside the CV Studio island. |
| AdSense policy violation on Khmer pages or CV editor | Enforce strict centralized `isAdsEligible()` in `src/config/advertising.ts` with `ADS_ENABLED = false`; never mount ad scripts on `/km/*`, CV editor, 404, or dev/preview builds. |
| Hardcoded domain in SEO tags | Read configurable `PUBLIC_SITE_URL` from `.env` (`.env.example` documented) with safe fallback. |

## 4. Rollback Plan
```powershell
git checkout checkpoint/v1-before-astro-migration
```
Or stay on `main` (which retains V1 until `feature/protools-v2-migration` is explicitly merged by the owner).
