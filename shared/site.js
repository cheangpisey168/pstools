/**
 * ProTools Studio — Interactive Shell Behavior (Mobile Drawer, FAQ Accordion,
 * Dynamic Copyright Year, Language Persistence, Tools Directory Search/Filter)
 */
(function () {
  const LANG_KEY = 'protools_lang';

  function persistLang(lang) {
    if (lang !== 'en' && lang !== 'km') return;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (_) {}
  }

  function initLanguagePersistence() {
    const pageLang = (document.documentElement.getAttribute('lang') || 'en').slice(0, 2);
    persistLang(pageLang);

    document.querySelectorAll('[data-lang-link]').forEach((link) => {
      link.addEventListener('click', () => {
        const targetLang = link.getAttribute('data-lang-link');
        persistLang(targetLang);
        if (window.ToolHubAnalytics) {
          window.ToolHubAnalytics.track('switch_language', { to_lang: targetLang, from_lang: pageLang });
        }
      });
    });
  }

  function initMobileDrawer() {
    const toggle = document.getElementById('pt-mobile-toggle');
    const drawer = document.getElementById('pt-mobile-drawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      const iconMenu = toggle.querySelector('[data-icon-menu]');
      const iconClose = toggle.querySelector('[data-icon-close]');
      if (iconMenu) iconMenu.style.display = open ? 'none' : '';
      if (iconClose) iconClose.style.display = open ? '' : 'none';
    }

    toggle.addEventListener('click', () => {
      setOpen(!drawer.classList.contains('is-open'));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && drawer.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  function initFaqAccordions() {
    document.querySelectorAll('[data-faq-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const panelId = btn.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        btn.setAttribute('aria-expanded', String(!expanded));
        if (panel) panel.hidden = expanded;
      });
    });
  }

  function initToolsDirectoryFilter() {
    const root = document.querySelector('[data-tools-directory]');
    if (!root) return;

    const searchInput = root.querySelector('[data-dir-search]');
    const clearBtn = root.querySelector('[data-dir-clear]');
    const resultCount = root.querySelector('[data-dir-count]');
    const emptyState = root.querySelector('[data-dir-empty]');
    const resetBtn = root.querySelector('[data-dir-reset]');
    const pills = Array.from(root.querySelectorAll('[data-dir-cat]'));
    const cards = Array.from(root.querySelectorAll('[data-tool-card]'));

    let activeCat = 'all';

    function applyFilter() {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      if (clearBtn) clearBtn.classList.toggle('is-visible', q.length > 0);

      let visible = 0;
      cards.forEach((card) => {
        const cat = card.getAttribute('data-tool-cat') || '';
        const text = (card.getAttribute('data-tool-search') || card.textContent || '').toLowerCase();
        const matchesCat = activeCat === 'all' || cat === activeCat;
        const matchesQuery = !q || text.includes(q);
        const show = matchesCat && matchesQuery;
        card.hidden = !show;
        if (show) visible += 1;
      });

      if (resultCount) {
        const tpl = resultCount.getAttribute('data-count-template') || '{n}';
        resultCount.textContent = tpl.replace('{n}', String(visible));
      }
      if (emptyState) emptyState.hidden = visible > 0;
    }

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        activeCat = pill.getAttribute('data-dir-cat') || 'all';
        pills.forEach((p) => {
          const on = p === pill;
          p.classList.toggle('is-active', on);
          p.setAttribute('aria-pressed', String(on));
        });
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        applyFilter();
        searchInput.focus();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeCat = 'all';
        if (searchInput) searchInput.value = '';
        pills.forEach((p) => {
          const on = p.getAttribute('data-dir-cat') === 'all';
          p.classList.toggle('is-active', on);
          p.setAttribute('aria-pressed', String(on));
        });
        applyFilter();
      });
    }

    applyFilter();
  }

  function initCopyrightYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll('[data-copyright-year]').forEach((el) => {
      el.textContent = year;
    });
  }

  function initTrackedLinks() {
    document.querySelectorAll('[data-track-event]').forEach((el) => {
      el.addEventListener('click', () => {
        if (!window.ToolHubAnalytics) return;
        const name = el.getAttribute('data-track-event');
        const target = el.getAttribute('data-track-target') || '';
        window.ToolHubAnalytics.track(name, target ? { target: target } : {});
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initLanguagePersistence();
    initMobileDrawer();
    initFaqAccordions();
    initToolsDirectoryFilter();
    initCopyrightYear();
    initTrackedLinks();
  });
})();
