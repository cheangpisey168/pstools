# CONTINUE.md — Instant Handover Guide for ProTools Studio V2.0

## 1. Project Overview
**ProTools Studio V2.0** is a $0/month static bilingual (**English `/en/`** & **Khmer `/km/`**) productivity platform built with **Astro 7 + React 19 + TypeScript (strict) + Tailwind CSS v4 + Zustand + React Hook Form + Zod + Dexie.js (IndexedDB)**. Currently ships **Executive CV Studio** (10 templates, A4 live pagination, PDF & editable `.docx` export) and **8 bilingual educational guides**.

## 2. Current Branch & Phase
- **Git Branch:** `feature/protools-v2-migration` (safe recovery tags: `checkpoint/pre-redesign`, `checkpoint/v1-before-astro-migration`, and untouched V1 on `main`).
- **Completed:** Phases 0–12 complete; all automated checks green (`astro check`, `eslint`, `vitest`, `astro build`, `playwright`).
- **Remaining:** Owner review, add verified contact info in `src/content/pages.ts`, set `PUBLIC_SITE_URL`, merge to `main`, push to GitHub, and connect Cloudflare Pages (`DEPLOYMENT_KHMER.md`).

## 3. Important File Locations
- `astro.config.mjs` — Astro static build + React + Tailwind v4 + Sitemap config
- `src/config/tools.ts` — Centralized scalable tool registry
- `src/config/advertising.ts` — AdSense policy guard (`ADS_ENABLED = false`)
- `src/i18n/en.json` & `src/i18n/km.json` — All English & Khmer UI dictionaries
- `src/content/guides/data.ts` — All 8 bilingual educational guides
- `src/content/pages.ts` — About, Contact, Privacy, Terms, Cookie, Disclaimer pages
- `src/lib/database/cvDb.ts` — Dexie IndexedDB + V1 `localStorage` migration
- `src/features/cv-builder/` — Complete Executive CV Studio (React UI, Zustand store, 10 templates, lazy-loaded PDF & `.docx` exporters)
- `tests/unit/` & `tests/e2e/` — Vitest unit tests & Playwright E2E/9-viewport tests

## 4. Latest Verified Test Results
- `npm run check`: 59 files, 0 errors, 0 warnings
- `npm run lint`: 0 errors, 0 warnings
- `npm run test`: 10/10 Vitest unit tests passed
- `npm run build`: 38 static pages + `sitemap-index.xml` built
- `npm run test:e2e`: 4/4 Playwright suites passed (9 viewports × EN/KM, 0 overflows, 0 console errors, 0 ad requests, V1 migration + 10 templates + PDF & DOCX export verified)

## 5. Commands to Run
```powershell
npm run dev        # Local development
npm run check      # TypeScript + Astro check
npm run lint       # ESLint
npm run test       # Vitest unit tests
npm run build      # Production static build -> dist/
npm run preview    # Preview dist/ locally
npm run test:e2e   # Playwright E2E suite
```

## 6. Exact Next Implementation Steps
1. To launch live: follow `DEPLOYMENT_KHMER.md` (merge `feature/protools-v2-migration` → `main`, push to GitHub, connect Cloudflare Pages: Build `npm run build`, Output `dist`).
2. To build Tool #2 (Cover Letter Builder): create `src/features/cover-letter/`, add routes `src/pages/{en,km}/tools/cover-letter.astro`, and update `src/config/tools.ts`.

## 7. Recovery Instructions
```powershell
git checkout checkpoint/v1-before-astro-migration
```
