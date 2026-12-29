export type Locale = 'en' | 'km';

export const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'km'] as const;
export const DEFAULT_LOCALE: Locale = 'en';

export const SITE_CONFIG = {
  name: 'ProTools Studio',
  defaultUrl: import.meta.env.PUBLIC_SITE_URL || 'https://example.pages.dev',
  ogImagePath: '/images/og-cover.png',
  faviconPath: '/favicon.svg',
  ga4Id: import.meta.env.PUBLIC_GA4_ID || ''
} as const;

export function buildAbsoluteUrl(pathname: string, siteBase?: string): string {
  const base = (siteBase || SITE_CONFIG.defaultUrl).replace(/\/+$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${base}${cleanPath}`;
}
