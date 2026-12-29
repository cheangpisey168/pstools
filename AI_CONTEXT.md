# AI_CONTEXT.md — Multi-Tool Hub & Executive CV Studio

> **Purpose:** Compact technical & product context for AI assistants to resume work immediately without re-scanning the repository. Keep updated after major changes.

---

## 1. Product Vision & Business Flow
- **Core Concept:** A 100% static, free-to-access **Multi-Tool Web Hub** where users choose from multiple browser-based tools (starting with **Executive CV Studio**, expanding into other career/business/document tools under `tools/`).
- **Zero-Cost Constraint Today:** No paid servers or databases. Runs entirely client-side (vanilla HTML/CSS/JS, offline-bundled libs).
- **Hosting & Deploy Stack:** **GitHub → Cloudflare Pages** (`$0` forever, unlimited bandwidth, commercial use allowed on free tier, auto-deploy on `git push` to `main`).
- **Analytics Goal:** Track website access + anonymous button/tool actions via **Google Analytics 4 (GA4)** (optional **Microsoft Clarity**).
- **Future Monetization Roadmap:**
  1. **Phase 1 (Current):** Free public launch on Cloudflare Pages + GA4 action tracking to measure demand (including `vote_coming_soon` clicks on planned tools).
  2. **Phase 2 (Growth):** Add more standalone tools under `tools/` (e.g., Cover Letter Builder, Invoice/Quotation Maker, PDF/Image Utilities) + optional custom domain.
  3. **Phase 3 (Monetization):**
     - **Ads:** Google AdSense across hub & tools.
     - **Freemium / Pro Unlock:** **Supabase** (auth + cloud save + Pro flags) + **Lemon Squeezy / Paddle** (global cards/PayPal) and/or **ABA PayWay / Bakong KHQR** (Cambodia local payments).
     - **AI Add-Ons:** **Gemini API** proxied securely through **Cloudflare Workers** (never expose API keys in frontend JS).

---

## 2. Repository Map

```text
D:\1.My Future\CV\
├── AI_CONTEXT.md               # This file (AI quick-start context)
├── README.md                   # Human setup & deploy guide
├── .gitignore                  # Ignores _private_backup/ & OS/editor junk
├── index.html                  # Multi-Tool Hub landing page (data-tool-id="hub")
├── shared/
│   ├── tools-registry.js       # Single source of truth: window.TOOLHUB_REGISTRY (brand, categories, tools[])
│   ├── analytics.js            # GA4 + optional Clarity: window.ToolHubAnalytics.track(event, params)
│   ├── theme.js                # Dark/Light theme sync (localStorage: executive_cv_studio_theme)
│   └── hub.css                 # Hub UI styles (matches CV Studio dark/light CSS variables)
├── tools/
│   └── cv-studio/              # Live Tool #1: Executive CV Studio (data-tool-id="cv-studio")
│       ├── index.html          # Workspace UI + "← Tools" back link (href="../../")
│       ├── css/
│       │   ├── studio.css      # App chrome, sidebar editor, dark/light tokens
│       │   ├── templates.css   # 10 A4 CV template styles
│       │   └── print.css       # Exact A4 print media rules
│       ├── js/
│       │   ├── theme.js        # Early theme init + toggle + analytics hook
│       │   ├── default-photo.js# window.DEFAULT_PROFILE_PHOTO (neutral SVG avatar data URI)
│       │   ├── default-data.js # window.CV_CONFIG (FONT_PRESETS, THEME_PRESETS, TEMPLATES, createDefaultData)
│       │   ├── templates.js    # window.CVTemplates (10 template HTML renderers)
│       │   ├── pdf-exporter.js # window.CVPdfExporter.exportToPdf(data, pagesContainer)
│       │   ├── docx-exporter.js# window.CVDocxExporter.exportToDocx(data) (native OOXML .docx)
│       │   └── app.js          # Main controller, auto-pagination, state, events, window.__CV_STUDIO__
│       └── vendor/
│           ├── html2canvas.min.js
│           └── jspdf.umd.min.js
└── _private_backup/            # LOCAL ONLY (GITIGNORED) — owner's original private CV & photo
```

---

## 3. Core Architecture & Data Flow

