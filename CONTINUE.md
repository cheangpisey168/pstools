# CONTINUE.md — Instant Handover Guide for ProTools Studio V2.0

## 1. Project Overview
**ProTools Studio V2.0** is a $0/month static bilingual (**English `/en/`** & **Khmer `/km/`**) productivity platform built with **Astro 7 + React 19 + TypeScript (strict) + Tailwind CSS v4 + Zustand + React Hook Form + Zod + Dexie.js (IndexedDB)**. Currently ships **Executive CV Studio** (10 templates, A4 live pagination, PDF & editable `.docx` export) and **8 bilingual educational guides**.

## 2. Current Branch & Phase
- The local branch is `main`. Cloudflare Pages builds the static site from GitHub. The GA4 work and the iOS Safari / WebKit PDF profile photo fix are local and uncommitted.
- Production uses `https://pstools.pages.dev`. Set `PUBLIC_GA4_ID` only in the Production build environment. No API secret is needed. Leave Preview unset. A build is required after changing the ID.
- Keep Google AdSense disabled. Do not add another Google tag through a layout, Cloudflare or Tag Manager.

### iOS PDF Profile Photo Fix Handoff
- `src/features/cv-builder/services/imageProcessor.ts` normalizes uploaded photos via memory-safe Blob URLs (with `FileReader` fallback), preserves EXIF orientation and PNG transparency, rasterizes SVG placeholders to PNG for canvas export, and returns actionable bilingual errors for corrupt/unsupported formats (including HEIC on non-Safari browsers).
- `src/features/cv-builder/services/pdfExporter.ts` hides `.cv-photo-frame` visually inside `<foreignObject>` / `html2canvas` clones (keeping exact layout space + `-webkit-text-size-adjust: 100%`), bakes photos into upright EXIF-free RGBA canvases (`bakeImageForCanvasExport`), resets canvas transforms (`setTransform(1,0,0,1,0,0)`), uses actual canvas `scaleX`/`scaleY`, and draws the unified photo frame atomically (shadow, background/mat, clipped 5-arg `drawImage` `object-fit: cover` without CoreGraphics 9-arg sub-rect bugs, and crisp border), with pixel verification, a secondary `jsPDF` `addImage` fallback, adaptive iOS canvas scaling, and bilingual `PHOTO_RENDER_FAILED` errors.
- `tests/e2e/cv-photo-pdf.spec.ts` decodes embedded PDF FlateDecode image streams and verifies real photo pixels across all 10 templates, image formats, EXIF rotation, multi-page/no-photo CVs, EN/KM, Chrome, Android Pixel 5, WebKit Desktop, iPhone 13, and iPhone 15 emulation.
- Physical iPhone Safari testing is still required on a real device after deploying to confirm camera-roll JPEG/HEIC uploads, Share → Save to Files, and Apple Files PDF viewer rendering.

### Analytics handoff
- `src/components/Analytics.astro` supplies localized consent controls. The footer and editor Design tab reopen preferences. Only `pt-analytics-v1=yes` enables the asynchronous tag. Withdrawal removes the frame and expires the two host-only GA cookies.
- `src/lib/analytics.ts` uses one manual page view per document and fixed event fields. The editor changes language in place. Keep `public/metrics/index.html` empty of forms, links and user data. Its no-referrer frame separates automatic measurement from the application DOM but shares the site origin.
- In GA4 Admin → Data streams → Web stream, switch off Enhanced measurement, including form interactions and browser history views. Check that automatic user-provided data collection and Google signals are off. These remote settings were not inspected.
- After a separately authorized release, verify with a fresh browser on the production host. Check Network for no tag or collect requests until acceptance, then one page view and the expected custom events in Reports → Realtime. Check withdrawal and an EN/KM visit. Do not use real CV content for testing.
- `tests/e2e/analytics.spec.ts` serves dist from disk under intercepted HTTPS URLs, applies the built CSP and mocks the tag and collector. Run the build before Playwright.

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
- `npm run check`: 72 files, 0 errors, 0 warnings, 0 hints
- `npm run lint`: 0 errors, 0 warnings
- `npm run test`: 19/19 Vitest unit tests passed (including `tests/unit/photo-and-pdf.test.ts`)
- `npm run build`: 38 static pages + `sitemap-index.xml` built
- `npm run test:e2e`: 27/28 Playwright tests passed (1 skipped: Playwright Firefox binary not installed locally), including edge-to-edge photo fill, 16:9 landscape cropping, and iPhone 15 `html2canvas` fallback checks across all 10 templates, image formats, EXIF rotation, EN/KM, Chrome, Pixel 5, WebKit Desktop, iPhone 13, and iPhone 15 emulation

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
1. Review the production GA4 stream settings and release checks above.
2. To build Tool #2 (Cover Letter Builder): create `src/features/cover-letter/`, add routes `src/pages/{en,km}/tools/cover-letter.astro`, and update `src/config/tools.ts`.

## 7. Recovery Instructions
```powershell
git checkout checkpoint/v1-before-astro-migration
```
