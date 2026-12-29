# ProTools Studio — Free Multi-Tool Web Platform

A 100% client-side, static multi-tool web workspace built for **free global hosting on GitHub + Cloudflare Pages**, with built-in **Google Analytics 4 (GA4)** visitor & action tracking and a modular structure ready to scale into new tools and monetized features.

## Project Structure

```text
├── index.html                  # Multi-Tool Hub (tool selector, search & category filters)
├── shared/
│   ├── analytics.js            # Shared GA4 + optional Microsoft Clarity tracking
│   ├── tools-registry.js       # Central list of all tools (add 1 entry to publish a new tool)
│   ├── theme.js                # Synchronized dark/light theme across hub & tools
│   └── hub.css                 # Hub styling matching the tool design system
└── tools/
    └── cv-studio/              # Executive CV Studio (10 templates, A4 PDF & Word .docx export)
```

---

## 1. Enable Free Visitor & Action Tracking (GA4)

1. Go to [analytics.google.com](https://analytics.google.com/) and create a free **Web** data stream.
2. Copy your **Measurement ID** (looks like `G-XXXXXXXXXX`).
3. Open `shared/analytics.js` and paste it into `ga4MeasurementId`:
   ```js
   ga4MeasurementId: 'G-XXXXXXXXXX',
   ```
4. *(Optional)* Create a free project at [clarity.microsoft.com](https://clarity.microsoft.com/) and paste the ID into `clarityProjectId` for heatmaps and anonymized session replays.

Tracked anonymous events include:
- Hub: `open_tool`, `filter_category`, `vote_coming_soon`, `toggle_theme`
- CV Studio: `export_pdf`, `export_docx`, `print_a4`, `select_template`, `save_snapshot`, `upload_photo`, `export_json`, `import_json`, `select_theme_color`

---

## 2. Deploy Free with GitHub + Cloudflare Pages ($0 Forever)

1. Create a new repository on [github.com](https://github.com/new) (Public or Private — Cloudflare Pages supports both for free).
2. Push this local Git repository to GitHub:
   ```powershell
   git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO>.git
   git push -u origin main
   ```
3. Sign in to [dash.cloudflare.com](https://dash.cloudflare.com/) → **Workers & Pages → Create → Pages → Connect to Git**.
4. Select your GitHub repository with these settings:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/` *(root)*
5. Click **Save and Deploy** — your site goes live on `https://<project>.pages.dev`, and every future `git push` updates it automatically!

---

## 3. How to Add a New Tool Later

1. Create a new folder inside `tools/` (for example, `tools/invoice-maker/index.html`).
2. Load `../../shared/analytics.js` and set `data-tool-id="invoice-maker"` on `<html>`.
3. Add or update its entry in `shared/tools-registry.js` with `status: 'live'` and `url: 'tools/invoice-maker/'`.
4. Commit and `git push` — Cloudflare Pages deploys it automatically.
