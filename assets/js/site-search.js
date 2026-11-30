(() => {
  const input = document.getElementById('search-input');
  const cancel = document.getElementById('search-cancel');
  const results = document.getElementById('search-results');
  const entryTemplate = document.getElementById('search-entry-template');
  let entries;
  let pending;

  function normalize(value) {
    return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
      .replaceAll('đ', 'd').replace(/\s+/g, ' ').trim();
  }

  function rank(entry, query, terms) {
    if (entry.searchTitle === query) return 4;
    if (entry.searchTitle.startsWith(query)) return 3;
    if (terms.every((term) => entry.searchTitle.includes(term))) return 2;
    return terms.every((term) => entry.searchText.includes(term)) ? 1 : 0;
  }

  function showStatus(state) {
    const template = document.getElementById(`search-${state}-template`);
    results.replaceChildren(template.content.cloneNode(true));
  }

  function renderEntry(entry) {
    const fragment = entryTemplate.content.cloneNode(true);
    const link = fragment.querySelector('a');
    const description = fragment.querySelector('p');
    fragment.querySelector('.journal-meta').textContent = entry.categories;
    link.href = entry.url;
    link.textContent = entry.title;
    description.textContent = entry.description;
    description.lang = entry.lang;
    return fragment;
  }

  function loadIndex() {
    return fetch(entryTemplate.dataset.indexUrl)
      .then((response) => {
        if (!response.ok) throw new Error('Search index unavailable');
        return response.json();
      })
      .then((records) => {
        entries = records.map((record) => ({
          ...record,
          searchTitle: normalize(record.title),
          searchText: normalize([record.title, record.categories, record.tags, record.description, record.content].join(' '))
        }));
        render();
      })
      .catch(() => {
        if (input.value.trim()) showStatus('unavailable');
      })
      .finally(() => { pending = null; });
  }

  function render() {
    const query = normalize(input.value);
    if (!query) {
      results.replaceChildren();
      return;
    }

    if (!entries) {
      showStatus('loading');
      pending ??= loadIndex();
      return;
    }

    const terms = query.split(' ');
    const matches = entries.map((entry) => ({ entry, score: rank(entry, query, terms) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    if (!matches.length) {
      showStatus('no_results');
      return;
    }
    results.replaceChildren(...matches.map(({ entry }) => renderEntry(entry)));
  }

  input.addEventListener('input', render);
  cancel.addEventListener('click', () => {
    input.value = '';
    results.replaceChildren();
  });
  results.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a');
    if (link?.hash && link.pathname === location.pathname) cancel.click();
  });
})();