### A. Multi-Tool Hub Flow (`index.html`)
1. `shared/theme.js` runs before CSS paints to apply `data-theme="dark" | "light"` from `localStorage['executive_cv_studio_theme']`.
2. `shared/analytics.js` loads GA4 (`gtag.js`) if `ga4MeasurementId` is set (and Clarity if `clarityProjectId` is set). Exposes `window.ToolHubAnalytics.track(eventName, params)`, auto-attaching `{ tool_id, page_path }`.
3. `shared/tools-registry.js` defines `window.TOOLHUB_REGISTRY`:
   - `brand`: `{ name, shortMark, tagline, description }` (currently `"ProTools Studio"` — rename here anytime).
   - `categories`: `all | career | business | utilities`.
   - `tools[]`: `{ id, name, category, status ('live'|'coming-soon'), badge, url, icon, accent, summary, features[] }`.
4. Inline script in `index.html` renders filter pills, search filtering, live tool cards (`<a href="...">`), and upcoming cards (clicking logs `vote_coming_soon` to GA4 and shows toast).

### B. Executive CV Studio Flow (`tools/cv-studio/`)
- **No build step / no bundler:** Plain browser scripts using `window.*` globals.
- **State Persistence (`localStorage`):**
  - `executive_cv_studio_data_v2` — auto-saved CV JSON state.
  - `executive_cv_studio_manual_snapshot_v2` — manual snapshot from topbar **Save** button.
  - `executive_cv_studio_theme` — shared dark/light preference across Hub and all tools.
- **Rendering & Pagination (`app.js`):**
  - `state` → `window.CVTemplates` renders sections → measured in `#cv-measure-sandbox` → auto-paginated into A4 `.cv-sheet` pages inside `#cv-pages-stack`.
- **Exports (100% Client-Side):**
  - **Print A4:** `window.print()` using `css/print.css`.
  - **Export PDF:** `CVPdfExporter.exportToPdf()` clones each `.cv-sheet` at 1:1 scale, captures via `html2canvas` (2.5x DPI), builds A4 PDF via `jsPDF`.
  - **Export Word (.docx):** `CVDocxExporter.exportToDocx()` converts profile photo via `<canvas>` to JPEG and builds a native `.docx` archive in browser.
- **Bilingual Support:** Full English + Khmer Unicode fonts (Google Fonts with graceful offline system fallback).

### C. Tracked Analytics Events (`shared/analytics.js`)
- **Privacy Rule:** NEVER send personal CV content, emails, phone numbers, names, or uploaded files to analytics. Only anonymous event names + IDs.
- **Hub events:** `open_tool`, `filter_category`, `vote_coming_soon`, `toggle_theme`.
- **CV Studio events:** `select_template`, `save_snapshot`, `print_a4`, `export_pdf` (`template_id`, `page_count`), `export_docx`, `upload_photo`, `remove_photo`, `add_custom_section`, `select_theme_color`, `export_json`, `import_json`, `reset_default`, `toggle_theme`.

---

## 4. Rules for Adding a New Tool (Follow This Checklist)
1. Create folder: `tools/<tool-slug>/index.html` (+ its own `css/`, `js/`).
2. On `<html>`, set `data-theme="dark"` and `data-tool-id="<tool-slug>"`.
3. Include in `<head>`:
   - `<script src="../../shared/theme.js"></script>` (or matching theme script using `executive_cv_studio_theme`)
   - `<script src="../../shared/analytics.js"></script>`
4. Add a topbar back link `<a href="../../">Tools</a>` so users can return to the Hub.
5. Track key actions with `window.ToolHubAnalytics?.track('event_name', { ... })` (no PII).
6. Register/activate the tool in `shared/tools-registry.js` with `status: 'live'` and `url: 'tools/<tool-slug>/'`.
7. Keep zero build dependencies unless explicitly introducing a build pipeline (Cloudflare Pages currently deploys static root `/` with empty build command).
8. **Security/Privacy:** Never commit `_private_backup/`, personal user data, or API keys.

---

## 5. Current Status & Next Tasks
- [x] Restructured repo into Multi-Tool Hub (`index.html`, `shared/`, `tools/cv-studio/`).
- [x] Sanitized public CV default data (`Alex Morgan`) and SVG avatar; personal files backed up to gitignored `_private_backup/`.
- [x] Wired shared GA4 + optional Clarity analytics across Hub and CV Studio.
- [x] Initialized local Git repo on branch `main`.
- [ ] **Next:** Paste real GA4 Measurement ID (`G-XXXXXXXXXX`) into `shared/analytics.js`.
- [ ] **Next:** Finalize brand name in `shared/tools-registry.js` (if desired).
- [ ] **Next:** Push to GitHub (`git remote add origin ... && git push -u origin main`) and connect Cloudflare Pages (Build command: empty, Output dir: `/`).
- [ ] **Future:** Build Tool #2 (e.g. Cover Letter Builder or Invoice Maker) based on user priority / GA4 `vote_coming_soon` data.
