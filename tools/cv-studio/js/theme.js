// Synchronizes CV Studio's topbar theme button with ProToolsTheme (Light / Dark / System).
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('btn-theme');
    if (!button) return;
    const root = document.documentElement;

    function updateLabel() {
      const isDark = root.dataset.theme === 'dark';
      button.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', button.title);
    }

    updateLabel();
    button.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      if (window.ProToolsTheme) {
        window.ProToolsTheme.setMode(next);
      } else {
        root.dataset.theme = next;
      }
      updateLabel();
    });
  });
})();
