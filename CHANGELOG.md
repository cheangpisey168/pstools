# CHANGELOG.md — ProTools Studio

## [2.0.0] — Astro + React + TypeScript + Tailwind + Dexie Migration
### Added
- Migrated static platform to **Astro 7 (`output: 'static'`) + React 19 + TypeScript (strict) + Tailwind CSS v4 + Lucide React**.
- Added **Zustand**, **React Hook Form + Zod**, and **Dexie.js (IndexedDB)** multi-draft local storage with safe non-destructive migration from V1 `localStorage` (`executive_cv_studio_data_v2`).
- Built interactive Hero A4 CV template preview island (`Modern Corporate`, `Minimalist ATS`, `Navy Sidebar`).
- Expanded original bilingual educational guides from 6 to **8 complete EN & KM guides**.
- Added centralized `src/config/advertising.ts` + `<AdSlot />` component (`ADS_ENABLED = false`, strict Khmer/editor/export/404 exclusion).
- Added **Vitest** unit tests (10 tests), **Playwright** E2E & 9-viewport responsive tests (4 suites), **ESLint**, **Prettier**, and `astro check`.
- Added `.env.example`, `.nvmrc`, `public/_headers`, `public/_redirects`, `public/robots.txt`, and `@astrojs/sitemap`.
- Added full V2 handover documentation including Khmer deployment guide (`DEPLOYMENT_KHMER.md`).

### Preserved
- All 10 Executive CV Studio templates, 5 bilingual English/Khmer font presets, A4 live auto-pagination, Print A4, lazy-loaded high-DPI PDF export, and lazy-loaded native Microsoft Word (`.docx`) export.
- All user-entered CV content remains untouched when switching UI languages.

## [1.0.0] — Static Multi-Tool Hub & Bilingual Redesign
- Initial static HTML/CSS/JS bilingual hub + Executive CV Studio (`checkpoint/v1-before-astro-migration`).
