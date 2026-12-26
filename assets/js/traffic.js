(() => {
  const { site, origin } = document.currentScript.dataset;
  if (location.origin !== origin || self !== top || !/^[a-z0-9-]+$/.test(site)) return;
  const base = `https://${site}.goatcounter.com`;
  const path = location.pathname;
  const content = document.querySelector('.post-article .post-content');
  const article = /^\/posts\/([^/]+)\/?$/.exec(path);
  const cache = {
    get(key) {
      try { return JSON.parse(localStorage.getItem('traffic:' + site + ':' + key)); } catch { return null; }
    },
    set(key, value) {
      try { localStorage.setItem('traffic:' + site + ':' + key, JSON.stringify(value)); } catch { /* optional */ }
    },
  };

  // GoatCounter's tracking pixel. Send no query strings, fragments, article body or private settings.
  function count(name, event = false) {
    const query = new URLSearchParams({
      p: name, t: event ? name : document.title, s: String(screen.width), rnd: Math.random().toString(36).slice(2, 9),
    });
    if (event) query.set('e', 'true');
    if (navigator.webdriver) query.set('b', '153');
    if (document.referrer) {
      try {
        const from = new URL(document.referrer);
        if (from.origin !== origin && /^https?:$/.test(from.protocol)) query.set('r', from.origin);
      } catch { /* no referrer */ }
    }
    const pixel = new Image();
    pixel.referrerPolicy = 'origin';
    pixel.fetchPriority = 'low';
    pixel.src = base + '/count?' + query;
  }

  function trackReading() {
    const key = 'read-' + article[1];
    if (Date.now() - (cache.get(key) || 0) < 1800000) return;
    let elapsed = 0, started = performance.now(), timer;
    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    const check = () => {
      if (events.signal.aborted || document.hidden) return;
      const left = 30000 - elapsed - (performance.now() - started);
      if (left > 0) {
        timer = setTimeout(check, Math.ceil(left));
        return;
      }
      // No layout reads while scrolling before the time threshold.
      const rect = content.getBoundingClientRect();
      if (rect.height && innerHeight - rect.top >= rect.height * .7) {
        events.abort();
        clearTimeout(timer);
        if (Date.now() - (cache.get(key) || 0) >= 1800000) {
          count(key, true);
          cache.set(key, Date.now());
        }
      }
    };
    let frame;
    const schedule = () => {
      if (!frame && elapsed + performance.now() - started >= 30000) {
        frame = requestAnimationFrame(() => { frame = 0; check(); });
      }
    };
    document.addEventListener('visibilitychange', () => {
      clearTimeout(timer);
      if (document.hidden) elapsed += performance.now() - started;
      else { started = performance.now(); check(); }
    }, options);
    window.addEventListener('scroll', schedule, options);
    window.addEventListener('resize', schedule, options);
    check();
  }

  function track() {
    if (document.hidden) return;
    document.removeEventListener('visibilitychange', track);
    try { if (localStorage.getItem('skipgc') === 't') return; } catch { /* storage disabled */ }
    const now = Date.now();
    if (now - (cache.get('view:' + path) || 0) > 30000) {
      count(path);
      cache.set('view:' + path, now);
    }
    // Estimate sessions across pages without storing a visitor identifier.
    if (now - (cache.get('visit') || 0) > 1800000) count('blog-visitor', true);
    cache.set('visit', now);
    if (content && article) trackReading();
  }
  document.addEventListener('visibilitychange', track);
  track();

  const counters = document.querySelectorAll('[data-views]');
  const jobs = new Map();
  let inFlight = 0;
  const pending = [];
  function drain() {
    while (inFlight < 2 && pending.length) {
      const { key, resolve } = pending.shift();
      inFlight++;
      fetch(base + '/counter/' + encodeURIComponent(key) + '.json', {
        credentials: 'omit', referrerPolicy: 'no-referrer', priority: 'low', signal: AbortSignal.timeout?.(4500),
      }).then(async response => {
        // GoatCounter returns 404 with a JSON zero for a path with no hits yet.
        if (!response.ok && response.status !== 404) return null;
        const count = (await response.json()).count;
        if (!response.ok && String(count) !== '0') return null;
        const digits = String(count ?? '').replace(/[^0-9]/g, '');
        if (!digits) return null;
        const value = Number(digits);
        cache.set('counter:' + key, { value, expires: Date.now() + 3600000 });
        return value;
      }).catch(() => null).then(resolve).finally(() => { inFlight--; drain(); });
    }
  }
  async function display(node) {
    const key = node.dataset.views;
    const cached = cache.get('counter:' + key);
    if (!jobs.has(key) && !(cached?.expires > Date.now())) {
      jobs.set(key, new Promise(resolve => pending.push({ key, resolve })));
      drain();
    }
    const value = await jobs.get(key) ?? cached?.value;
    if (!Number.isFinite(value)) return;
    node.querySelector('span').textContent = value.toLocaleString(document.documentElement.lang);
    node.style.visibility = 'visible';
  }
  if (!counters.length) return;
  if (!window.IntersectionObserver) return counters.forEach(display);
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      display(target);
    }
  }, { rootMargin: '120px' });
  counters.forEach(node => observer.observe(node));
})();
