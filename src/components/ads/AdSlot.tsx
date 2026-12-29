import * as React from 'react';
import {
  ADS_ENABLED,
  ADSENSE_CLIENT_ID,
  evaluateAdEligibility,
  type PageType
} from '@/config/advertising';
import type { Locale } from '@/config/site';

interface AdSlotProps {
  language: Locale;
  pageType: PageType;
  hasOriginalContent?: boolean;
  slotId?: string;
}

/**
 * Policy-aware Google AdSense container.
 * - Strictly renders null when ADS_ENABLED is false, on Khmer pages, on editors/exports/404,
 *   on dev/preview hosts, or without verified consent.
 * - Never hides an already-loaded ad via CSS and never renders empty boxes.
 */
export function AdSlot({ language, pageType, hasOriginalContent = true, slotId }: AdSlotProps) {
  const [eligible, setEligible] = React.useState(false);

  React.useEffect(() => {
    if (!ADS_ENABLED) {
      setEligible(false);
      return;
    }
    const consent = Boolean(
      (window as unknown as { __PROTOOLS_AD_CONSENT__?: boolean }).__PROTOOLS_AD_CONSENT__
    );
    const result = evaluateAdEligibility({
      adsEnabled: ADS_ENABLED,
      clientId: ADSENSE_CLIENT_ID,
      hostname: window.location.hostname,
      protocol: window.location.protocol,
      language,
      pageType,
      hasOriginalContent,
      hasUserConsent: consent
    });
    setEligible(result.eligible);
  }, [language, pageType, hasOriginalContent]);

  if (!eligible || !slotId) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className="my-8 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 text-center"
      data-ad-slot={slotId}
    >
      <span className="mb-2 block text-xs text-[var(--muted)]">Advertisement</span>
      <ins
        className="adsbygoogle block"
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
