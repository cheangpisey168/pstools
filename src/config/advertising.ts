import type { Locale } from './site';

/**
 * Centralized Google AdSense Readiness Configuration.
 *
 * STRICT POLICY GUARDRAILS:
 * - ADS_ENABLED defaults to false (never activates real ads during dev/staging).
 * - Google AdSense does NOT currently support Khmer (`km`) as a primary content language.
 *   Advertising is strictly prohibited on all Khmer pages.
 * - Advertising is strictly prohibited on interactive tools/editors, forms, previews,
 *   export/print views, error pages, empty states, Coming Soon pages, and preview hosts.
 */
export const ADS_ENABLED = false;

export const ADSENSE_CLIENT_ID = ''; // Configure only after official Google AdSense approval

export const SUPPORTED_AD_LANGUAGES: readonly Locale[] = ['en'] as const;

export type PageType =
  | 'home'
  | 'guide'
  | 'guides-index'
  | 'tool-overview'
  | 'tools-directory'
  | 'cv-editor'
  | 'preview'
  | 'export'
  | 'print'
  | 'about'
  | 'contact'
  | 'legal'
  | 'coming-soon'
  | 'empty'
  | 'error'
  | '404';

export const FORBIDDEN_AD_PAGE_TYPES: readonly PageType[] = [
  'cv-editor',
  'preview',
  'export',
  'print',
  'coming-soon',
  'empty',
  'error',
  '404',
  'legal',
  'contact'
] as const;

export const ELIGIBLE_AD_PAGE_TYPES: readonly PageType[] = [
  'home',
  'guide',
  'guides-index',
  'tool-overview'
] as const;

export interface AdEligibilityInput {
  adsEnabled?: boolean;
  clientId?: string;
  hostname?: string;
  protocol?: string;
  language: Locale;
  pageType: PageType;
  hasOriginalContent: boolean;
  hasUserConsent: boolean;
}

export interface AdEligibilityResult {
  eligible: boolean;
  reasons: string[];
}

export function isProductionHostname(hostname?: string, protocol?: string): boolean {
  if (!hostname) return false;
  if (protocol === 'file:') return false;
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1' || h === '::1' || h.endsWith('.local')) return false;
  // Exclude Cloudflare Pages preview subdomains like <hash>.<project>.pages.dev
  if (h.endsWith('.pages.dev') && h.split('.').length > 3) return false;
  return true;
}

export function evaluateAdEligibility(input: AdEligibilityInput): AdEligibilityResult {
  const reasons: string[] = [];
  const enabled = input.adsEnabled ?? ADS_ENABLED;
  const clientId = input.clientId ?? ADSENSE_CLIENT_ID;

  if (!enabled) reasons.push('feature_flag_disabled');
  if (!clientId || !/^ca-pub-\d{10,}$/.test(clientId)) reasons.push('missing_or_invalid_client_id');
  if (!isProductionHostname(input.hostname, input.protocol)) reasons.push('non_production_host');
  if (!SUPPORTED_AD_LANGUAGES.includes(input.language)) {
    reasons.push(`unsupported_language_${input.language}`);
  }
  if (FORBIDDEN_AD_PAGE_TYPES.includes(input.pageType)) {
    reasons.push(`forbidden_page_type_${input.pageType}`);
  } else if (!ELIGIBLE_AD_PAGE_TYPES.includes(input.pageType)) {
    reasons.push(`non_editorial_page_type_${input.pageType}`);
  }
  if (!input.hasOriginalContent) reasons.push('insufficient_original_content');
  if (!input.hasUserConsent) reasons.push('consent_not_satisfied');

  return {
    eligible: reasons.length === 0,
    reasons
  };
}
