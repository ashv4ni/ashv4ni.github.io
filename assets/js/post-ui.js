(() => {
  const article = document.querySelector('.post-article');
  const progress = document.querySelector('#reading-progress span');
  if (!article || !progress) return;

  // Chirpy's clipboard handler expects a .rouge-code descendant inside the code block.
  article.querySelectorAll('.code-header > button').forEach((button) => {
    const code = button.parentElement.nextElementSibling?.querySelector('code');
    if (!code || code.querySelector('.rouge-code')) return;

    const copyTarget = document.createElement('span');
    copyTarget.className = 'rouge-code';
    copyTarget.append(...code.childNodes);
    code.append(copyTarget);
  });

  document.querySelectorAll('.post-content img').forEach((image) => {
    if (!image.hasAttribute('decoding')) image.decoding = 'async';
    if (!image.hasAttribute('loading')) image.loading = 'lazy';
  });

  // Turn "> Spoiler: ..." + the following code block into a click-to-open details block.
  document.querySelectorAll('.post-content blockquote').forEach((quote) => {
    if (!/^spoiler\s*:/i.test(quote.innerText.trim())) return;
    const summaryText = quote.innerText.trim();
    const next = quote.nextElementSibling;
    const details = document.createElement('details');
    details.className = 'spoiler';
    const summary = document.createElement('summary');
    summary.textContent = summaryText;
    details.appendChild(summary);
    quote.replaceWith(details);
    if (
      next &&
      (next.matches('.highlight, .highlighter-rouge') ||
        next.querySelector(':scope > .highlight'))
    ) {
      details.appendChild(next);
    }
  });

  let top = 0;
  let height = 0;
  let ticking = false;

  const measure = () => {
    const rect = article.getBoundingClientRect();
    top = rect.top + window.scrollY;
    height = Math.max(article.offsetHeight - window.innerHeight, 1);
    update();
  };

  const update = () => {
    const current = window.scrollY - top;
    const ratio = Math.min(Math.max(current / height, 0), 1);
    progress.style.transform = `scaleX(${ratio})`;
    progress.parentElement.classList.toggle('is-visible', current > 0 && current < height);
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    measure();
  }, { passive: true });
  window.addEventListener('load', measure);

  if ('ResizeObserver' in window) {
    new ResizeObserver(measure).observe(article);
  }

  measure();
})();
