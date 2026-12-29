# ProTools Studio V2.0

A modern, minimal, bilingual (**English** & **Khmer Unicode**) browser-based productivity tools platform built with **Astro (static output) + React + TypeScript + Tailwind CSS + Dexie.js (IndexedDB)**, designed for **$0/month free hosting on GitHub + Cloudflare Pages** and prepared for future **Google AdSense** compliance.

## Technology Stack
- **Core:** Astro 7 (`output: 'static'`), React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui-pattern primitives, Lucide React
- **State & Forms:** Zustand, React Hook Form, Zod
- **Storage:** IndexedDB via Dexie.js (with non-destructive migration from V1 `localStorage`), `localStorage` for lightweight preferences
- **Document Exports (Lazy-Loaded):** Multi-page A4 PDF (`html2canvas` + `jspdf`), native editable Word (`.docx`) OOXML generator, native browser Print A4, Canvas API photo compression
- **Quality & Testing:** Vitest, Playwright, ESLint, Prettier, `astro check`

## Available Scripts
```powershell
npm run dev        # Start local dev server (http://localhost:4321)
npm run build      # Build static production site to dist/
npm run preview    # Preview production dist/ locally
npm run check      # Astro + TypeScript strict type checking
npm run lint       # ESLint code quality check
npm run test       # Run Vitest unit tests
npm run test:e2e   # Run Playwright E2E + 9-viewport responsive tests
```

## Documentation
- [ARCHITECTURE.md](ARCHITECTURE.md) — System architecture & scaling to 100+ tools
- [MIGRATION_PLAN.md](MIGRATION_PLAN.md) — V1 audit, migration strategy & rollback tags
- [PROJECT_PLAN.md](PROJECT_PLAN.md) — Master project phases & roadmap
- [PROGRESS.md](PROGRESS.md) — Completed phases & verified metrics
- [CONTINUE.md](CONTINUE.md) — Fast handover guide for future sessions
- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) — Light/Dark tokens & Khmer Unicode typography
- [DEPLOYMENT_KHMER.md](DEPLOYMENT_KHMER.md) — Detailed 14-step Khmer deployment guide (GitHub + Cloudflare Pages)
- [ADSENSE_CHECKLIST.md](ADSENSE_CHECKLIST.md) — Google AdSense policy guardrails & activation checklist
- [SEO_CHECKLIST.md](SEO_CHECKLIST.md) — Technical SEO, hreflang, sitemap & WCAG 2.2 AA
- [TEST_REPORT.md](TEST_REPORT.md) — Actual Vitest, Playwright, lint & build results
- [CHANGELOG.md](CHANGELOG.md) — Version history
- [AGENTS.md](AGENTS.md) — Rules for AI coding agents
