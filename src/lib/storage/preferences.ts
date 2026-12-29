import type { Locale } from '@/config/site';

export type ThemeMode = 'light' | 'dark' | 'system';

export const PREFERENCE_KEYS = {
  themeMode: 'protools_theme_mode',
  legacyTheme: 'executive_cv_studio_theme',
  language: 'protools_lang',
  preferredTemplate: 'protools_preferred_template'
} as const;

export function getStoredThemeMode(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const mode = window.localStorage.getItem(PREFERENCE_KEYS.themeMode);
    if (mode === 'light' || mode === 'dark' || mode === 'system') return mode;
    const legacy = window.localStorage.getItem(PREFERENCE_KEYS.legacyTheme);
    if (legacy === 'light' || legacy === 'dark') return legacy;
  } catch {
    // Ignore storage access failures in private browsing
  }
  return 'light';
}

export function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  }
  return mode;
}

export function applyThemeMode(mode: ThemeMode, persist = true): 'light' | 'dark' {
  const resolved = resolveTheme(mode);
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.dataset.themeMode = mode;
    root.dataset.theme = resolved;
    root.classList.toggle('dark', resolved === 'dark');
  }
  if (persist && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PREFERENCE_KEYS.themeMode, mode);
      window.localStorage.setItem(PREFERENCE_KEYS.legacyTheme, resolved);
    } catch {
      // Ignore storage errors
    }
  }
  return resolved;
}

export function persistLanguage(locale: Locale): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFERENCE_KEYS.language, locale);
  } catch {
    // Ignore storage errors
  }
}

export function getStoredLanguage(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(PREFERENCE_KEYS.language);
    if (saved === 'en' || saved === 'km') return saved;
  } catch {
    // Ignore
  }
  return 'en';
}
