# AGENTS.md — AI Coding Agent Instructions for ProTools Studio V2.0

Read `CONTINUE.md` and `ARCHITECTURE.md` before making changes.

## Hard Constraints (Never Violate)
1. **Zero Mandatory Monthly Cost:** Never add paid hosting, paid databases, paid APIs, paid auth, or mandatory backend servers. Production output MUST remain static (`astro.config.mjs` `output: 'static'`).
2. **Preserve Executive CV Studio:** Never break any of the 10 templates, A4 pagination, Print A4, PDF export, `.docx` export, or backward-compatible V1 `localStorage` → Dexie IndexedDB migration.
3. **Strict AdSense Policy:** Keep `ADS_ENABLED = false` in `src/config/advertising.ts` unless explicitly instructed for production activation. Never load Google AdSense scripts on Khmer (`/km/*`) pages, CV editor routes, export/print flows, 404 pages, or preview hosts.
4. **Privacy:** Never transmit CV text, names, phone numbers, emails, addresses, or uploaded photos to external APIs, analytics, or ad scripts. Never commit `_private_backup/`.
5. **Khmer Typography:** Keep `Kantumruy Pro` (headings) + `Noto Sans Khmer` (body), line-height `1.8–2.0`, `letter-spacing: 0`, and `text-transform: none` on `:root[lang="km"]`. Never translate user CV content when switching UI language.
6. **Git Safety:** Never push to remote repositories, never deploy, and never run destructive Git commands without explicit user approval.

## Required Verification Before Completing Changes
```powershell
npm run check
npm run lint
npm run test
npm run build
npm run test:e2e
```
