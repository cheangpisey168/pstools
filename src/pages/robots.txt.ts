import type { APIRoute } from 'astro';

export const prerender = true;

/**
 * Resolves a verified production origin for the absolute Sitemap URL in robots.txt.
 * Uses PUBLIC_SITE_URL first, then normalizes Cloudflare's CF_PAGES_URL to the stable
 * production `<project>.pages.dev` host (stripping preview hash subdomains).
 * Returns undefined if neither is configured so an unconfirmed domain is never hardcoded.
 */
export function resolveProductionOrigin(env: Record<string, string | undefined> = process.env): string | undefined {
  const explicit = env.PUBLIC_SITE_URL?.trim();
  if (explicit) {
    try {
      const parsed = new URL(explicit);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Ignore malformed PUBLIC_SITE_URL
    }
  }

  const cfPagesUrl = env.CF_PAGES_URL?.trim();
  if (cfPagesUrl) {
    try {
      const parsed = new URL(cfPagesUrl);
      if (parsed.hostname.endsWith('.pages.dev')) {
        const productionHost = parsed.hostname.split('.').slice(-3).join('.');
        return `https://${productionHost}`;
      }
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Ignore malformed CF_PAGES_URL
    }
  }

  return undefined;
}

export function buildRobotsTxt(origin?: string): string {
  const lines = ['User-agent: *', 'Allow: /', 'Disallow: /tools/cv-studio/'];
  if (origin) {
    lines.push('', `Sitemap: ${origin.replace(/\/+$/, '')}/sitemap-index.xml`);
  }
  return `${lines.join('\n')}\n`;
}

export const GET: APIRoute = () => {
  const origin = resolveProductionOrigin(process.env);
  return new Response(buildRobotsTxt(origin), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8'
    }
  });
};
