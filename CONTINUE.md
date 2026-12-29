# CONTINUE.md — How to Continue ProTools Studio

Start any future AI session with:
> *"Read `AI_CONTEXT.md` and `CONTINUE.md` first, then help me [your task]."*

## Quick Architecture Reminders
- **Edit translations:** `locales/en.json` and `locales/km.json`
- **Edit guides:** `content/guides.mjs`
- **Edit About/Contact/Legal pages:** `content/pages.mjs`
- **Regenerate all 34 static pages + sitemap/robots/headers/redirects:**
  ```powershell
  node scripts/build-pages.mjs
  ```
- **Analytics ID:** Paste your GA4 ID (`G-XXXXXXXXXX`) into `shared/analytics.js`.
- **AdSense flag:** Keep `ADS_ENABLED = false` in `shared/adsense.js` until ready for production review on a live domain with consent management.

## How to Add Tool #2 (Example: Cover Letter Builder or Invoice Maker)
1. Build the tool inside `tools/<tool-slug>/index.html` (vanilla HTML/CSS/JS, offline-capable).
2. Add `<html lang="en" data-theme="light" data-tool-id="<tool-slug>" data-page-type="editor" data-ads-eligible="false">` and `<meta name="robots" content="noindex, nofollow" />`.
3. Include `../../shared/theme.js`, `../../shared/analytics.js`, and `../../shared/adsense.js`.
4. Add a `"← Tools"` link back to `/en/tools/` (or `/km/tools/`).
5. Update `shared/tools-registry.js` and `scripts/build-pages.mjs` to promote the tool from `Upcoming Tools` into the live directory and create `/en/tools/<tool-slug>/` & `/km/tools/<tool-slug>/` overview pages.
6. Run `node scripts/build-pages.mjs`, test in browser, and commit to Git.
