# ADSENSE_CHECKLIST.md — Google AdSense Policy Readiness

> **Disclaimer:** Technical readiness does not guarantee Google AdSense approval. Final review is conducted by Google according to current Google Publisher Policies.

## 1. Current Guardrail State (`shared/adsense.js`)
- `ADS_ENABLED = false` (strictly disabled by default)
- `ADSENSE_CLIENT_ID = ''` (empty until approved & activated)
- Verified `0` ad network requests (`googlesyndication.com`, `doubleclick.net`, `pagead`) across all pages.
- Verified empty `.pt-ad-slot` containers are hidden (`display: none`) so zero blank boxes appear.

## 2. Eligibility Rules Enforced in Code (`window.ProToolsAds.checkEligibility()`)
Ad scripts can ONLY load when **all 7 conditions** pass simultaneously:
1. `ADS_ENABLED === true`
2. Valid `ADSENSE_CLIENT_ID` configured
3. Production hostname (excludes `localhost`, `127.0.0.1`, `file:`, and Cloudflare preview branch subdomains)
4. Primary page language is Google-supported (`en` only — **strictly disabled on `km` / Khmer pages**)
5. Page explicitly opted in (`data-ads-eligible="true"`)
6. Page type is NOT forbidden (excludes `cv-editor`, `editor`, `print`, `export`, `404`, `error`, `coming-soon`, `empty-search`)
7. Consent state satisfied (`window.__PROTOOLS_AD_CONSENT__ === true` via CMP integration)

## 3. Page-by-Page Ad Eligibility Matrix

| Route | Language | Ad Eligibility | Reason |
|---|---|---|---|
| `/en/` | English | Eligible (when enabled) | Substantive original landing content |
| `/en/guides/*` | English | Eligible (when enabled) | Original long-form educational guides |
| `/en/tools/cv-builder/` | English | Eligible (when enabled) | Original tool overview & instructions |
| `/en/about/` | English | Eligible (when enabled) | Original platform overview |
| `/km/*` | Khmer | **Strictly Disabled** | Khmer is not currently on AdSense supported languages list |
| `/tools/cv-studio/` | Both | **Strictly Disabled** | Interactive editor, personal CV data & download buttons |
| `/404.html` | Both | **Strictly Disabled** | Error page |
| `/en/privacy-policy/`, `/terms-of-use/`, `/cookie-policy/`, `/disclaimer/`, `/contact/` | Both | **Disabled** | Utility / legal pages |

## 4. Pre-Application Checklist (Before Turning `ADS_ENABLED = true`)
- [ ] Connect a custom domain (recommended for AdSense review, e.g., `protoolsstudio.com`) and update `SITE_ORIGIN` in `scripts/build-pages.mjs`, then rebuild `sitemap.xml` and canonicals.
- [ ] Add verified owner contact email / support channel in `content/pages.mjs` (`/en/contact/` & `/km/contact/`).
- [ ] Confirm organic traffic and verify all 6+ English educational guides are indexed in Google Search Console.
- [ ] Integrate a Google-certified CMP (e.g., Google Funding Choices) for EEA/UK/CH visitors and set `window.__PROTOOLS_AD_CONSENT__` accordingly.
- [ ] Place ads strictly between editorial sections or below substantial English content—never beside download/export buttons or navigation menus.
- [ ] Never transmit personal CV text, names, emails, phone numbers, or photos to ad or analytics scripts.
