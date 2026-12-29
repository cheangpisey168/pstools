/**
 * ProTools Studio — Persistent Theme Controller (Light / Dark / System)
 * Runs synchronously in <head> before paint to prevent theme flashing (FOUC).
 * Default initial theme when no user preference exists: Light Mode.
 * Keeps CV Studio's legacy key (`executive_cv_studio_theme`) synchronized.
 */
(function () {
  const MODE_KEY = 'protools_theme_mode';
  const LEGACY_KEY = 'executive_cv_studio_theme';
  const root = document.documentElement;
  const media = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function readStoredMode() {
    try {
      const saved = localStorage.getItem(MODE_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy === 'light' || legacy === 'dark') return legacy;
    } catch (_) {}
    return 'light'; // Initial default: Light Mode
  }

  function resolveTheme(mode) {
    if (mode === 'system') {
      return media && media.matches ? 'dark' : 'light';
    }
    return mode === 'dark' ? 'dark' : 'light';
  }

  function applyMode(mode, persist) {
    const resolved = resolveTheme(mode);
    root.dataset.themeMode = mode;
    root.dataset.theme = resolved;
    if (persist) {
      try {
        localStorage.setItem(MODE_KEY, mode);
        localStorage.setItem(LEGACY_KEY, resolved);
      } catch (_) {}
    }
    syncUI(mode, resolved);
  }

  function syncUI(mode, resolved) {
    document.querySelectorAll('[data-theme-option]').forEach((btn) => {
      const isSelected = btn.getAttribute('data-theme-option') === mode;
      btn.setAttribute('aria-checked', String(isSelected));
    });
    document.querySelectorAll('[data-theme-trigger]').forEach((btn) => {
      btn.dataset.activeMode = mode;
      btn.dataset.resolvedTheme = resolved;
    });
  }

  // Apply immediately before first paint
  let currentMode = readStoredMode();
  applyMode(currentMode, false);

  if (media && typeof media.addEventListener === 'function') {
    media.addEventListener('change', () => {
      if (currentMode === 'system') {
        applyMode('system', false);
      }
    });
  }

  window.ProToolsTheme = {
    getMode: () => currentMode,
    getResolved: () => root.dataset.theme || 'light',
    setMode: (mode) => {
      if (mode !== 'light' && mode !== 'dark' && mode !== 'system') return;
      currentMode = mode;
      applyMode(mode, true);
      if (window.ToolHubAnalytics && typeof window.ToolHubAnalytics.track === 'function') {
        window.ToolHubAnalytics.track('change_theme', { theme_mode: mode, theme_resolved: root.dataset.theme });
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    syncUI(currentMode, root.dataset.theme);

    // Dropdown trigger & menu handling (header + mobile)
    document.querySelectorAll('[data-theme-wrap]').forEach((wrap) => {
      const trigger = wrap.querySelector('[data-theme-trigger]');
      const menu = wrap.querySelector('[data-theme-menu]');
      if (!trigger || !menu) return;

      function closeMenu() {
        menu.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
      }

      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !menu.classList.contains('is-open');
        document.querySelectorAll('[data-theme-menu].is-open').forEach((m) => m.classList.remove('is-open'));
        if (willOpen) {
          menu.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        } else {
          closeMenu();
        }
      });

      menu.addEventListener('click', (e) => {
        const opt = e.target.closest('[data-theme-option]');
        if (!opt) return;
        window.ProToolsTheme.setMode(opt.getAttribute('data-theme-option'));
        closeMenu();
        trigger.focus();
      });

      document.addEventListener('click', (e) => {
        if (!wrap.contains(e.target)) closeMenu();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.classList.contains('is-open')) {
          closeMenu();
          trigger.focus();
        }
      });
    });

    // Support direct toggle buttons (e.g. inside CV Studio topbar)
    document.querySelectorAll('[data-theme-cycle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
        window.ProToolsTheme.setMode(next);
      });
    });
  });
})();
