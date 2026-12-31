# PROGRESS.md — ProTools Studio V2.0

## Current Status
The local branch is `main`. GA4 integration is verified locally. No commit, push or deployment was made.

### GA4 integration
- The audit found an unused environment placeholder and no existing site tag. Added production-only bilingual opt-in, rejection and withdrawal, localized policies and a no-referrer measurement frame. Approved tag and collection endpoints in the Cloudflare CSP. AdSense stays disabled.
- Added `tool_open`, `guide_view`, `cv_template_select`, `cv_pdf_export`, `cv_word_export`, `cv_print`, `language_change` and `theme_change`. Downloads count at browser handoff or successful sharing. Printing counts a print request.
- Astro check passed for 70 files. ESLint passed. Vitest passed 13/13. Astro built 38 pages and the sitemap. Playwright passed 19/19, including seven mocked analytics tests, touch exports, custom font loading, photo processing, migration and all 10 templates. The print test stubs the native print dialog.
- Production stream configuration and live delivery remain unverified. See CONTINUE.md for the owner checks.

## Completed Phases
- [x] **Phase 0:** Audited V1, tagged `checkpoint/v1-before-astro-migration`, branched `feature/protools-v2-migration`, documented `MIGRATION_PLAN.md`.
- [x] **Phase 1:** Scaffolded Astro 7 (`output: 'static'`), React 19, TypeScript strict, Tailwind CSS v4, Lucide React, Zustand, React Hook Form, Zod, Dexie.js, Vitest, Playwright, ESLint, Prettier.
- [x] **Phase 2:** Implemented Light/Dark/System semantic design system (`src/styles/`) with zero FOUC and WCAG 2.2 AA focus states.
- [x] **Phase 3:** Redesigned bilingual homepage, tools directory, interactive Hero CV template preview, 4-column footer, mobile drawer, and FAQ accordion.
- [x] **Phase 4:** Built complete English & Khmer i18n (`src/i18n/en.json`, `src/i18n/km.json`) and localized static routes (`/en/*`, `/km/*`).
- [x] **Phase 5 & 6:** Migrated Executive CV Studio to React + TS + Zustand + React Hook Form + Zod + Dexie IndexedDB with non-destructive V1 `localStorage` migration, all 10 templates, A4 auto-pagination, Print A4, lazy-loaded PDF & `.docx` exports, and in-place EN/KM UI switching.
- [x] **Phase 7:** Implemented strict AdSense readiness (`src/config/advertising.ts`, `AdSlot.tsx`, `ADS_ENABLED = false`).
- [x] **Phase 8:** Authored 8 original bilingual educational guides + About, Contact, Privacy, Terms, Cookie, Disclaimer pages + `SEOHead.astro` + `@astrojs/sitemap` + `404.astro`.
- [x] **Phase 9 & 10:** Verified `astro check` (0 errors), `eslint` (0 errors), Vitest (10/10), `astro build` (38 pages in 949ms), and Playwright E2E (4/4 suites across 9 viewports 320–1920px, EN/KM, Light/Dark, V1 migration, PDF & DOCX exports).
- [x] **Phase 11 & 12:** Added `.env.example`, `.nvmrc`, `public/_headers`, `public/_redirects`, `DEPLOYMENT_KHMER.md`, and complete handover docs.

## Remaining User-Controlled Tasks
- [ ] Review V2.0 locally (`npm run dev` or `npm run preview`).
- [ ] Fill in verified contact details in `src/content/pages.ts`.
- [ ] Review the GA4 stream settings before release and confirm Realtime after release.
- [ ] Run live Lighthouse & Core Web Vitals checks against the deployed HTTPS domain.
