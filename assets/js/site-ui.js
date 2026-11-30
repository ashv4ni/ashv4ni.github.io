(() => {
  const sidebar = document.getElementById('sidebar');
  const opener = document.getElementById('sidebar-trigger');
  const closer = sidebar.querySelector('.sidebar-close');
  const mask = document.getElementById('mask');
  const shell = document.getElementById('main-wrapper');
  const topbar = document.getElementById('topbar-wrapper');
  const skip = document.querySelector('.skip-link');
  const mobile = matchMedia('(max-width: 849px)');
  let menuOpen = false;

  function syncMenu() {
    const open = mobile.matches && document.body.hasAttribute('sidebar-display');
    sidebar.inert = mobile.matches && !open;
    shell.inert = open;
    topbar.inert = open;
    skip.inert = open;
    opener.setAttribute('aria-expanded', String(open));

    if (open !== menuOpen) {
      if (open) closer.focus();
      else if (mobile.matches) opener.focus();
      menuOpen = open;
    }
  }

  new MutationObserver(syncMenu).observe(document.body, {
    attributes: true,
    attributeFilter: ['sidebar-display']
  });

  mobile.addEventListener('change', () => {
    if (!mobile.matches && menuOpen) mask.click();
    syncMenu();
  });

  closer.addEventListener('click', () => mask.click());
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuOpen) {
      event.preventDefault();
      mask.click();
    }
  });
  syncMenu();

  const searchTrigger = document.getElementById('search-trigger');
  const searchCancel = document.getElementById('search-cancel');
  const search = document.getElementById('search');
  const searchInput = document.getElementById('search-input');

  document.addEventListener('keydown', (event) => {
    const slash = event.key === '/' && !event.ctrlKey && !event.metaKey;
    const commandK = event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey);
    if ((!slash && !commandK) || event.altKey || event.defaultPrevented || menuOpen) return;
    if (document.querySelector('dialog[open], .glightbox-open') || document.activeElement.matches('input, textarea, select, [contenteditable]')) return;

    event.preventDefault();
    if (mobile.matches) searchTrigger.click();
    else searchInput.focus();
  });

  new MutationObserver(() => {
    const expanded = mobile.matches && search.getClientRects().length > 0;
    if (!expanded && searchTrigger.getAttribute('aria-expanded') === 'true' && mobile.matches) {
      searchTrigger.focus();
    }
    searchTrigger.setAttribute('aria-expanded', String(expanded));
  }).observe(searchCancel, { attributes: true, attributeFilter: ['class'] });
})();
