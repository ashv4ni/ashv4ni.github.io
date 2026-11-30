(() => {
  const root = document.documentElement;
  const button = document.getElementById('mode-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let transition;

  function syncButton() {
    button.setAttribute('aria-pressed', String(root.dataset.bsTheme === 'dark'));
  }

  button.addEventListener('click', () => {
    if (transition) return;
    const next = root.dataset.bsTheme === 'dark' ? Theme.Mode.LIGHT : Theme.Mode.DARK;
    const apply = () => {
      Theme.update(next);
      syncButton();
    };

    if (reducedMotion.matches || !document.startViewTransition) {
      apply();
      return;
    }

    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty('--theme-reveal-x', `${x}px`);
    root.style.setProperty('--theme-reveal-y', `${y}px`);
    root.style.setProperty('--theme-reveal-radius', `${radius}px`);
    root.dataset.themeReveal = '';
    transition = document.startViewTransition(apply);
    const reset = () => {
      delete root.dataset.themeReveal;
      transition = null;
    };
    transition.finished.then(reset, reset);
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== 'theme') return;
    const next = event.newValue === Theme.Mode.LIGHT ? Theme.Mode.LIGHT : Theme.Mode.DARK;
    if (root.dataset.bsTheme === next) return;
    Theme.update(next);
    syncButton();
    window.postMessage({ id: Theme.eventId }, '*');
  });

  syncButton();
})();
