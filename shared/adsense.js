/**
 * ProTools Studio — Google AdSense Policy-Aware Readiness Module
 *
 * IMPORTANT POLICY GUARDRAILS:
 * 1. ADS_ENABLED is strictly `false` until explicitly activated for production review.
 * 2. Google AdSense does NOT currently support Khmer (`km`) as a primary content language.
 *    This module guarantees Google ad scripts NEVER load on Khmer pages.
 * 3. Ads are strictly disabled on interactive editors (CV Studio), personal forms,
 *    previews, print/export views, empty search states, error/404 pages, Coming Soon pages,
 *    and local/preview deployments.
 * 4. When disabled or ineligible, no empty ad placeholders are shown and no ad script runs.
 */
(function () {
  const ADS_ENABLED = false;
  const ADSENSE_CLIENT_ID = ''; // Add ca-pub-XXXXXXXXXXXXXXXX only after approval and explicit activation

  const SUPPORTED_AD_LANGS = ['en'];
  const FORBIDDEN_PAGE_TYPES = [
    'cv-editor',
    'editor',
    'print',
    'export',
    'error',
    '404',
    'coming-soon',
    'empty-search'
  ];

  function isProductionHost() {
    const host = (window.location && window.location.hostname) || '';
    if (!host) return false;
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return false;
    if (window.location.protocol === 'file:') return false;
    // Exclude Cloudflare preview branch subdomains (e.g. <hash>.<project>.pages.dev)
    if (host.endsWith('.pages.dev') && host.split('.').length > 3) return false;
    return true;
  }

  function hasRequiredConsent() {
    // Future CMP integration hook (e.g. Google Funding Choices / IAB TCF)
    if (typeof window.__PROTOOLS_AD_CONSENT__ === 'boolean') {
      return window.__PROTOOLS_AD_CONSENT__;
    }
    return false;
  }

  function getPageContext() {
    const root = document.documentElement;
    return {
      lang: (root.getAttribute('lang') || 'en').toLowerCase().slice(0, 2),
      pageType: (root.dataset.pageType || 'unknown').toLowerCase(),
      adsOptIn: root.dataset.adsEligible === 'true'
    };
  }

  function checkEligibility() {
    const ctx = getPageContext();
    const reasons = [];

    if (!ADS_ENABLED) reasons.push('feature_flag_disabled');
    if (!ADSENSE_CLIENT_ID) reasons.push('missing_client_id');
    if (!isProductionHost()) reasons.push('non_production_environment');
    if (!SUPPORTED_AD_LANGS.includes(ctx.lang)) reasons.push('unsupported_language_' + ctx.lang);
    if (!ctx.adsOptIn) reasons.push('page_not_marked_eligible');
    if (FORBIDDEN_PAGE_TYPES.includes(ctx.pageType)) reasons.push('forbidden_page_type_' + ctx.pageType);
    if (!hasRequiredConsent()) reasons.push('consent_not_granted');

    return {
      eligible: reasons.length === 0,
      reasons: reasons,
      context: ctx
    };
  }

  function hideAllSlots() {
    document.querySelectorAll('.pt-ad-slot').forEach((slot) => {
      slot.setAttribute('data-ad-active', 'false');
      slot.innerHTML = '';
    });
  }

  function init() {
    const status = checkEligibility();
    if (!status.eligible) {
      hideAllSlots();
      return status;
    }

    // Only loads Google AdSense when ALL 7 eligibility checks pass.
    if (!document.querySelector('script[data-pt-adsense]')) {
      const script = document.createElement('script');
      script.async = true;
      script.setAttribute('data-pt-adsense', 'true');
      script.crossOrigin = 'anonymous';
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(ADSENSE_CLIENT_ID);
      document.head.appendChild(script);
    }
    return status;
  }

  window.ProToolsAds = {
    ADS_ENABLED: ADS_ENABLED,
    checkEligibility: checkEligibility,
    disable: hideAllSlots
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
