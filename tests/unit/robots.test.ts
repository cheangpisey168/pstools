import { describe, expect, it } from 'vitest';
import { buildRobotsTxt, resolveProductionOrigin } from '@/pages/robots.txt';

describe('robots.txt generation', () => {
  it('uses PUBLIC_SITE_URL when configured', () => {
    const origin = resolveProductionOrigin({
      PUBLIC_SITE_URL: 'https://pstools.example.org/',
      CF_PAGES_URL: 'https://abc123.pstools.pages.dev'
    });
    expect(origin).toBe('https://pstools.example.org');
    const body = buildRobotsTxt(origin);
    expect(body).toContain('Sitemap: https://pstools.example.org/sitemap-index.xml');
    expect(body).not.toContain('_private_backup');
  });

  it('normalizes Cloudflare preview URLs to the stable pages.dev production origin', () => {
    const origin = resolveProductionOrigin({
      CF_PAGES_URL: 'https://9a8b7c6d.pstools.pages.dev'
    });
    expect(origin).toBe('https://pstools.pages.dev');
    const body = buildRobotsTxt(origin);
    expect(body).toContain('Sitemap: https://pstools.pages.dev/sitemap-index.xml');
    expect(body).not.toContain('9a8b7c6d');
  });

  it('omits Sitemap directive instead of hardcoding an unconfirmed domain when unset', () => {
    const origin = resolveProductionOrigin({});
    expect(origin).toBeUndefined();
    const body = buildRobotsTxt(origin);
    expect(body).not.toContain('Sitemap:');
    expect(body).not.toContain('example.pages.dev');
    expect(body).not.toContain('_private_backup');
    expect(body).toContain('Disallow: /tools/cv-studio/');
  });
});
