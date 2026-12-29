import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const siteUrl = process.env.PUBLIC_SITE_URL || 'https://example.pages.dev';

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
