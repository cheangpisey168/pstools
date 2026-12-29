/**
 * Shared Analytics Helper (Google Analytics 4 + Optional Microsoft Clarity)
 *
 * SETUP (100% Free):
 * 1. Create a free GA4 property at https://analytics.google.com/
 * 2. Paste your Measurement ID below (e.g. 'G-XXXXXXXXXX')
 * 3. Optional: Paste your free Microsoft Clarity Project ID from https://clarity.microsoft.com/
 *
 * Privacy-first: Only anonymous navigation & button action events are sent —
 * never personal CV content, emails, phone numbers, or uploaded files.
 */
(function () {
  const CONFIG = Object.assign(
    {
      ga4MeasurementId: '', // <-- Paste your free GA4 ID here, e.g. 'G-XXXXXXXXXX'
      clarityProjectId: '', // <-- Optional: Paste your Microsoft Clarity ID here
      debug: false          // Set true while testing locally to inspect events in DevTools Console
    },
    window.TOOLHUB_ANALYTICS_CONFIG || {}
  );

  let gaLoaded = false;

  function initGA4(measurementId) {
    if (!measurementId || gaLoaded) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      anonymize_ip: true,
      send_page_view: true
    });

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.appendChild(script);
  }

  function initClarity(projectId) {
    if (!projectId) return;
    (function (c, l, a, r, i, t, y) {
      c[a] =
        c[a] ||
        function () {
          (c[a].q = c[a].q || []).push(arguments);
        };
      t = l.createElement(r);
      t.async = 1;
      t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', projectId);
  }

  function getToolId() {
    return (document.documentElement && document.documentElement.dataset.toolId) || 'hub';
  }

  function track(eventName, params) {
    if (!eventName) return;
    const payload = Object.assign(
      {
        tool_id: getToolId(),
        page_path: window.location.pathname
      },
      params || {}
    );

    if (CONFIG.debug) {
      console.info('[ToolHubAnalytics]', eventName, payload);
    }

    if (typeof window.gtag === 'function' && CONFIG.ga4MeasurementId) {
      try {
        window.gtag('event', eventName, payload);
      } catch (_) {}
    }
  }

  initGA4(CONFIG.ga4MeasurementId);
  initClarity(CONFIG.clarityProjectId);

  window.ToolHubAnalytics = {
    config: CONFIG,
    track: track
  };
})();
