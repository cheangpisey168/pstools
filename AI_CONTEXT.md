# AI_CONTEXT.md — ProTools Studio Quick Context

> Read this file first in new sessions to save tokens. Keep updated after major architectural changes.

## 1. Platform Overview
- **Project:** **ProTools Studio** — Modern minimal bilingual (**English `/en/`** & **Khmer `/km/`**) static web productivity platform hosted free on **GitHub + Cloudflare Pages** (`Build command: empty`, `Output dir: /`).
- **Live Tool #1:** **Executive CV Studio** at `/tools/cv-studio/` (public SEO overview at `/en/tools/cv-builder/` & `/km/tools/cv-builder/`).
- **Static Generator:** `node scripts/build-pages.mjs` compiles `locales/{en,km}.json` + `content/{guides,pages}.mjs` into 34 crawlable static HTML pages + `sitemap.xml`, `robots.txt`, `_headers`, `_redirects`, `assets/favicon.svg`, `assets/og-cover.svg`.

## 2. Key Files & Globals
- `shared/design-system.css` — Light default (`#F8FAFC`/`#FFFFFF`/`#2563EB`) + Dark (`#0B1120`/`#151E30`/`#60A5FA`), 8px spacing, 1200px max width, Khmer Unicode typography rules.
- `shared/theme.js` — `window.ProToolsTheme` (`light | dark | system`, default `light`), keys `protools_theme_mode` + synced `executive_cv_studio_theme`.
- `shared/site.js` — Mobile drawer, FAQ accordion, dynamic copyright year, language persistence (`protools_lang`), tools directory search/filter.
- `shared/analytics.js` — `window.ToolHubAnalytics.track(event, params)` (GA4 + optional Clarity; no PII ever).
- `shared/adsense.js` — `window.ProToolsAds` (`ADS_ENABLED = false`; strictly blocks `km` pages, `cv-editor`, export/print, 404, non-production, and missing consent).
- `shared/tools-registry.js` — `window.TOOLHUB_REGISTRY` (bilingual metadata & Lucide icon keys).
- `locales/en.json` & `locales/km.json` — All English & Khmer UI translations.
- `tools/cv-studio/index.html` — Non-indexed (`noindex, nofollow`), `data-ads-eligible="false"`, loads `js/i18n.js` (`window.CVStudioI18n`), `js/default-data.js` (`window.CV_CONFIG`), `js/default-photo.js` (`window.DEFAULT_PROFILE_PHOTO`), `js/templates.js` (`window.CVTemplates`), `js/pdf-exporter.js` (`window.CVPdfExporter`), `js/docx-exporter.js` (`window.CVDocxExporter`), `js/app.js` (`window.__CV_STUDIO__`).
- `_private_backup/` — **GITIGNORED local backup** of owner's original personal CV & photo. Never commit.

## 3. Strict Rules
- Preserve existing CV Studio storage keys (`executive_cv_studio_data_v2`, `executive_cv_studio_manual_snapshot_v2`), templates, and PDF/DOCX exporters.
- Never load Google AdSense scripts on Khmer (`/km/*`) pages, inside the CV editor, or on export/404 pages.
- Never translate user-entered CV content when switching UI language.
- Never push to remote GitHub without explicit user approval.
- Recovery checkpoint tag: `checkpoint/pre-redesign`.
