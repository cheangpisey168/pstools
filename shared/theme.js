// Shared Dark/Light theme controller synchronized across the Hub and all tools.
(function () {
  const key = 'executive_cv_studio_theme';
  const root = document.documentElement;
  try {
    if (localStorage.getItem(key) === 'light') root.dataset.theme = 'light';
  } catch (_) {
    // Keep default theme when storage is unavailable.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('btn-theme');
    if (!button) return;

    function updateLabel() {
      button.title = root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', button.title);
    }

    updateLabel();
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      updateLabel();
      try {
        localStorage.setItem(key, root.dataset.theme);
      } catch (_) {}
      if (window.ToolHubAnalytics) {
        window.ToolHubAnalytics.track('toggle_theme', { theme: root.dataset.theme });
      }
    });
  });
})();
