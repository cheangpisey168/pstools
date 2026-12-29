# TEST_REPORT.md — ProTools Studio V2.0 Verification Report

All results below are **actual measured outputs** executed locally against the built V2.0 production bundle (`dist/`). No results are fabricated.

## 1. Static Analysis, Type Checking & Build
| Command | Result | Details |
|---|---|---|
| `npm run check` (`astro check`) | **PASS** | `59` files checked — `0` errors, `0` warnings, `0` hints |
| `npm run lint` (`eslint .`) | **PASS** | `0` errors, `0` warnings |
| `npm run build` (`astro build`) | **PASS** | `38` static pages + `sitemap-index.xml` built in `949ms` |

## 2. Unit Tests (`npm run test` — Vitest)
- `tests/unit/advertising.test.ts` — **5/5 passed** (`ADS_ENABLED=false`, localhost/file/preview host blocking, strict Khmer `km` rejection, editor/export/404 rejection, valid production EN gate).
- `tests/unit/i18n-and-schema.test.ts` — **5/5 passed** (EN/KM key parity, `switchLocalePath`, 10 templates + 8 guides inventory, V1 legacy JSON normalization via Zod, personal email validation).
- **Total:** `2` files, **`10/10` passed** (`644ms`).

## 3. End-to-End & Responsive Tests (`npm run test:e2e` — Playwright + Chrome)
Executed against `npx astro preview` serving production `dist/`:
1. **9-Viewport Responsive & AdSense Guard (`320, 375, 390, 430, 768, 1024, 1280, 1440, 1920px` × `EN` & `KM`):**
   - **PASS** (`1.9s`) — `0` horizontal overflows across all 18 checks, `0` runtime console errors, `0` Google AdSense network requests, `data-ads-eligible="false"` verified on `/km/`.
2. **Theme Persistence, Mobile Drawer & Screenshots:**
   - **PASS** (`3.7s`) — Light/Dark theme switch persists across reload; mobile drawer opens and closes via `Escape` key at `390×844`.
3. **Executive CV Studio Full Migration & Export Suite:**
   - **PASS** (`3.6s`) — Legacy V1 `localStorage['executive_cv_studio_data_v2']` (`Sokha Vannak (សុខា វណ្ណៈ)`) migrated safely into Dexie IndexedDB; all `10` templates rendered cleanly; live edits (`Dara Chan (តារា ចាន់)`) preserved untouched when switching UI `English → ខ្មែរ`; lazy-loaded `.docx` and `.pdf` exports both succeeded cleanly.
4. **Guides, Direct URL Refresh & 404 Handling:**
   - **PASS** (`2.6s`) — Direct URL navigation & refresh verified on EN and KM guides; unknown URL returns HTTP `404` with `data-ads-eligible="false"`.
- **Total:** **`4/4` E2E test suites passed** (`14.5s`).

## 4. Laboratory vs Field Metrics Note
- Automated responsive/E2E tests above are **local laboratory checks** against `astro preview` on `127.0.0.1`.
- Production Lighthouse & real-user Core Web Vitals (`LCP`, `INP`, `CLS`) should be measured after deployment on Cloudflare Pages HTTPS with CDN compression and HTTP/3 enabled.
