/* =====================================================================
   BlogSphere explore.js
   Runs on explore.html AND categories.html (each part starts only if its
   page elements exist).  Uses: Search (search.js), main.js data and helpers.
   ===================================================================== */

/* ---------------------------------------------------------------------
   PART 1: EXPLORE PAGE
   Two views:  "By category" (default: every article, grouped under its category)
               "All articles" (one list, 6 per page, with pagination)
   All filters live in `state` and are mirrored in the address bar, e.g.
   explore.html?category=career&sort=viewed&view=all
   --------------------------------------------------------------------- */
const SORT_NAMES = {latest: 'Latest', popular: 'Most popular', viewed: 'Most viewed', liked: 'Most liked'};
const READ_NAMES = {any: 'Any reading time', short: 'Up to 5 min', medium: '6 to 10 min', long: 'Over 10 min'};
const state = {q: '', category: '', sort: 'latest', read: 'any', view: 'category', page: 1};
const el = id => document.getElementById(id);

function readURL() {
  const p = new URLSearchParams(location.search);
  state.q = (p.get('q') || '').trim();
  state.category = CATEGORIES.some(c => c.slug === p.get('category')) ? p.get('category') : '';
  state.sort = SORT_NAMES[p.get('sort')] ? p.get('sort') : 'latest';
  state.read = READ_NAMES[p.get('read')] ? p.get('read') : 'any';
  state.view = p.get('view') === 'all' ? 'all' : 'category';
  state.page = Math.max(1, parseInt(p.get('page'), 10) || 1);
}
function writeURL() {
  const p = new URLSearchParams();
  if (state.q) p.set('q', state.q);
  if (state.category) p.set('category', state.category);
  if (state.sort !== 'latest') p.set('sort', state.sort);
  if (state.read !== 'any') p.set('read', state.read);
  if (state.view === 'all') p.set('view', 'all');
  if (state.view === 'all' && state.page > 1) p.set('page', state.page);
  try { history.replaceState(null, '', p.toString() ? '?' + p : location.pathname); } catch (e) { /* blocked on file:// pages; filters still work */ }
}
const hasFilters = () => state.q || state.category || state.read !== 'any';
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function buildCategoryChips() {
  const chips = [['', 'All', ARTICLES.length], ...CATEGORIES.map(c => [c.slug, c.name, c.count])];
  el('catChips').innerHTML = chips.map(([slug, name, n]) =>
    `<button type="button" class="bs-chip" data-cat="${slug}" aria-pressed="false">${esc(name)} <span class="chip-count">${n}</span></button>`).join('');
}

function renderActiveFilters() {
  const tags = [];
  if (state.q) tags.push(['q', `Search: "${state.q}"`]);
  if (state.category) tags.push(['category', 'Category: ' + CATEGORIES.find(c => c.slug === state.category).name]);
  if (state.read !== 'any') tags.push(['read', 'Reading time: ' + READ_NAMES[state.read]]);
  el('activeFilters').innerHTML = tags.map(([key, label]) =>
    `<button type="button" class="filter-tag" data-remove="${key}" aria-label="Remove filter ${esc(label)}">${esc(label)} <i class="fa-solid fa-xmark"></i></button>`).join('');
}

/* One category block: info panel on the left, its articles on the right */
function categorySection(c, items) {
  return `
  <section class="cat-section" id="cat-${c.slug}" aria-labelledby="h-${c.slug}">
    <div class="row g-4">
      <div class="col-lg-3">
        <div class="cat-info">
          <span class="cat-info__icon"><i class="fa-solid ${c.icon}"></i></span>
          <div>
            <h2 id="h-${c.slug}">${esc(c.name)}</h2>
            <p>${esc(c.desc)}</p>
            <span class="cat-info__count">${plural(items.length, 'article', 'articles')}</span>
            ${state.category ? '' : `<a class="cat-info__link" href="explore.html?category=${c.slug}">View category <i class="fa-solid fa-arrow-right"></i></a>`}
          </div>
        </div>
      </div>
      <div class="col-lg-9"><div class="row g-4">
        ${items.map(a => `<div class="col-md-6">${articleCard(a, state.q)}</div>`).join('')}
      </div></div>
    </div>
  </section>`;
}

function renderPagination(res) {
  const nav = el('pagination');
  if (state.view !== 'all' || res.pages <= 1) { nav.innerHTML = ''; return; }
  const nums = Array.from({length: res.pages}, (_, i) => i + 1);
  nav.innerHTML = `<ul class="bs-pagination">
    <li><button class="page-btn" data-page="${res.page - 1}" ${res.page === 1 ? 'disabled' : ''} aria-label="Previous page"><i class="fa-solid fa-chevron-left"></i></button></li>
    ${nums.map(n => `<li><button class="page-btn ${n === res.page ? 'active' : ''}" data-page="${n}" ${n === res.page ? 'aria-current="page"' : ''}>${n}</button></li>`).join('')}
    <li><button class="page-btn" data-page="${res.page + 1}" ${res.page === res.pages ? 'disabled' : ''} aria-label="Next page"><i class="fa-solid fa-chevron-right"></i></button></li></ul>`;
}

