import { describe, expect, it } from 'vitest';
import {
  ADS_ENABLED,
  evaluateAdEligibility,
  isProductionHostname
} from '@/config/advertising';

describe('Google AdSense Policy Guardrails', () => {
  it('defaults ADS_ENABLED to false', () => {
    expect(ADS_ENABLED).toBe(false);
  });

  it('rejects localhost, file protocol, and Cloudflare preview subdomains', () => {
    expect(isProductionHostname('localhost', 'http:')).toBe(false);
    expect(isProductionHostname('127.0.0.1', 'http:')).toBe(false);
    expect(isProductionHostname('example.com', 'file:')).toBe(false);
    expect(isProductionHostname('abc123.protools-studio.pages.dev', 'https:')).toBe(false);
    expect(isProductionHostname('protools-studio.pages.dev', 'https:')).toBe(true);
    expect(isProductionHostname('protoolsstudio.com', 'https:')).toBe(true);
  });

  it('strictly rejects Khmer pages even when all other conditions are met', () => {
    const res = evaluateAdEligibility({
      adsEnabled: true,
      clientId: 'ca-pub-1234567890123456',
      hostname: 'protoolsstudio.com',
      protocol: 'https:',
      language: 'km',
      pageType: 'guide',
      hasOriginalContent: true,
      hasUserConsent: true
    });
    expect(res.eligible).toBe(false);
    expect(res.reasons).toContain('unsupported_language_km');
  });

  it('strictly rejects CV editor, export, print, and 404 pages', () => {
    for (const pageType of ['cv-editor', 'preview', 'export', 'print', '404', 'coming-soon'] as const) {
      const res = evaluateAdEligibility({
        adsEnabled: true,
        clientId: 'ca-pub-1234567890123456',
        hostname: 'protoolsstudio.com',
        protocol: 'https:',
        language: 'en',
        pageType,
        hasOriginalContent: true,
        hasUserConsent: true
      });
      expect(res.eligible).toBe(false);
    }
  });

  it('allows eligible production English editorial pages only when explicitly enabled with consent', () => {
    const res = evaluateAdEligibility({
      adsEnabled: true,
      clientId: 'ca-pub-1234567890123456',
      hostname: 'protoolsstudio.com',
      protocol: 'https:',
      language: 'en',
      pageType: 'guide',
      hasOriginalContent: true,
      hasUserConsent: true
    });
    expect(res.eligible).toBe(true);
    expect(res.reasons).toHaveLength(0);
  });
});
