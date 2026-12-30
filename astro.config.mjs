import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Pages supplies a per-build hostname. Keep canonical URLs on the stable project domain.
const pagesUrl = process.env.CF_PAGES_URL;
const pagesHost = pagesUrl && new URL(pagesUrl).hostname;
const productionHost = pagesHost?.endsWith('.pages.dev')
  ? pagesHost.split('.').slice(-3).join('.')
  : undefined;
const siteUrl =
  process.env.PUBLIC_SITE_URL ||
  (productionHost ? `https://${productionHost}` : 'https://example.pages.dev');

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    react(),
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en',
          km: 'km'
        }
      },
      filter: (page) => !page.includes('/404') && !page.includes('/tools/cv-studio/')
    })
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      sourcemap: false
    }
  }
});
