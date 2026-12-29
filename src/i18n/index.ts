import type { Locale } from '@/config/site';
import en from './en.json';
import km from './km.json';

export type Dictionary = typeof en;

const DICTIONARIES: Record<Locale, Dictionary> = { en, km };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}

export function t(locale: Locale, dottedKey: string): string {
  const dict = getDictionary(locale) as unknown as Record<string, unknown>;
  const parts = dottedKey.split('.');
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return dottedKey;
    }
  }
  return typeof current === 'string' ? current : dottedKey;
}

export function switchLocalePath(pathname: string, targetLocale: Locale): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (clean === '/' || clean === '/index.html') return `/${targetLocale}/`;
  const replaced = clean.replace(/^\/(en|km)(?=\/|$)/, `/${targetLocale}`);
  return replaced.endsWith('/') ? replaced : `${replaced}/`;
}
