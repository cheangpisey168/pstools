# DEPLOYMENT.md — Free GitHub + Cloudflare Pages Setup

ProTools Studio is a pure static site requiring **$0 hosting**, no backend server, no paid APIs, and no remote build dependencies.

## 1. Detected Framework & Cloudflare Pages Settings

| Setting | Value |
|---|---|
| Framework preset | `None` (Static HTML/CSS/JS) |
| Production branch | `main` |
| Build command | *(leave empty)* |
| Build output directory | `/` |
| Required Node.js version | Only needed locally (`Node 20+`) if running `node scripts/build-pages.mjs` |
| Required environment variables | None |

## 2. Included Cloudflare Configuration Files
- `_headers` — Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), static asset caching, and `X-Robots-Tag: noindex, nofollow` on `/tools/cv-studio/*`.
- `_redirects` — Clean `301` redirects from legacy unlocalized paths (`/guides`, `/about`, `/privacy-policy`, etc.) to `/en/*`.
- `404.html` — Custom bilingual 404 page served automatically by Cloudflare Pages.

## 3. Recommended Git Branch Workflow
- `main` → Production deployment (`https://<project>.pages.dev` or custom domain)
- `develop` → Preview deployment (`https://develop.<project>.pages.dev`)
- `feature/*` → Automatic per-branch preview URLs (note: `shared/adsense.js` automatically disables ads on preview subdomains)

## 4. Step-by-Step Deployment Instructions (Manual Approval Required)
1. **Review local changes & add your GA4 ID (optional):**
   - Paste your GA4 Measurement ID (`G-XXXXXXXXXX`) in `shared/analytics.js`.
   - Optionally update contact info in `content/pages.mjs` and re-run `node scripts/build-pages.mjs`.
2. **Create a GitHub repository** (Public or Private — Cloudflare Pages deploys both on the free tier) at `https://github.com/new`.
3. **Connect and push from `D:\1.My Future\CV`:**
   ```powershell
   git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO>.git
   git push -u origin main
   ```
4. **Connect Cloudflare Pages:**
   - Open `https://dash.cloudflare.com/` → **Workers & Pages → Create → Pages → Connect to Git**.
   - Authorize GitHub and select your repository.
   - Set **Production branch** = `main`, **Build command** = *(empty)*, **Build output directory** = `/`.
   - Click **Save and Deploy**.
5. **Post-Deploy Checks:**
   - Open `https://<your-project>.pages.dev/en/`, `/km/`, `/en/guides/`, and `/tools/cv-studio/`.
   - Verify `https://<your-project>.pages.dev/sitemap.xml` and `/robots.txt` load cleanly.
   - Submit `sitemap.xml` to Google Search Console once your final domain is live.

## 5. Rollback Instructions
- **In Cloudflare Pages:** Open **Deployments**, pick any previous successful build, and click **Rollback to this deployment**.
- **In Git locally:**
  ```powershell
  git checkout checkpoint/pre-redesign
  ```
