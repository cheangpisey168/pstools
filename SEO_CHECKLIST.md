# SEO_CHECKLIST.md — Technical SEO & WCAG 2.2 AA Accessibility

## 1. Technical SEO Implemented & Verified
- [x] **35 static HTML pages** generated for direct crawlability (`/` + `/en/*` + `/km/*` + `/404.html` + `/tools/cv-studio/`)
- [x] **Unique `<title>` and `<meta name="description">`** verified across all public pages (0 duplicates)
- [x] **Canonical URLs** (`<link rel="canonical">`) on every public page
- [x] **Complete `hreflang` alternates** (`en`, `km`, `x-default`) on every localized page and inside `sitemap.xml`
- [x] **Open Graph & Twitter Card metadata** + generated `1200×630` PNG image (`assets/og-cover.png`)
- [x] **Structured Data (JSON-LD):** `WebSite`, `FAQPage`, `SoftwareApplication`, `Article`
- [x] **`sitemap.xml`** covering all 32 localized public URLs with `xhtml:link` alternates
- [x] **`robots.txt`** allowing public pages while disallowing `/_private_backup/` and `/tools/cv-studio/`
- [x] **Non-indexed personal workspace:** `<meta name="robots" content="noindex, nofollow">` + `X-Robots-Tag: noindex, nofollow` in `_headers` on `/tools/cv-studio/`
- [x] **Custom `404.html`** with bilingual links back to Home and CV Studio
- [x] **Internal linking:** Homepage ↔ Tools Directory ↔ CV Builder Overview ↔ 6 Guides ↔ Legal pages (0 broken links verified)

## 2. Accessibility (Target WCAG 2.2 AA)
- [x] Skip-to-main-content link (`.skip-link`) on every public page
- [x] Semantic HTML5 landmarks (`header`, `nav`, `main`, `article`, `aside`, `footer`)
- [x] Correct `lang="en"` and `lang="km"` attributes on `<html>` and language switcher buttons
- [x] Single `<h1>` per page and logical `<h2>`/`<h3>` hierarchy
- [x] Visible `:focus-visible` keyboard focus rings with accessible contrast
- [x] Minimum `44px` interactive touch targets on buttons, navigation links, and controls
- [x] Keyboard + Escape key support for Theme menu and Mobile navigation drawer
- [x] Accessible FAQ accordion using `aria-expanded` and `aria-controls`
- [x] `@media (prefers-reduced-motion: reduce)` support
- [x] Khmer Unicode typography safeguards (1.9 line-height, zero artificial letter spacing, zero clipped vowels)

## 3. Post-Deploy SEO Actions (After Connecting Final Domain)
- [ ] Update `SITE_ORIGIN` in `scripts/build-pages.mjs` to your actual `*.pages.dev` or custom domain and re-run `node scripts/build-pages.mjs`.
- [ ] Submit `sitemap.xml` in Google Search Console and run live Lighthouse audit on the deployed HTTPS URL.