/* Draws everything on the page from the current state */
function renderExplore() {
  const list = Search.filter(state);
  let body = '', summary = '', pageInfo = {pages: 1, page: 1};
  const suffix = (state.q ? ` for "<b>${esc(state.q)}</b>"` : '');

  if (state.view === 'category') {
    const groups = Search.group(list);
    body = groups.map(g => categorySection(g.category, g.items)).join('');
    summary = list.length ? `Showing <b>${plural(list.length, 'article', 'articles')}</b> in <b>${plural(groups.length, 'category', 'categories')}</b>${suffix}` : '';
  } else {
    const res = Search.run(state);
    state.page = res.page; pageInfo = res;
    body = `<div class="row g-4">${res.items.map(a => `<div class="col-md-6 col-lg-4">${articleCard(a, state.q)}</div>`).join('')}</div>`;
    summary = list.length ? `Showing <b>${res.from}-${res.to}</b> of <b>${res.total}</b> ${res.total === 1 ? 'article' : 'articles'}${suffix}` : '';
  }
  writeURL();

  document.querySelectorAll('#catChips .bs-chip').forEach(b => {
    const on = b.dataset.cat === state.category;
    b.classList.toggle('active', on); b.setAttribute('aria-pressed', on);
  });
  document.querySelectorAll('#viewToggle [data-view]').forEach(b => {
    const on = b.dataset.view === state.view;
    b.classList.toggle('active', on); b.setAttribute('aria-pressed', on);
  });
  el('searchInput').value = state.q;
  el('sortSelect').value = state.sort;
  el('readSelect').value = state.read;
  el('clearBtn').hidden = !hasFilters();
  el('resultsText').innerHTML = summary || 'No articles found';
  el('resultsGrid').innerHTML = list.length ? body : '';
  el('emptyState').hidden = list.length > 0;
  renderActiveFilters();
  renderPagination(pageInfo);
}

function initExplorePage() {
  if (!el('resultsGrid')) return;
  readURL(); buildCategoryChips();

  /* Search box: submit applies the search; typing shows suggestions */
  el('exploreForm').addEventListener('submit', e => {
    e.preventDefault();
    state.q = el('searchInput').value.trim(); state.page = 1;
    el('suggestList').hidden = true; renderExplore();
  });
  el('searchInput').addEventListener('input', () => {
    const v = el('searchInput').value.trim(), list = Search.suggest(v);
    el('suggestList').innerHTML = list.map(a => `<li><a href="blog-details.html?id=${a.id}"><i class="fa-regular fa-file-lines"></i><span>${highlightText(a.title, v)}</span><small>${esc(a.category)}</small></a></li>`).join('');
    el('suggestList').hidden = !list.length;
  });
  el('searchInput').addEventListener('keydown', e => { if (e.key === 'Escape') el('suggestList').hidden = true; });
  document.addEventListener('click', e => { if (!e.target.closest('.page-search-wrap')) el('suggestList').hidden = true; });

  /* Chips, view toggle, selects, clear, removable tags, pagination (event delegation) */
  el('catChips').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    state.category = b.dataset.cat; state.page = 1; renderExplore();
  });
  el('viewToggle').addEventListener('click', e => {
    const b = e.target.closest('[data-view]'); if (!b) return;
    state.view = b.dataset.view; state.page = 1; renderExplore();
  });
  el('sortSelect').addEventListener('change', e => { state.sort = e.target.value; state.page = 1; renderExplore(); });
  el('readSelect').addEventListener('change', e => { state.read = e.target.value; state.page = 1; renderExplore(); });
  const clearAll = () => { Object.assign(state, {q: '', category: '', read: 'any', page: 1}); renderExplore(); showToast('Filters cleared', 'info'); };
  el('clearBtn').addEventListener('click', clearAll);
  el('emptyClear').addEventListener('click', clearAll);
  el('activeFilters').addEventListener('click', e => {
    const b = e.target.closest('[data-remove]'); if (!b) return;
    const k = b.dataset.remove; state[k] = k === 'read' ? 'any' : ''; state.page = 1; renderExplore();
  });
  el('pagination').addEventListener('click', e => {
    const b = e.target.closest('[data-page]'); if (!b || b.disabled) return;
    state.page = Number(b.dataset.page); renderExplore();
    el('resultsTop').scrollIntoView({behavior: 'smooth', block: 'start'});
  });
  renderExplore();
}

/* ---------------------------------------------------------------------
   PART 2: CATEGORIES PAGE
   --------------------------------------------------------------------- */
const catCard = (c, i) => `
  <div class="col-sm-6 col-lg-4">
    <article class="cat-card tone-${i % 3}">
      <span class="cat-card__icon"><i class="fa-solid ${c.icon}"></i></span>
      <h3>${esc(c.name)}</h3>
      <p>${esc(c.desc)}</p>
      <div class="cat-card__foot">
        <span class="cat-card__count">${plural(c.count, 'article', 'articles')}</span>
        <a class="bs-btn bs-btn-outline bs-btn-sm stretched-link" href="explore.html?category=${c.slug}">Explore <i class="fa-solid fa-arrow-right"></i></a>
      </div>
    </article>
  </div>`;

function initCategoriesPage() {
  const list = el('categoryList');
  if (!list) return;
  const draw = q => {
    const items = CATEGORIES.filter(c => (c.name + ' ' + c.desc).toLowerCase().includes(q.toLowerCase()));
    list.innerHTML = items.map(catCard).join('');
    el('catEmpty').hidden = items.length > 0;
    el('catCount').textContent = `${items.length} of ${CATEGORIES.length} categories`;
  };
  el('catFilter').addEventListener('input', e => draw(e.target.value.trim()));
  draw('');
}

document.addEventListener('DOMContentLoaded', () => { initExplorePage(); initCategoriesPage(); });
