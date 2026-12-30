# ARCHITECTURE.md — ProTools Studio V2.0

## 1. System Architecture
ProTools Studio V2.0 uses **Astro 7 (static output)** with **Islands Architecture**:
- **Static Public Pages (`/`, `/en/*`, `/km/*`, `/404.html`):** Pre-rendered to pure HTML + Tailwind CSS v4 at build time (`dist/`). Zero backend servers required; ships minimal JS (only tiny interactive islands: `ThemeSwitcher`, `MobileNav`, `HeroCvPreview`, `FaqAccordion`, `AdSlot`).
- **Interactive Tool Islands (`/en/tools/cv-builder/`, `/km/tools/cv-builder/`):** Hydrated exclusively on the CV Studio route (`client:only="react"`). Heavy PDF (`html2canvas`, `jspdf`) and native OOXML Word (`.docx`) engines are dynamically imported (`import(...)`) **only when the user clicks Export**, keeping homepage and guide bundles tiny.

## 2. Folder Responsibilities
- `src/config/` — Centralized site config (`site.ts`), scalable tool registry (`tools.ts`), navigation (`navigation.ts`), and AdSense policy guard (`advertising.ts`).
- `src/i18n/` — Centralized `en.json`, `km.json`, and helper utilities (`index.ts`).
- `src/styles/` — Semantic Light/Dark design tokens (`theme.css`), English/Khmer Unicode rules (`typography.css`), Tailwind v4 entry (`global.css`), and A4 print stylesheet (`print.css`).
- `src/layouts/` — `BaseLayout.astro` (synchronous zero-FOUC theme script + `SEOHead.astro`), `MainLayout.astro`, `ToolLayout.astro`, `ArticleLayout.astro`.
- `src/components/` — Reusable UI primitives (`ui/Button.tsx`), navigation (`Header.astro`, `MobileNav.tsx`, `ThemeSwitcher.tsx`), layout (`Footer.astro`), SEO (`SEOHead.astro`), policy-gated ads (`ads/AdSlot.tsx`), and shared page views.
- `src/content/` — Typed bilingual educational guides (`guides/data.ts`, 8 guides × EN & KM) and legal/company pages (`pages.ts`).
- `src/features/cv-builder/` — Self-contained Executive CV Studio feature module:
  - `types/cv.ts` — Strict TypeScript interfaces for all CV sections & drafts.
  - `stores/useCvStore.ts` — Zustand store with debounced IndexedDB persistence.
  - `components/` — `CvStudioApp.tsx`, `PersonalForm.tsx` (React Hook Form + Zod), `SectionsEditor.tsx`, `DesignPanel.tsx`, `A4PreviewStage.tsx`.
  - `templates/` — Preserved 10-template CSS (`templates.css`) + pagination engine (`renderTemplates.ts`).
  - `services/` — Lazy-loaded `pdfExporter.ts`, `docxExporter.ts`, and Canvas `imageProcessor.ts`.
- `src/lib/` — Dexie IndexedDB database + non-destructive V1 `localStorage` migration (`database/cvDb.ts`), lightweight `localStorage` preferences (`storage/preferences.ts`), and Zod schemas (`validation/cvSchema.ts`).
- `public/` — Static favicon, OG social image (`images/og-cover.png`), `robots.txt`, Cloudflare `_headers`, and `_redirects`.

## 3. Data & Privacy Flow
1. Preferences (`themeMode`, `lang`) → `localStorage` (`protools_theme_mode`, `protools_lang`).
2. CV drafts & snapshots → IndexedDB (`ProToolsStudioDB` via Dexie.js v1), automatically migrating existing V1 `localStorage['executive_cv_studio_data_v2']` through Zod validation on first visit.
3. PDF & `.docx` generation → 100% in-browser; zero personal data ever leaves the user's device.

The shared ToolLibrary reads localized names, descriptions, routes and availability from the registry. Search runs on the device. The library stores favorite IDs and the grid/list preference under `pt-favorites` and `pt-view`. The public navigation and responsive layout use `src/styles/workspace.css`.

## 4. Scaling to 100+ Tools
1. Add one entry to `src/config/tools.ts` with `status: 'live'`.
2. Create an isolated feature folder under `src/features/<new-tool>/`.
3. Create localized Astro routes `src/pages/en/tools/<slug>.astro` and `src/pages/km/tools/<slug>.astro` using `ToolLayout.astro`.
4. Add translations to `src/i18n/en.json` and `src/i18n/km.json`. The homepage, tools directory, and sitemap pick up the tool cleanly without rewriting core layouts.
