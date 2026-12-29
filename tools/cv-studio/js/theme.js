// Apply the workspace preference before the styles load, independently of CV data.
(function () {
  const key = 'executive_cv_studio_theme';
  const root = document.documentElement;
  try {
    if (localStorage.getItem(key) === 'light') root.dataset.theme = 'light';
  } catch {
    // Keep the default when browser storage is disabled.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('btn-theme');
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
      } catch {
        // The switch still works for this session.
      }
      if (window.ToolHubAnalytics) {
        window.ToolHubAnalytics.track('toggle_theme', { theme: root.dataset.theme });
      }
    });
  });
})();
