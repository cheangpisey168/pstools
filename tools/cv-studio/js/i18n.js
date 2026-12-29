/**
 * Executive CV Studio — In-Place Bilingual UI Switcher (English | ខ្មែរ)
 * Translates only the studio interface chrome (never user-entered CV content),
 * preserving all unsaved edits, selected templates, and theme preferences.
 */
(function () {
  const LANG_KEY = 'protools_lang';
  const FALLBACK = {
    en: {
      backToTools: 'Tools',
      appTitle: 'Executive CV Studio',
      savedLocally: 'Saved locally',
      btnSave: 'Save',
      btnPrint: 'Print A4',
      btnExportPdf: 'Export PDF',
      btnExportDocx: 'Export Word (.docx)',
      mobileEdit: 'Edit CV',
      mobilePreview: 'Live A4 Preview',
      tabProfile: 'Profile',
      tabSections: 'Sections',
      tabDesign: 'Design',
      atsReady: 'ATS-Ready Text',
      fit: 'Fit',
      toggleSidebar: 'Toggle Editor Panel',
      zoomOut: 'Zoom Out',
      zoomIn: 'Zoom In',
      zoomFit: 'Fit A4 page to window',
      confirmReset: 'Reset all fields and design settings back to the default sample CV?'
    },
    km: {
      backToTools: 'ឧបករណ៍',
      appTitle: 'Executive CV Studio',
      savedLocally: 'រក្សាទុកក្នុងឧបករណ៍',
      btnSave: 'រក្សាទុក',
      btnPrint: 'បោះពុម្ព A4',
      btnExportPdf: 'ទាញយក PDF',
      btnExportDocx: 'ទាញយក Word (.docx)',
      mobileEdit: 'កែសម្រួល CV',
      mobilePreview: 'មើលទម្រង់ A4',
      tabProfile: 'ព័ត៌មានផ្ទាល់ខ្លួន',
      tabSections: 'ផ្នែកនានា',
      tabDesign: 'រចនា',
      atsReady: 'អក្សរស្គាល់ដោយ ATS',
      fit: 'សមល្មម',
      toggleSidebar: 'បើក ឬបិទផ្ទាំងកែសម្រួល',
      zoomOut: 'បង្រួម',
      zoomIn: 'ពង្រីក',
      zoomFit: 'កំណត់ទំហំសមនឹងអេក្រង់',
      confirmReset: 'តើអ្នកចង់កំណត់ព័ត៌មាន និងការរចនាទាំងអស់ត្រឡប់ទៅគំរូដើមវិញមែនទេ?'
    }
  };

  const cache = { en: Object.assign({}, FALLBACK.en), km: Object.assign({}, FALLBACK.km) };

  function detectInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const qLang = params.get('lang');
      if (qLang === 'en' || qLang === 'km') return qLang;
    } catch (_) {}
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'km') return saved;
    } catch (_) {}
    return 'en';
  }

  let currentLang = detectInitialLang();

  async function loadLocaleFile(lang) {
    try {
      const res = await fetch(`../../locales/${lang}.json`, { cache: 'force-cache' });
      if (!res.ok) return;
      const json = await res.json();
      if (json && json.cvStudio) {
        cache[lang] = Object.assign({}, FALLBACK[lang], json.cvStudio);
      }
    } catch (_) {
      // Keep fallback dictionary cleanly offline
    }
  }

  function t(key, fallback) {
    return (cache[currentLang] && cache[currentLang][key]) || fallback || key;
  }

  function applyLanguage(lang, persist) {
    currentLang = lang === 'km' ? 'km' : 'en';
    document.documentElement.setAttribute('lang', currentLang);
    if (persist) {
      try {
        localStorage.setItem(LANG_KEY, currentLang);
      } catch (_) {}
      // Update URL query param cleanly without reloading or losing unsaved state
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('lang', currentLang);
        window.history.replaceState({}, '', url.toString());
      } catch (_) {}
    }

    document.querySelectorAll('[data-cv-i18n]').forEach((el) => {
      const key = el.getAttribute('data-cv-i18n');
      const val = t(key);
      if (val && val !== key) el.textContent = val;
    });

    document.querySelectorAll('[data-cv-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-cv-i18n-title');
      const val = t(key);
      if (val && val !== key) {
        el.setAttribute('title', val);
        el.setAttribute('aria-label', val);
      }
    });

    const backLink = document.getElementById('cv-back-tools');
    if (backLink) {
      backLink.setAttribute('href', `../../${currentLang}/tools/index.html`);
    }

    document.querySelectorAll('[data-cv-lang-btn]').forEach((btn) => {
      const active = btn.getAttribute('data-cv-lang-btn') === currentLang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  window.CVStudioI18n = {
    getLang: () => currentLang,
    t,
    setLang: async (lang) => {
      const target = lang === 'km' ? 'km' : 'en';
      await loadLocaleFile(target);
      applyLanguage(target, true);
      if (window.ToolHubAnalytics) {
        window.ToolHubAnalytics.track('switch_language', { to_lang: target, surface: 'cv-studio' });
      }
    }
  };

  document.documentElement.setAttribute('lang', currentLang);

  document.addEventListener('DOMContentLoaded', async () => {
    applyLanguage(currentLang, false);
    await loadLocaleFile(currentLang);
    applyLanguage(currentLang, false);

    document.querySelectorAll('[data-cv-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.CVStudioI18n.setLang(btn.getAttribute('data-cv-lang-btn'));
      });
    });
  });
})();
