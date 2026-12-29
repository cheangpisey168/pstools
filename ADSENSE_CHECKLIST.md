# ADSENSE_CHECKLIST.md — Google AdSense Policy Readiness (V2.0)

> **Disclaimer:** Meeting technical readiness checks does not guarantee Google AdSense approval. Final approval depends on Google's review of your live domain and publisher policies.

## Enforced Technical Guardrails (`src/config/advertising.ts` & `src/components/ads/AdSlot.tsx`)
- [x] `ADS_ENABLED = false` by default (`ADSENSE_CLIENT_ID = ''`)
- [x] Zero ad requests verified in Playwright E2E across all routes
- [x] `<AdSlot />` strictly returns `null` when ineligible (never renders empty boxes or hides loaded ads with CSS)
- [x] **Khmer (`/km/*`) pages strictly excluded** (`unsupported_language_km` enforced and unit-tested in Vitest)
- [x] **CV Editor (`/en/tools/cv-builder/`, `/km/tools/cv-builder/`), previews, exports, print, 404, Coming Soon, and non-production hosts strictly excluded**
- [x] No fake publisher IDs, no fake `ads.txt`, and no fake ad placeholders

## Before Activating Ads in Production (Owner Action Required)
- [ ] Deploy on a verified domain and configure `PUBLIC_SITE_URL`
- [ ] Add verified owner contact details in `src/content/pages.ts`
- [ ] Integrate a Google-certified CMP for EEA/UK/CH consent (`window.__PROTOOLS_AD_CONSENT__`)
- [ ] Place future `<AdSlot />` placements strictly inside English editorial guides or substantial English landing sections—never near navigation or export/download buttons
