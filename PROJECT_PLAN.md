# PROJECT_PLAN.md — ProTools Studio V2.0

## Objective
Build a free, zero-mandatory-monthly-cost, bilingual (**English** & **Khmer Unicode**) browser-based productivity tools platform powered by **Astro + React + TypeScript + Tailwind CSS + Dexie.js**, ready for **GitHub + Cloudflare Pages** static deployment and future **Google AdSense** monetization.

## Phase Breakdown
- **Phase 0:** Audit V1 project, preserve backup checkpoint (`checkpoint/v1-before-astro-migration`), branch `feature/protools-v2-migration`.
- **Phase 1:** Feature-based Astro + React + TypeScript + Tailwind architecture with centralized tool registry (`src/config/tools.ts`).
- **Phase 2:** Modern minimal SaaS design system (`src/styles/theme.css`, `typography.css`, `global.css`) with Light default, Dark, and System theme modes.
- **Phase 3:** Redesigned public homepage (`HomePageView.astro`) with interactive A4 CV template preview, Featured Executive CV Studio, compact Coming Soon roadmap, How It Works, Benefits, 8 Educational Guides, FAQ Accordion, and 4-column Footer.
- **Phase 4:** Complete English (`/en/`) & Khmer (`/km/`) i18n (`src/i18n/{en,km}.json`) with strict Khmer Unicode typography rules and state-preserving in-place language switching inside CV Studio.
- **Phase 5 & 6:** Executive CV Studio migration to React + TypeScript + Zustand + React Hook Form + Zod + Dexie.js IndexedDB (multi-draft storage + non-destructive V1 `localStorage` migration + lazy-loaded PDF & `.docx` exports).
- **Phase 7:** Policy-aware Google AdSense readiness (`src/config/advertising.ts`, `AdSlot.tsx`, `ADS_ENABLED = false`, strict Khmer & editor exclusion).
- **Phase 8:** Technical SEO (`SEOHead.astro`, canonical, `hreflang`, `@astrojs/sitemap`, `robots.txt`, custom `404.astro`, JSON-LD) + 8 original bilingual educational guides.
- **Phase 9 & 10:** Islands hydration optimization, lazy-loaded exporters, Vitest unit suite + Playwright 9-viewport E2E regression suite.
- **Phase 11 & 12:** Cloudflare Pages static config (`_headers`, `_redirects`, `.env.example`, `.nvmrc`), Khmer deployment guide (`DEPLOYMENT_KHMER.md`), and complete AI/developer handover docs.

## Recommended Next Development Phase (V2.1)
1. Merge `feature/protools-v2-migration` into `main` after owner review, push to GitHub, and deploy free on Cloudflare Pages (`npm run build` → `dist`).
2. Add verified contact channel in `src/content/pages.ts` and configure `PUBLIC_SITE_URL` + optional `PUBLIC_GA4_ID`.
3. Build Tool #2 (**Cover Letter Builder**) under `src/features/cover-letter/` reusing the same A4 print/PDF/DOCX infrastructure and Dexie database.
