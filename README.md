# ProTools Studio

A modern, minimal, bilingual (**English** & **Khmer Unicode**) browser-based productivity and document tools platform designed for zero-cost static hosting on **GitHub + Cloudflare Pages** and structured for future **Google AdSense** compliance.

## Live Tools
- **Executive CV Studio** (`/tools/cv-studio/`, overview at `/en/tools/cv-builder/` & `/km/tools/cv-builder/`):
  - 10 structured A4 executive & ATS-friendly templates
  - English & Khmer Unicode typography (`Inter`, `Kantumruy Pro`, `Noto Sans Khmer`, `Noto Serif Khmer`, `Battambang`)
  - Real-time A4 auto-pagination (210 × 297 mm)
  - Print A4, high-resolution PDF export (`html2canvas` + `jsPDF`), and native editable Microsoft Word (`.docx`) export
  - 100% browser-local storage + JSON backup/restore — no backend required

## Key Platform Features
- **Modern Minimal SaaS Design System:** Light Mode default (`#F8FAFC` / `#FFFFFF` / `#2563EB`), Dark Mode (`#0B1120` / `#151E30` / `#60A5FA`), and System preference with zero FOUC.
- **Complete Bilingual Architecture:** Pre-rendered crawlable static HTML at `/en/*` and `/km/*`, backed by `locales/en.json` and `locales/km.json`, plus in-place bilingual UI switching inside Executive CV Studio without modifying user CV content.
- **Original Educational Content:** 6 practical English & Khmer CV/document guides under `/en/guides/` and `/km/guides/`.
- **Policy-Aware AdSense Readiness:** Strict feature flag (`ADS_ENABLED = false`) in `shared/adsense.js`, automatically blocking ad scripts on Khmer pages, the CV editor, export/print flows, error pages, and non-production environments.
- **Zero-Cost Static Deployment:** No build command required on Cloudflare Pages (`Build output directory: /`).

## Quick Commands
- **Regenerate static bilingual pages** after editing `locales/*.json` or `content/*.mjs`:
  ```powershell
  node scripts/build-pages.mjs
  ```
- **Preview locally:**
  ```powershell
  python -m http.server 4173
  ```
  Then open `http://127.0.0.1:4173/en/` or `http://127.0.0.1:4173/km/`.

## Documentation Index
- [AI_CONTEXT.md](AI_CONTEXT.md) — Compact AI onboarding & architecture map
- [PROJECT_PLAN.md](PROJECT_PLAN.md) — Audit findings, architecture plan & rollback checkpoint
- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) — Colors, spacing, Khmer typography & component tokens
- [DEPLOYMENT.md](DEPLOYMENT.md) — GitHub + Cloudflare Pages setup & branch workflow
- [ADSENSE_CHECKLIST.md](ADSENSE_CHECKLIST.md) — Google Publisher Policy & activation guardrails
- [SEO_CHECKLIST.md](SEO_CHECKLIST.md) — SEO, hreflang, sitemap, structured data & WCAG 2.2 AA
- [PROGRESS.md](PROGRESS.md) — Completed work, real browser verification results & remaining items
- [CONTINUE.md](CONTINUE.md) — How to continue development cleanly in future sessions
