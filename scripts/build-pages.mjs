/**
 * Static Bilingual Site Generator for ProTools Studio
 * Generates crawlable static HTML for root (/), /en/*, /km/*, /404.html,
 * sitemap.xml, robots.txt, _headers, and _redirects with zero runtime framework overhead.
 *
 * Run anytime after editing locales or content:
 *   node scripts/build-pages.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES } from '../content/guides.mjs';
import { STATIC_PAGES } from '../content/pages.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE_ORIGIN = 'https://protools-studio.pages.dev';

const LOCALES = {
  en: JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/en.json'), 'utf8')),
  km: JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/km.json'), 'utf8'))
};

// Crisp Lucide-style inline SVG icons (no emoji icons, no letter badges)
const ICONS = {
  logo: `<svg class="pt-logo-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="36" height="36" rx="10" fill="var(--pt-primary)"/>
    <rect x="9" y="8" width="14" height="18" rx="3" stroke="var(--pt-on-primary)" stroke-width="2.2"/>
    <path d="M13 14h6M13 18h6M13 22h4" stroke="var(--pt-on-primary)" stroke-width="2" stroke-linecap="round"/>
    <circle cx="25" cy="24" r="5" fill="var(--pt-surface)" stroke="var(--pt-primary)" stroke-width="2"/>
    <path d="M23.3 24l1.1 1.2 2.4-2.5" stroke="var(--pt-primary)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  fileUser: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><circle cx="12" cy="13" r="2.2"/><path d="M8.5 19a3.5 3.5 0 0 1 7 0"/></svg>`,
  fileText: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`,
  receipt: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/></svg>`,
  files: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H9a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5"/><path d="M5 6H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
  chevronDown: `<svg class="pt-faq-chevron" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`,
  sun: `<svg data-theme-icon="light" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>`,
  moon: `<svg data-theme-icon="dark" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 13A9 9 0 1 1 11 3a9 9 0 1 0 10 10Z"/></svg>`,
  sunMenu: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>`,
  moonMenu: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 13A9 9 0 1 1 11 3a9 9 0 1 0 10 10Z"/></svg>`,
  monitor: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  menu: `<svg data-icon-menu viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
  close: `<svg data-icon-close style="display:none" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  search: `<svg class="pt-search-icon" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  clearX: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  user: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`
};

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function writeOut(relPath, content) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

function pageHref(relRoot, routePath) {
  // Converts canonical route like '/en/tools/' into an exact relative path with index.html
  // so every link works identically on file:// (double-click), HTTP, GitHub Pages, and Cloudflare Pages.
  const trimmed = String(routePath || '/').replace(/^\/+/, '');
  if (!trimmed) return `${relRoot}index.html`;
  if (trimmed.endsWith('/')) return `${relRoot}${trimmed}index.html`;
  return `${relRoot}${trimmed}`;
}

function renderLangSwitch(lang, enPath, kmPath, t, relRoot) {
  const enHref = pageHref(relRoot, enPath);
  const kmHref = pageHref(relRoot, kmPath);
  return `
    <div class="pt-lang-switch" role="group" aria-label="${esc(t.nav.languageLabel)}">
      <a class="pt-lang-btn ${lang === 'en' ? 'is-active' : ''}" href="${esc(enHref)}" data-lang-link="en" ${lang === 'en' ? 'aria-current="true"' : ''} lang="en">English</a>
      <a class="pt-lang-btn pt-lang-btn-km ${lang === 'km' ? 'is-active' : ''}" href="${esc(kmHref)}" data-lang-link="km" ${lang === 'km' ? 'aria-current="true"' : ''} lang="km">ខ្មែរ</a>
    </div>`;
}

function renderThemeDropdown(t, idSuffix) {
  return `
    <div class="pt-theme-wrap" data-theme-wrap>
      <button type="button" class="pt-icon-btn" data-theme-trigger aria-haspopup="menu" aria-expanded="false" aria-controls="pt-theme-menu-${idSuffix}" aria-label="${esc(t.nav.themeLabel)}" title="${esc(t.nav.themeLabel)}">
        ${ICONS.sun}${ICONS.moon}
      </button>
      <div class="pt-theme-menu" id="pt-theme-menu-${idSuffix}" data-theme-menu role="menu" aria-label="${esc(t.nav.themeLabel)}">
        <button type="button" class="pt-theme-option" role="menuitemradio" aria-checked="false" data-theme-option="light">${ICONS.sunMenu}<span>${esc(t.nav.themeLight)}</span></button>
        <button type="button" class="pt-theme-option" role="menuitemradio" aria-checked="false" data-theme-option="dark">${ICONS.moonMenu}<span>${esc(t.nav.themeDark)}</span></button>
        <button type="button" class="pt-theme-option" role="menuitemradio" aria-checked="false" data-theme-option="system">${ICONS.monitor}<span>${esc(t.nav.themeSystem)}</span></button>
      </div>
    </div>`;
}

function renderLayout({
  lang,
  relRoot = '',
  title,
  description,
  canonicalPath,
  enPath,
  kmPath,
  activeNav,
  pageType,
  adsEligible,
  noindex = false,
  jsonLd = null,
  bodyHtml
}) {
  const t = LOCALES[lang];
  const p = (route) => pageHref(relRoot, route);
  const navItems = [
    { key: 'home', label: t.nav.home, href: p(`/${lang}/`) },
    { key: 'tools', label: t.nav.tools, href: p(`/${lang}/tools/`) },
    { key: 'guides', label: t.nav.guides, href: p(`/${lang}/guides/`) },
    { key: 'about', label: t.nav.about, href: p(`/${lang}/about/`) }
  ];

  const navLinks = navItems
    .map(
      (item) =>
        `<a class="pt-nav-link" href="${item.href}"${activeNav === item.key ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`
    )
    .join('');

  // Policy guard: Khmer pages NEVER opt into Google AdSense.
  const safeAdsEligible = lang === 'en' && adsEligible === true;
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  const enUrl = `${SITE_ORIGIN}${enPath}`;
  const kmUrl = `${SITE_ORIGIN}${kmPath}`;
  const ogImage = `${SITE_ORIGIN}/assets/og-cover.png`;

  const ldScript = jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
    : '';

  return `<!DOCTYPE html>
<html lang="${lang}" data-theme="light" data-tool-id="protools-${esc(pageType)}" data-page-type="${esc(pageType)}" data-ads-eligible="${safeAdsEligible ? 'true' : 'false'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="${relRoot}shared/theme.js"></script>
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  ${noindex ? '<meta name="robots" content="noindex, nofollow" />' : `<link rel="canonical" href="${esc(canonicalUrl)}" />`}
  ${
    noindex
      ? ''
      : `<link rel="alternate" hreflang="en" href="${esc(enUrl)}" />
  <link rel="alternate" hreflang="km" href="${esc(kmUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(enUrl)}" />`
  }

  <meta property="og:type" content="${pageType === 'guide' ? 'article' : 'website'}" />
  <meta property="og:site_name" content="ProTools Studio" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:locale" content="${lang === 'km' ? 'km_KH' : 'en_US'}" />
  <meta property="og:image" content="${esc(ogImage)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(ogImage)}" />

  <link rel="icon" type="image/svg+xml" href="${relRoot}assets/favicon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Kantumruy+Pro:wght@500;600;700&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="${relRoot}shared/design-system.css" />
  <script src="${relRoot}shared/analytics.js" defer></script>
  <script src="${relRoot}shared/adsense.js" defer></script>
  ${ldScript}
</head>
<body>
  <a class="skip-link" href="#main-content">${esc(t.site.skipToContent)}</a>

  <header class="pt-header" role="banner">
    <div class="pt-container">
      <div class="pt-header-inner">
        <a class="pt-brand" href="${p(`/${lang}/`)}">
          ${ICONS.logo}
          <span class="pt-brand-name">ProTools Studio</span>
        </a>

        <nav class="pt-nav" aria-label="Main navigation">
          ${navLinks}
        </nav>

        <div class="pt-header-controls">
          ${renderLangSwitch(lang, enPath, kmPath, t, relRoot)}
          ${renderThemeDropdown(t, 'desktop')}
          <button type="button" class="pt-icon-btn pt-mobile-toggle" id="pt-mobile-toggle" aria-expanded="false" aria-controls="pt-mobile-drawer" aria-label="${esc(t.nav.openMenu)}">
            ${ICONS.menu}
            ${ICONS.close}
          </button>
        </div>
      </div>
    </div>
  </header>

  <div class="pt-mobile-drawer" id="pt-mobile-drawer">
    <div class="pt-container">
      <nav class="pt-mobile-nav" aria-label="Mobile navigation">
        ${navLinks}
      </nav>
      <div class="pt-mobile-controls">
        ${renderLangSwitch(lang, enPath, kmPath, t, relRoot)}
        ${renderThemeDropdown(t, 'mobile')}
      </div>
    </div>
  </div>

  <main id="main-content">
    ${bodyHtml}
  </main>

  <footer class="pt-footer" role="contentinfo">
    <div class="pt-container">
      <div class="pt-footer-grid">
        <div class="pt-footer-brand">
          <a class="pt-brand" href="${p(`/${lang}/`)}">
            ${ICONS.logo}
            <span class="pt-brand-name">ProTools Studio</span>
          </a>
          <p>${esc(t.site.description)}</p>
        </div>

        <div class="pt-footer-col">
          <h4>${esc(t.footer.toolsHeading)}</h4>
          <ul>
            <li><a href="${p(`/${lang}/tools/cv-builder/`)}">${esc(t.footer.cvBuilder)}</a></li>
            <li><a href="${p(`/${lang}/tools/`)}">${esc(t.footer.allTools)}</a></li>
          </ul>
        </div>

        <div class="pt-footer-col">
          <h4>${esc(t.footer.resourcesHeading)}</h4>
          <ul>
            <li><a href="${p(`/${lang}/guides/`)}">${esc(t.footer.guides)}</a></li>
            <li><a href="${p(`/${lang}/about/`)}">${esc(t.footer.about)}</a></li>
            <li><a href="${p(`/${lang}/contact/`)}">${esc(t.footer.contact)}</a></li>
          </ul>
        </div>

        <div class="pt-footer-col">
          <h4>${esc(t.footer.legalHeading)}</h4>
          <ul>
            <li><a href="${p(`/${lang}/privacy-policy/`)}">${esc(t.footer.privacy)}</a></li>
            <li><a href="${p(`/${lang}/terms-of-use/`)}">${esc(t.footer.terms)}</a></li>
            <li><a href="${p(`/${lang}/cookie-policy/`)}">${esc(t.footer.cookies)}</a></li>
            <li><a href="${p(`/${lang}/disclaimer/`)}">${esc(t.footer.disclaimer)}</a></li>
          </ul>
        </div>
      </div>

      <div class="pt-footer-bottom">
        <span>&copy; <span data-copyright-year>2026</span> ${esc(t.site.copyright)}</span>
        ${renderLangSwitch(lang, enPath, kmPath, t, relRoot)}
      </div>
    </div>
  </footer>

  <script src="${relRoot}shared/site.js" defer></script>
</body>
</html>`;
}

function renderCvPreviewIllustration(t, lang) {
  const isKm = lang === 'km';
  return `
    <div class="pt-hero-visual" aria-label="${esc(t.hero.previewBar)}">
      <div class="pt-doc-window">
        <div class="pt-doc-bar">
          <div class="pt-doc-dots" aria-hidden="true"><span></span><span></span><span></span></div>
          <span>${esc(t.hero.previewBar)}</span>
        </div>
        <div class="pt-doc-sheet">
          <div class="pt-doc-banner">
            <div>
              <div class="pt-doc-name">Alex Morgan</div>
              <div class="pt-doc-role">${isKm ? 'វិស្វករសូហ្វវែរជាន់ខ្ពស់ • Senior Full-Stack Engineer' : 'Senior Full-Stack Software Engineer'}</div>
            </div>
            <div class="pt-doc-avatar" aria-hidden="true">${ICONS.user}</div>
          </div>

          <div class="pt-doc-cols">
            <div>
              <div class="pt-doc-sec-title">${isKm ? 'បទពិសោធន៍ការងារ / Experience' : 'Work Experience'}</div>
              <div class="pt-doc-item-title">Senior Software Engineer</div>
              <div class="pt-doc-item-meta">Horizon Digital Systems • 2023 – Present</div>
              <div class="pt-doc-line w-90"></div>
              <div class="pt-doc-line w-75"></div>
              <div class="pt-doc-item-title" style="margin-top:10px">Web Application Developer</div>
              <div class="pt-doc-item-meta">CloudBridge Solutions • 2020 – 2023</div>
              <div class="pt-doc-line w-90"></div>
              <div class="pt-doc-line w-60"></div>
            </div>

            <div>
              <div class="pt-doc-sec-title">${isKm ? 'ជំនាញ / Skills' : 'Technical Skills'}</div>
              <div class="pt-doc-pills">
                <span>JavaScript</span>
                <span>TypeScript</span>
                <span>PHP</span>
                <span>SQL</span>
                <span>Figma</span>
              </div>
              <div class="pt-doc-sec-title">${isKm ? 'ភាសា / Languages' : 'Languages'}</div>
              <div class="pt-doc-item-meta" style="margin-bottom:4px">English • Fluent</div>
              <div class="pt-doc-item-meta">Khmer (ភាសាខ្មែរ) • Native</div>
            </div>
          </div>

          <div class="pt-doc-footer">
            <span>${esc(t.hero.previewFooter)}</span>
            <span>10 Templates</span>
          </div>
        </div>
      </div>
    </div>`;
}

function renderTemplateTrio(lang) {
  const labels =
    lang === 'km'
      ? ['Modern Corporate', 'Minimalist ATS', 'Navy Sidebar']
      : ['Modern Corporate', 'Minimalist ATS', 'Navy Sidebar'];

  return `
    <div class="pt-template-gallery" aria-label="Sample Executive CV Studio template layouts">
      <div class="pt-mini-tpl">
        <div class="pt-mini-tpl-canvas">
          <div style="height:26%;background:#1B365D;padding:8px">
            <div style="height:6px;width:55%;background:#fff;border-radius:3px;margin-bottom:4px"></div>
            <div style="height:4px;width:38%;background:#93C5FD;border-radius:2px"></div>
          </div>
          <div style="padding:8px;display:flex;flex-direction:column;gap:5px">
            <div style="height:4px;width:40%;background:#1B365D;border-radius:2px"></div>
            <div style="height:4px;width:90%;background:#E2E8F0;border-radius:2px"></div>
            <div style="height:4px;width:78%;background:#E2E8F0;border-radius:2px"></div>
            <div style="height:4px;width:42%;background:#1B365D;border-radius:2px;margin-top:4px"></div>
            <div style="height:4px;width:86%;background:#E2E8F0;border-radius:2px"></div>
            <div style="height:4px;width:70%;background:#E2E8F0;border-radius:2px"></div>
          </div>
        </div>
        <div class="pt-mini-tpl-label">${labels[0]}</div>
      </div>

      <div class="pt-mini-tpl">
        <div class="pt-mini-tpl-canvas" style="padding:9px;gap:5px">
          <div style="height:6px;width:58%;background:#0F172A;border-radius:2px;margin:0 auto"></div>
          <div style="height:3px;width:70%;background:#94A3B8;border-radius:2px;margin:0 auto 4px"></div>
          <div style="height:1px;background:#CBD5E1;margin-bottom:2px"></div>
          <div style="height:4px;width:36%;background:#1E3A5F;border-radius:2px"></div>
          <div style="height:4px;width:94%;background:#E2E8F0;border-radius:2px"></div>
          <div style="height:4px;width:82%;background:#E2E8F0;border-radius:2px"></div>
          <div style="height:4px;width:38%;background:#1E3A5F;border-radius:2px;margin-top:4px"></div>
          <div style="height:4px;width:90%;background:#E2E8F0;border-radius:2px"></div>
          <div style="height:4px;width:74%;background:#E2E8F0;border-radius:2px"></div>
        </div>
        <div class="pt-mini-tpl-label">${labels[1]}</div>
      </div>

      <div class="pt-mini-tpl">
        <div class="pt-mini-tpl-canvas" style="flex-direction:row">
          <div style="width:34%;background:#0F2544;padding:7px;display:flex;flex-direction:column;gap:5px">
            <div style="width:20px;height:20px;border-radius:5px;background:#334155;margin-bottom:4px"></div>
            <div style="height:3px;width:85%;background:#94A3B8;border-radius:2px"></div>
            <div style="height:3px;width:65%;background:#64748B;border-radius:2px"></div>
            <div style="height:3px;width:80%;background:#94A3B8;border-radius:2px;margin-top:6px"></div>
            <div style="height:3px;width:70%;background:#64748B;border-radius:2px"></div>
          </div>
          <div style="flex:1;padding:8px;display:flex;flex-direction:column;gap:5px">
            <div style="height:5px;width:60%;background:#0F172A;border-radius:2px"></div>
            <div style="height:4px;width:90%;background:#E2E8F0;border-radius:2px"></div>
            <div style="height:4px;width:76%;background:#E2E8F0;border-radius:2px"></div>
            <div style="height:4px;width:50%;background:#1B365D;border-radius:2px;margin-top:4px"></div>
            <div style="height:4px;width:88%;background:#E2E8F0;border-radius:2px"></div>
            <div style="height:4px;width:72%;background:#E2E8F0;border-radius:2px"></div>
          </div>
        </div>
        <div class="pt-mini-tpl-label">${labels[2]}</div>
      </div>
    </div>`;
}

function renderHomepage(lang, canonicalPath = `/${lang}/`, relRoot = '../') {
  const t = LOCALES[lang];
  const p = (route) => pageHref(relRoot, route);
  const editorHref = `${relRoot}tools/cv-studio/index.html?lang=${lang}`;
  const upcomingIcons = {
    'cover-letter': ICONS.fileText,
    'invoice-maker': ICONS.receipt,
    'pdf-utilities': ICONS.files
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: t.faq.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a }
    }))
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'ProTools Studio',
    url: `${SITE_ORIGIN}${canonicalPath}`,
    inLanguage: lang
  };

  const bodyHtml = `
    <section class="pt-hero">
      <div class="pt-container">
        <div class="pt-hero-grid">
          <div class="pt-hero-copy">
            <div class="pt-eyebrow">${esc(t.hero.eyebrow)}</div>
            <h1>${esc(t.hero.title)}</h1>
            <p class="pt-hero-desc">${esc(t.hero.description)}</p>
            <div class="pt-hero-actions">
              <a class="pt-btn pt-btn-primary" href="${editorHref}" data-track-event="hero_create_cv" data-track-target="cv-studio">
                ${esc(t.hero.primaryCta)} ${ICONS.arrowRight}
              </a>
              <a class="pt-btn pt-btn-secondary" href="${p(`/${lang}/tools/`)}">
                ${esc(t.hero.secondaryCta)}
              </a>
            </div>
            <ul class="pt-hero-facts">
              ${t.hero.facts.map((f) => `<li>${ICONS.check}<span>${esc(f)}</span></li>`).join('')}
            </ul>
          </div>
          ${renderCvPreviewIllustration(t, lang)}
        </div>
      </div>
    </section>

    <section class="pt-section pt-section-alt" id="featured-tool">
      <div class="pt-container">
        <div class="pt-section-head">
          <div class="pt-eyebrow">${esc(t.featured.eyebrow)}</div>
          <h2>${esc(t.featured.sectionTitle || t.featured.title)}</h2>
        </div>

        <article class="pt-featured-card">
          <div>
            <div class="pt-featured-meta">
              <div class="pt-tool-icon-box">${ICONS.fileUser}</div>
              <span class="pt-status-pill">${esc(t.featured.status)}</span>
            </div>
            <h3>${esc(t.featured.title)}</h3>
            <p class="pt-featured-desc">${esc(t.featured.description)}</p>
            <ul class="pt-feature-checklist">
              ${t.featured.features.map((feat) => `<li>${ICONS.check}<span>${esc(feat)}</span></li>`).join('')}
            </ul>
            <div class="pt-featured-actions">
              <a class="pt-btn pt-btn-primary" href="${editorHref}" data-track-event="open_tool" data-track-target="cv-studio">
                ${esc(t.featured.openCta)} ${ICONS.arrowRight}
              </a>
              <a class="pt-btn pt-btn-secondary" href="${p(`/${lang}/tools/cv-builder/`)}">
                ${esc(t.featured.learnMoreCta)}
              </a>
            </div>
          </div>
          ${renderTemplateTrio(lang)}
        </article>
      </div>
    </section>

    <section class="pt-section">
      <div class="pt-container">
        <div class="pt-section-head is-centered">
          <div class="pt-eyebrow">${esc(t.howItWorks.eyebrow)}</div>
          <h2>${esc(t.howItWorks.title)}</h2>
          <p>${esc(t.howItWorks.description)}</p>
        </div>

        <div class="pt-grid-3">
          ${t.howItWorks.steps
            .map(
              (step, idx) => `
            <div class="pt-card">
              <div class="pt-step-num" aria-hidden="true">${idx + 1}</div>
              <h3>${esc(step.title)}</h3>
              <p>${esc(step.description)}</p>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="pt-section pt-section-alt">
      <div class="pt-container">
        <div class="pt-section-head">
          <div class="pt-eyebrow">${esc(t.whyChoose.eyebrow)}</div>
          <h2>${esc(t.whyChoose.title)}</h2>
          <p>${esc(t.whyChoose.description)}</p>
        </div>

        <div class="pt-grid-3">
          ${t.whyChoose.items
            .map(
              (item) => `
            <div class="pt-card">
              <h3>${esc(item.title)}</h3>
              <p>${esc(item.description)}</p>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="pt-section" id="guides">
      <div class="pt-container">
        <div class="pt-section-head" style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;max-width:none;gap:16px">
          <div style="max-width:640px">
            <div class="pt-eyebrow">${esc(t.guidesSection.eyebrow)}</div>
            <h2>${esc(t.guidesSection.title)}</h2>
            <p>${esc(t.guidesSection.description)}</p>
          </div>
          <a class="pt-btn pt-btn-secondary pt-btn-sm" href="${p(`/${lang}/guides/`)}">${esc(t.guidesSection.viewAll)} ${ICONS.arrowRight}</a>
        </div>

        <div class="pt-grid-3">
          ${GUIDES.map((g) => {
            const gd = g[lang];
            return `
              <a class="pt-card is-interactive" href="${p(`/${lang}/guides/${g.slug}/`)}">
                <div class="pt-guide-cat">${esc(g.category[lang])}</div>
                <h3>${esc(gd.title)}</h3>
                <p>${esc(gd.excerpt)}</p>
                <div class="pt-card-footer">
                  <span class="pt-card-link">${esc(t.guidesSection.readMore)} ${ICONS.arrowRight}</span>
                </div>
              </a>`;
          }).join('')}
        </div>
      </div>
    </section>

    <section class="pt-section pt-section-alt" id="upcoming">
      <div class="pt-container">
        <div class="pt-section-head">
          <div class="pt-eyebrow">${esc(t.upcoming.eyebrow)}</div>
          <h2>${esc(t.upcoming.title)}</h2>
          <p>${esc(t.upcoming.description)}</p>
        </div>

        <div class="pt-upcoming-list">
          ${t.upcoming.items
            .map(
              (item) => `
            <div class="pt-upcoming-item">
              <div class="pt-upcoming-icon">${upcomingIcons[item.id] || ICONS.files}</div>
              <div>
                <h3>${esc(item.name)}</h3>
                <p>${esc(item.description)}</p>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="pt-section" id="faq">
      <div class="pt-container">
        <div class="pt-section-head is-centered">
          <div class="pt-eyebrow">${esc(t.faq.eyebrow)}</div>
          <h2>${esc(t.faq.title)}</h2>
          <p>${esc(t.faq.description)}</p>
        </div>

        <div class="pt-faq-list">
          ${t.faq.items
            .map(
              (item, idx) => `
            <div class="pt-faq-item">
              <button type="button" class="pt-faq-trigger" data-faq-trigger aria-expanded="${idx === 0 ? 'true' : 'false'}" aria-controls="faq-panel-${idx}">
                <span>${esc(item.q)}</span>
                ${ICONS.chevronDown}
              </button>
              <div class="pt-faq-panel" id="faq-panel-${idx}" ${idx === 0 ? '' : 'hidden'}>
                <p>${esc(item.a)}</p>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    relRoot,
    title: `${t.site.name} — ${t.site.tagline}`,
    description: t.site.description,
    canonicalPath,
    enPath: '/en/',
    kmPath: '/km/',
    activeNav: 'home',
    pageType: 'home',
    adsEligible: lang === 'en',
    jsonLd: [websiteSchema, faqSchema],
    bodyHtml
  });
}

function renderToolsDirectory(lang) {
  const relRoot = '../../';
  const t = LOCALES[lang];
  const p = (route) => pageHref(relRoot, route);
  const editorHref = `${relRoot}tools/cv-studio/index.html?lang=${lang}`;
  const upcomingIcons = {
    'cover-letter': ICONS.fileText,
    'invoice-maker': ICONS.receipt,
    'pdf-utilities': ICONS.files
  };

  const bodyHtml = `
    <section class="pt-page-hero">
      <div class="pt-container">
        <nav class="pt-breadcrumb" aria-label="Breadcrumb">
          <a href="${p(`/${lang}/`)}">${esc(t.nav.home)}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">${esc(t.nav.tools)}</span>
        </nav>
        <h1>${esc(t.toolsPage.title)}</h1>
        <p>${esc(t.toolsPage.description)}</p>
      </div>
    </section>

    <section class="pt-section" data-tools-directory>
      <div class="pt-container">
        <div class="pt-filter-bar">
          <div class="pt-search-box">
            ${ICONS.search}
            <input type="search" class="pt-search-input" data-dir-search placeholder="${esc(t.toolsPage.searchPlaceholder)}" aria-label="${esc(t.toolsPage.searchPlaceholder)}" />
            <button type="button" class="pt-search-clear" data-dir-clear aria-label="${esc(t.toolsPage.clearSearch)}">${ICONS.clearX}</button>
          </div>
          <div class="pt-category-pills" role="group" aria-label="${esc(t.toolsPage.allCategories)}">
            <button type="button" class="pt-cat-pill is-active" data-dir-cat="all" aria-pressed="true">${esc(t.toolsPage.allCategories)}</button>
            <button type="button" class="pt-cat-pill" data-dir-cat="career" aria-pressed="false">${esc(t.toolsPage.career)}</button>
          </div>
        </div>

        <p style="font-size:14px;color:var(--pt-muted);margin-bottom:20px" data-dir-count data-count-template="${esc(t.toolsPage.resultCount)}"></p>

        <article class="pt-featured-card" data-tool-card data-tool-cat="career" data-tool-search="executive cv studio resume a4 pdf word docx khmer english ats templates ប្រវត្តិរូបសង្ខេប">
          <div>
            <div class="pt-featured-meta">
              <div class="pt-tool-icon-box">${ICONS.fileUser}</div>
              <span class="pt-status-pill">${esc(t.featured.status)}</span>
            </div>
            <h3>${esc(t.featured.title)}</h3>
            <p class="pt-featured-desc">${esc(t.featured.description)}</p>
            <ul class="pt-feature-checklist">
              ${t.featured.features.map((feat) => `<li>${ICONS.check}<span>${esc(feat)}</span></li>`).join('')}
            </ul>
            <div class="pt-featured-actions">
              <a class="pt-btn pt-btn-primary" href="${editorHref}" data-track-event="open_tool" data-track-target="cv-studio">
                ${esc(t.featured.openCta)} ${ICONS.arrowRight}
              </a>
              <a class="pt-btn pt-btn-secondary" href="${p(`/${lang}/tools/cv-builder/`)}">
                ${esc(t.featured.learnMoreCta)}
              </a>
            </div>
          </div>
          ${renderTemplateTrio(lang)}
        </article>

        <div class="pt-empty-state" data-dir-empty hidden>
          <h3>${esc(t.toolsPage.emptyTitle)}</h3>
          <p style="margin:8px 0 18px">${esc(t.toolsPage.emptyDesc)}</p>
          <button type="button" class="pt-btn pt-btn-secondary pt-btn-sm" data-dir-reset>${esc(t.toolsPage.resetFilters)}</button>
        </div>
      </div>
    </section>

    <section class="pt-section pt-section-alt">
      <div class="pt-container">
        <div class="pt-section-head">
          <div class="pt-eyebrow">${esc(t.upcoming.eyebrow)}</div>
          <h2>${esc(t.upcoming.title)}</h2>
          <p>${esc(t.upcoming.description)}</p>
        </div>
        <div class="pt-upcoming-list">
          ${t.upcoming.items
            .map(
              (item) => `
            <div class="pt-upcoming-item">
              <div class="pt-upcoming-icon">${upcomingIcons[item.id] || ICONS.files}</div>
              <div>
                <h3>${esc(item.name)}</h3>
                <p>${esc(item.description)}</p>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    relRoot,
    title: `${t.toolsPage.title} — ${t.site.name}`,
    description: t.toolsPage.description,
    canonicalPath: `/${lang}/tools/`,
    enPath: '/en/tools/',
    kmPath: '/km/tools/',
    activeNav: 'tools',
    pageType: 'tools-directory',
    adsEligible: false,
    bodyHtml
  });
}

function renderCvBuilderOverview(lang) {
  const relRoot = '../../../';
  const t = LOCALES[lang];
  const p = (route) => pageHref(relRoot, route);
  const editorHref = `${relRoot}tools/cv-studio/index.html?lang=${lang}`;
  const isKm = lang === 'km';

  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Executive CV Studio',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web Browser',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    inLanguage: ['en', 'km']
  };

  const templatesList = [
    'Modern Corporate',
    'Minimalist ATS-Friendly',
    'Software Engineer / IT',
    'Executive Professional',
    'Elegant Two-Column',
    'Harvard Classic',
    'Swiss Clean Grid',
    'Executive Navy Sidebar',
    'Right-Sidebar Modern',
    'Nordic Timeline Minimal'
  ];

  const bodyHtml = `
    <section class="pt-page-hero">
      <div class="pt-container">
        <nav class="pt-breadcrumb" aria-label="Breadcrumb">
          <a href="${p(`/${lang}/`)}">${esc(t.nav.home)}</a>
          <span aria-hidden="true">/</span>
          <a href="${p(`/${lang}/tools/`)}">${esc(t.nav.tools)}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">${esc(t.featured.title)}</span>
        </nav>
        <h1>${isKm ? 'Executive CV Studio — ឧបករណ៍បង្កើត CV ខ្នាត A4 ឥតគិតថ្លៃ' : 'Executive CV Studio — Free A4 CV Builder (PDF & Word Export)'}</h1>
        <p>${esc(t.featured.description)}</p>
        <div style="margin-top:22px;display:flex;flex-wrap:wrap;gap:12px">
          <a class="pt-btn pt-btn-primary" href="${editorHref}" data-track-event="open_tool" data-track-target="cv-studio">
            ${esc(t.featured.openCta)} ${ICONS.arrowRight}
          </a>
          <a class="pt-btn pt-btn-secondary" href="${p(`/${lang}/guides/how-to-write-a-professional-cv/`)}">
            ${isKm ? 'អានមគ្គុទ្ទេសក៍សរសេរ CV' : 'Read CV Writing Guide'}
          </a>
        </div>
      </div>
    </section>

    <section class="pt-section">
      <div class="pt-container">
        <div class="pt-article-layout">
          <div class="pt-prose">
            <h2>${isKm ? 'មុខងារពិតប្រាកដដែលមានក្នុង Executive CV Studio' : 'Verified Features Built Into Executive CV Studio'}</h2>
            <ul>
              ${t.featured.features.map((f) => `<li>${esc(f)}</li>`).join('')}
            </ul>

            <h2>${isKm ? 'គំរូ CV ទាំង ១០ ប្រភេទ' : 'All 10 Included A4 Templates'}</h2>
            <p>${isKm ? 'អ្នកអាចប្តូរគំរូណាមួយក្នុងចំណោម ១០ គំរូខាងក្រោមបានភ្លាមៗ ដោយមិនបាត់បង់ព័ត៌មានដែលអ្នកបានសរសេរឡើយ៖' : 'Switch between all 10 professionally structured A4 layouts at any time without retyping a single line of your CV:'}</p>
            <ul>
              ${templatesList.map((name) => `<li><strong>${esc(name)}</strong></li>`).join('')}
            </ul>

            <h2>${isKm ? 'ភាពឯកជន និងការរក្សាទុកទិន្នន័យ' : 'Privacy & Local Browser Storage'}</h2>
            <p>${isKm ? 'ព័ត៌មាន CV និងរូបថតរបស់អ្នកត្រូវបានរក្សាទុកតែក្នុងកម្មវិធីរុករកលើឧបករណ៍របស់អ្នកផ្ទាល់។ អ្នកក៏អាចទាញយកឯកសារបម្រុង JSON ដើម្បីបើកលើកុំព្យូទ័រផ្សេងបានគ្រប់ពេល។' : 'All CV edits, profile photos, PDF captures, and Microsoft Word (.docx) exports happen locally inside your browser. Export a JSON backup anytime to move your CV between devices.'}</p>

            <div class="pt-callout">
              <strong>${isKm ? 'ត្រៀមខ្លួនបង្កើត CV ហើយឬនៅ?' : 'Ready to build your CV?'}</strong>
              <p style="margin-bottom:12px">${isKm ? 'ចាប់ផ្តើមប្រើប្រាស់ឥតគិតថ្លៃភ្លាមៗ ដោយមិនចាំបាច់ចុះឈ្មោះ។' : 'Launch the editor right in your browser—no account or credit card needed.'}</p>
              <a class="pt-btn pt-btn-primary pt-btn-sm" href="${editorHref}">${esc(t.featured.openCta)} ${ICONS.arrowRight}</a>
            </div>
          </div>

          <aside class="pt-aside-box">
            <h3>${esc(t.featured.title)}</h3>
            <p>${isKm ? 'បើកផ្ទាំងកែសម្រួល CV ដោយផ្ទាល់លើកម្មវិធីរុករក ជាមួយទម្រង់ A4 ផ្ទាល់។' : 'Open the live A4 CV editor directly in your browser.'}</p>
            <a class="pt-btn pt-btn-primary" style="width:100%" href="${editorHref}">${esc(t.featured.openCta)}</a>
            <ul class="pt-aside-links">
              ${GUIDES.slice(0, 4)
                .map((g) => `<li><a href="${p(`/${lang}/guides/${g.slug}/`)}">${esc(g[lang].title)}</a></li>`)
                .join('')}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    relRoot,
    title: isKm
      ? 'Executive CV Studio — ឧបករណ៍បង្កើត CV ខ្នាត A4 (PDF & Word) | ProTools Studio'
      : 'Executive CV Studio — Free A4 CV Builder (PDF & Word Export) | ProTools Studio',
    description: t.featured.description,
    canonicalPath: `/${lang}/tools/cv-builder/`,
    enPath: '/en/tools/cv-builder/',
    kmPath: '/km/tools/cv-builder/',
    activeNav: 'tools',
    pageType: 'tool-overview',
    adsEligible: lang === 'en',
    jsonLd: appSchema,
    bodyHtml
  });
}

function renderGuidesIndex(lang) {
  const relRoot = '../../';
  const t = LOCALES[lang];
  const p = (route) => pageHref(relRoot, route);
  const bodyHtml = `
    <section class="pt-page-hero">
      <div class="pt-container">
        <nav class="pt-breadcrumb" aria-label="Breadcrumb">
          <a href="${p(`/${lang}/`)}">${esc(t.nav.home)}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">${esc(t.nav.guides)}</span>
        </nav>
        <h1>${esc(t.guidesSection.title)}</h1>
        <p>${esc(t.guidesSection.description)}</p>
      </div>
    </section>

    <section class="pt-section">
      <div class="pt-container">
        <div class="pt-grid-3">
          ${GUIDES.map((g) => {
            const gd = g[lang];
            return `
              <a class="pt-card is-interactive" href="${p(`/${lang}/guides/${g.slug}/`)}">
                <div class="pt-guide-cat">${esc(g.category[lang])}</div>
                <h3>${esc(gd.title)}</h3>
                <p>${esc(gd.excerpt)}</p>
                <div class="pt-card-footer">
                  <span class="pt-card-link">${esc(t.guidesSection.readMore)} ${ICONS.arrowRight}</span>
                </div>
              </a>`;
          }).join('')}
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    relRoot,
    title: `${t.guidesSection.title} — ${t.site.name}`,
    description: t.guidesSection.description,
    canonicalPath: `/${lang}/guides/`,
    enPath: '/en/guides/',
    kmPath: '/km/guides/',
    activeNav: 'guides',
    pageType: 'guides-index',
    adsEligible: lang === 'en',
    bodyHtml
  });
}

function renderGuideArticle(lang, guide) {
  const relRoot = '../../../';
  const t = LOCALES[lang];
  const p = (route) => pageHref(relRoot, route);
  const gd = guide[lang];
  const editorHref = `${relRoot}tools/cv-studio/index.html?lang=${lang}`;
  const related = GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 4);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: gd.title,
    description: gd.description,
    inLanguage: lang,
    publisher: { '@type': 'Organization', name: 'ProTools Studio' }
  };

  const bodyHtml = `
    <section class="pt-page-hero">
      <div class="pt-container">
        <nav class="pt-breadcrumb" aria-label="Breadcrumb">
          <a href="${p(`/${lang}/`)}">${esc(t.nav.home)}</a>
          <span aria-hidden="true">/</span>
          <a href="${p(`/${lang}/guides/`)}">${esc(t.nav.guides)}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">${esc(guide.category[lang])}</span>
        </nav>
        <h1>${esc(gd.title)}</h1>
        <p>${esc(gd.description)}</p>
      </div>
    </section>

    <section class="pt-section">
      <div class="pt-container">
        <div class="pt-article-layout">
          <article class="pt-prose">
            ${gd.sections
              .map(
                (sec) => `
              <h2>${esc(sec.heading)}</h2>
              ${sec.paragraphs.map((para) => `<p>${esc(para)}</p>`).join('')}
              ${sec.bullets ? `<ul>${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
            `
              )
              .join('')}

            ${
              gd.callout
                ? `<div class="pt-callout">
                    <strong>${esc(gd.callout.title)}</strong>
                    <p style="margin:0">${esc(gd.callout.text)}</p>
                  </div>`
                : ''
            }

            <div class="pt-ad-slot" data-ad-active="false" aria-hidden="true"></div>
          </article>

          <aside class="pt-aside-box">
            <h3>${esc(t.featured.title)}</h3>
            <p>${esc(t.featured.description)}</p>
            <a class="pt-btn pt-btn-primary" style="width:100%" href="${editorHref}" data-track-event="guide_open_cv" data-track-target="${esc(guide.slug)}">
              ${esc(t.featured.openCta)} ${ICONS.arrowRight}
            </a>
            <ul class="pt-aside-links">
              ${related.map((r) => `<li><a href="${p(`/${lang}/guides/${r.slug}/`)}">${esc(r[lang].title)}</a></li>`).join('')}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    relRoot,
    title: `${gd.title} | ${t.site.name}`,
    description: gd.description,
    canonicalPath: `/${lang}/guides/${guide.slug}/`,
    enPath: `/en/guides/${guide.slug}/`,
    kmPath: `/km/guides/${guide.slug}/`,
    activeNav: 'guides',
    pageType: 'guide',
    adsEligible: lang === 'en',
    jsonLd: articleSchema,
    bodyHtml
  });
}

function renderStaticInfoPage(lang, slug, spec) {
  const relRoot = '../../';
  const t = LOCALES[lang];
  const p = (route) => pageHref(relRoot, route);
  const pd = spec[lang];

  const bodyHtml = `
    <section class="pt-page-hero">
      <div class="pt-container">
        <nav class="pt-breadcrumb" aria-label="Breadcrumb">
          <a href="${p(`/${lang}/`)}">${esc(t.nav.home)}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">${esc(pd.title)}</span>
        </nav>
        <h1>${esc(pd.title)}</h1>
        <p>${esc(pd.description)}</p>
      </div>
    </section>

    <section class="pt-section">
      <div class="pt-container">
        <div class="pt-article-layout">
          <article class="pt-prose">
            ${pd.sections
              .map(
                (sec) => `
              <h2>${esc(sec.heading)}</h2>
              ${sec.paragraphs.map((para) => `<p>${esc(para)}</p>`).join('')}
            `
              )
              .join('')}
          </article>
          <aside class="pt-aside-box">
            <h3>${esc(t.featured.title)}</h3>
            <p>${lang === 'km' ? 'បង្កើត CV ខ្នាត A4 ឥតគិតថ្លៃជាមួយគំរូ ១០ ប្រភេទ ទាំងភាសាខ្មែរ និងអង់គ្លេស។' : 'Create a clean A4 CV with 10 templates in English and Khmer, free in your browser.'}</p>
            <a class="pt-btn pt-btn-primary" style="width:100%" href="${relRoot}tools/cv-studio/index.html?lang=${lang}">${esc(t.featured.openCta)}</a>
          </aside>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    relRoot,
    title: `${pd.title} | ${t.site.name}`,
    description: pd.description,
    canonicalPath: `/${lang}/${slug}/`,
    enPath: `/en/${slug}/`,
    kmPath: `/km/${slug}/`,
    activeNav: slug === 'about' ? 'about' : '',
    pageType: slug,
    adsEligible: Boolean(spec.adsEligible && spec.adsEligible[lang]),
    bodyHtml
  });
}

function render404Page() {
  const relRoot = '/';
  const bodyHtml = `
    <section class="pt-section" style="padding:96px 0">
      <div class="pt-container" style="max-width:640px;text-align:center">
        <div class="pt-eyebrow" style="justify-content:center">404</div>
        <h1 style="font-size:clamp(28px,4vw,40px);margin-bottom:14px">Page not found / រកមិនឃើញទំព័រនេះទេ</h1>
        <p style="margin-bottom:28px">
          The page you requested could not be found. Return to the homepage or open Executive CV Studio directly.
        </p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px">
          <a class="pt-btn pt-btn-primary" href="/en/">Go to Home (English)</a>
          <a class="pt-btn pt-btn-secondary" href="/km/" lang="km">ទៅទំព័រដើម (ខ្មែរ)</a>
          <a class="pt-btn pt-btn-ghost" href="/tools/cv-studio/">Open Executive CV Studio</a>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang: 'en',
    relRoot,
    title: 'Page Not Found (404) — ProTools Studio',
    description: 'The requested page could not be found on ProTools Studio.',
    canonicalPath: '/404.html',
    enPath: '/en/',
    kmPath: '/km/',
    activeNav: '',
    pageType: '404',
    adsEligible: false,
    noindex: true,
    bodyHtml
  });
}

// ============================================================================
// Generate all static files
// ============================================================================
const sitemapPairs = [];

// Root / serves English homepage with canonical /en/ and depth-0 relative paths
writeOut('index.html', renderHomepage('en', '/en/', ''));

for (const lang of ['en', 'km']) {
  writeOut(`${lang}/index.html`, renderHomepage(lang, `/${lang}/`, '../'));
  writeOut(`${lang}/tools/index.html`, renderToolsDirectory(lang));
  writeOut(`${lang}/tools/cv-builder/index.html`, renderCvBuilderOverview(lang));
  writeOut(`${lang}/guides/index.html`, renderGuidesIndex(lang));

  for (const guide of GUIDES) {
    writeOut(`${lang}/guides/${guide.slug}/index.html`, renderGuideArticle(lang, guide));
  }

  for (const [slug, spec] of Object.entries(STATIC_PAGES)) {
    writeOut(`${lang}/${slug}/index.html`, renderStaticInfoPage(lang, slug, spec));
  }
}

// Collect sitemap pairs
sitemapPairs.push({ en: '/en/', km: '/km/', priority: '1.0' });
sitemapPairs.push({ en: '/en/tools/', km: '/km/tools/', priority: '0.9' });
sitemapPairs.push({ en: '/en/tools/cv-builder/', km: '/km/tools/cv-builder/', priority: '0.95' });
sitemapPairs.push({ en: '/en/guides/', km: '/km/guides/', priority: '0.85' });
for (const guide of GUIDES) {
  sitemapPairs.push({ en: `/en/guides/${guide.slug}/`, km: `/km/guides/${guide.slug}/`, priority: '0.8' });
}
for (const slug of Object.keys(STATIC_PAGES)) {
  sitemapPairs.push({ en: `/en/${slug}/`, km: `/km/${slug}/`, priority: slug === 'about' ? '0.6' : '0.4' });
}

// Custom 404
writeOut('404.html', render404Page());

// Favicon SVG
writeOut(
  'assets/favicon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none">
  <rect width="36" height="36" rx="10" fill="#2563EB"/>
  <rect x="9" y="8" width="14" height="18" rx="3" stroke="#FFFFFF" stroke-width="2.2"/>
  <path d="M13 14h6M13 18h6M13 22h4" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
  <circle cx="25" cy="24" r="5" fill="#FFFFFF" stroke="#2563EB" stroke-width="2"/>
  <path d="M23.3 24l1.1 1.2 2.4-2.5" stroke="#2563EB" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`
);

// Open Graph SVG template (rendered to assets/og-cover.png for full social crawler compatibility)
writeOut(
  'assets/og-cover.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fill="none">
  <rect width="1200" height="630" fill="#F8FAFC"/>
  <rect x="56" y="56" width="1088" height="518" rx="28" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
  <rect x="112" y="122" width="56" height="56" rx="14" fill="#2563EB"/>
  <rect x="126" y="135" width="22" height="28" rx="4" stroke="#FFFFFF" stroke-width="3"/>
  <path d="M132 144h10M132 150h10M132 156h6" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
  <text x="188" y="160" fill="#0F172A" font-family="Inter, Segoe UI, sans-serif" font-size="30" font-weight="700">ProTools Studio</text>
  <text x="112" y="256" fill="#0F172A" font-family="Inter, Segoe UI, sans-serif" font-size="52" font-weight="700">Create professional</text>
  <text x="112" y="320" fill="#0F172A" font-family="Inter, Segoe UI, sans-serif" font-size="52" font-weight="700">documents with ease.</text>
  <text x="112" y="388" fill="#475569" font-family="Inter, Segoe UI, sans-serif" font-size="25">Free browser-based CV builder &amp; productivity tools</text>
  <text x="112" y="426" fill="#475569" font-family="Inter, Segoe UI, sans-serif" font-size="25">in English and Khmer Unicode — A4 PDF &amp; Word (.docx)</text>
  <rect x="112" y="468" width="248" height="52" rx="12" fill="#2563EB"/>
  <text x="150" y="502" fill="#FFFFFF" font-family="Inter, Segoe UI, sans-serif" font-size="21" font-weight="600">Executive CV Studio</text>
  <rect x="780" y="116" width="308" height="398" rx="16" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
  <rect x="802" y="138" width="264" height="72" rx="10" fill="#1B365D"/>
  <rect x="820" y="158" width="136" height="14" rx="4" fill="#FFFFFF"/>
  <rect x="820" y="182" width="96" height="10" rx="4" fill="#93C5FD"/>
  <rect x="802" y="232" width="96" height="10" rx="3" fill="#2563EB"/>
  <rect x="802" y="254" width="252" height="10" rx="3" fill="#E2E8F0"/>
  <rect x="802" y="274" width="218" height="10" rx="3" fill="#E2E8F0"/>
  <rect x="802" y="294" width="234" height="10" rx="3" fill="#E2E8F0"/>
  <rect x="802" y="330" width="110" height="10" rx="3" fill="#2563EB"/>
  <rect x="802" y="352" width="248" height="10" rx="3" fill="#E2E8F0"/>
  <rect x="802" y="372" width="204" height="10" rx="3" fill="#E2E8F0"/>
  <rect x="802" y="420" width="82" height="26" rx="8" fill="#EFF6FF" stroke="#BFDBFE"/>
  <rect x="894" y="420" width="94" height="26" rx="8" fill="#EFF6FF" stroke="#BFDBFE"/>
  <rect x="998" y="420" width="68" height="26" rx="8" fill="#EFF6FF" stroke="#BFDBFE"/>
</svg>`
);

// sitemap.xml with hreflang alternates
const sitemapEntries = sitemapPairs
  .flatMap((pair) => [
    { loc: pair.en, en: pair.en, km: pair.km, priority: pair.priority },
    { loc: pair.km, en: pair.en, km: pair.km, priority: pair.priority }
  ])
  .map(
    (entry) => `  <url>
    <loc>${SITE_ORIGIN}${entry.loc}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE_ORIGIN}${entry.en}" />
    <xhtml:link rel="alternate" hreflang="km" href="${SITE_ORIGIN}${entry.km}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${entry.en}" />
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n');

writeOut(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapEntries}
</urlset>
`
);

// robots.txt (allows public routes; disallows private backup & non-indexed interactive workspace)
writeOut(
  'robots.txt',
  `User-agent: *
Allow: /
Disallow: /_private_backup/
Disallow: /tools/cv-studio/

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`
);

// Cloudflare Pages _headers
writeOut(
  '_headers',
  `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/shared/*
  Cache-Control: public, max-age=86400

/locales/*
  Cache-Control: public, max-age=86400

/assets/*
  Cache-Control: public, max-age=604800

/tools/cv-studio/vendor/*
  Cache-Control: public, max-age=2592000

/tools/cv-studio/*
  X-Robots-Tag: noindex, nofollow
`
);

// Cloudflare Pages _redirects (clean legacy compatibility without breaking direct URLs)
writeOut(
  '_redirects',
  `/tools/cv-builder /en/tools/cv-builder/ 301
/guides /en/guides/ 301
/about /en/about/ 301
/contact /en/contact/ 301
/privacy-policy /en/privacy-policy/ 301
/terms-of-use /en/terms-of-use/ 301
/cookie-policy /en/cookie-policy/ 301
/disclaimer /en/disclaimer/ 301
`
);

console.log(`Generated static bilingual site: ${sitemapPairs.length * 2 + 2} HTML pages + sitemap.xml, robots.txt, _headers, _redirects.`);
