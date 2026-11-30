(() => {
  const content = document.querySelector('.post-content');
  const roots = document.querySelectorAll('[data-reading-toc]');
  if (!content || !roots.length) return;

  const headings = [...content.querySelectorAll('h2, h3')].filter((heading) => {
    const title = heading.textContent.trim();
    return title && !heading.hasAttribute('data-toc-skip') && !/^lab\s*:/i.test(title);
  });
  if (!headings.length) return;

  const usedIds = new Set([...document.querySelectorAll('[id]')].map((node) => node.id));
  const groupLongLists = headings.length > 16;
  const sections = [];
  let section;

  headings.forEach((heading) => {
    const title = heading.textContent.trim();
    if (!heading.id) {
      const slug = title.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/đ/g, 'd')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'section';
      let id = slug;
      let suffix = 2;
      while (usedIds.has(id)) id = `${slug}-${suffix++}`;
      heading.id = id;
      usedIds.add(id);
    }

    const entry = { heading, title, links: [] };
    if (heading.tagName === 'H2' || !section) {
      section = { entry, children: [] };
      sections.push(section);
    } else {
      section.children.push(entry);
    }
  });

  const dialog = document.getElementById('reading-toc-dialog');
  const trigger = document.querySelector('.reading-toc-trigger');
  const desktop = matchMedia('(min-width: 1200px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const entries = sections.flatMap(({ entry, children }) => [entry, ...children]);

  function appendLink(entry, list) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + encodeURIComponent(entry.heading.id);
    link.textContent = entry.title;
    link.addEventListener('click', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      if (dialog.open) dialog.close('jump');
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      entry.heading.tabIndex = -1;
      entry.heading.focus({ preventScroll: true });
      const nearby = Math.abs(entry.heading.getBoundingClientRect().top) < window.innerHeight;
      const behavior = nearby && !reducedMotion.matches ? 'smooth' : 'instant';
      entry.heading.scrollIntoView({ block: 'start', behavior });
    });
    entry.links.push(link);
    item.append(link);
    list.append(item);
    return item;
  }

  roots.forEach((root, rootIndex) => {
    const list = document.createElement('ol');
    root.append(list);
    sections.forEach(({ entry, children }, sectionIndex) => {
      const item = appendLink(entry, list);
      if (!children.length) return;
      const sublist = document.createElement('ol');
      const groupId = `reading-group-${rootIndex}-${sectionIndex}`;
      const link = item.firstElementChild;
      if (groupLongLists) {
        const row = document.createElement('div');
        row.className = 'reading-toc-row';
        const button = document.createElement('button');
        button.type = 'button';
        link.id = groupId + '-title';
        sublist.id = groupId;
        button.setAttribute('aria-labelledby', link.id);
        button.setAttribute('aria-controls', sublist.id);
        button.setAttribute('aria-expanded', 'false');
        button.addEventListener('click', () => {
          sublist.hidden = !sublist.hidden;
          button.setAttribute('aria-expanded', String(!sublist.hidden));
        });
        sublist.hidden = true;
        row.append(link, button);
        item.append(row);
      }
      item.append(sublist);
      children.forEach((child) => appendLink(child, sublist));
    });
  });

  let positions = [];
  let active;
  let frame = 0;

  function updateActive() {
    frame = 0;
    const index = positions.findLastIndex((offset) => offset <= window.scrollY + 1);
    const next = entries[Math.max(index, 0)];
    if (next === active) return;
    active?.links.forEach((link) => {
      link.removeAttribute('aria-current');
      link.closest('ol[id^="reading-group-"]')?.parentElement.removeAttribute('data-current-group');
    });
    next.links.forEach((link) => {
      link.setAttribute('aria-current', 'location');
      const parentGroup = link.closest('ol[id^="reading-group-"]');
      if (parentGroup) parentGroup.parentElement.setAttribute('data-current-group', '');
    });
    active = next;
  }

  function measure() {
    positions = entries.map(({ heading }) => {
      const margin = parseFloat(getComputedStyle(heading).scrollMarginTop) || 0;
      return heading.getBoundingClientRect().top + window.scrollY - margin;
    });
    if (!frame) frame = requestAnimationFrame(updateActive);
  }

  trigger.addEventListener('click', () => {
    dialog.returnValue = '';
    dialog.showModal();
    const link = dialog.querySelector('[aria-current="location"]');
    const hiddenGroup = link?.closest('ol[hidden]');
    if (hiddenGroup) hiddenGroup.parentElement.querySelector('button').click();
    if (link) link.scrollIntoView({ block: 'nearest' });
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'jump' && !desktop.matches) trigger.focus({ preventScroll: true });
  });
  desktop.addEventListener('change', () => {
    if (desktop.matches && dialog.open) dialog.close();
  });

  document.querySelectorAll('[data-reading-toolbar], [data-reading-panel]').forEach((node) => {
    node.hidden = false;
  });

  window.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(updateActive);
  }, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  new ResizeObserver(measure).observe(content);
  measure();
})();
