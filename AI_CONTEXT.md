# AI_CONTEXT.md — ProTools Studio V2.0 Quick Context

Read `CONTINUE.md`, `ARCHITECTURE.md`, and `AGENTS.md` for full handover details.

- **Stack:** Astro 7 (`output: 'static'`) + React 19 + TypeScript strict + Tailwind CSS v4 + Lucide React + Zustand + React Hook Form + Zod + Dexie.js (IndexedDB) + Vitest + Playwright.
- **Branch:** `feature/protools-v2-migration` (V1 preserved on `main` and `checkpoint/v1-before-astro-migration`).
- **Live Tool:** Executive CV Studio at `/en/tools/cv-builder/` & `/km/tools/cv-builder/` (`src/features/cv-builder/`), preserving all 10 templates, A4 pagination, Print A4, lazy-loaded PDF & `.docx` export, and automatic non-destructive migration from V1 `localStorage['executive_cv_studio_data_v2']`.
- **Guides:** 8 bilingual guides in `src/content/guides/data.ts`.
- **AdSense Guard:** `src/config/advertising.ts` (`ADS_ENABLED = false`; strictly disabled on Khmer pages, CV editor, 404, and non-production hosts).
- **Mandatory Monthly Cost:** `$0` (GitHub + Cloudflare Pages Free static `dist/` build).
