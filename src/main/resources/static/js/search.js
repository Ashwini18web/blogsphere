/* =====================================================================
   BlogSphere search.js  (the search and filter engine)
   Pure logic: filters in, articles out. It never touches the page, so the
   Explore page, the header search and later the backend can share the idea.
   Needs main.js loaded first.
   ===================================================================== */
const Search = {
  PAGE_SIZE: 6,

  /* Popularity score used by the "Most popular" sort */
  score(a) { return a.views / 100 + a.likes * 2 + a.comments * 3; },

  /* True when EVERY word typed is found in the title, excerpt, category, tags or author name */
  matches(a, terms) {
    const author = getAuthor(a.authorId);
    const text = [a.title, a.excerpt, a.category, a.tags.join(' '), author.name].join(' ').toLowerCase();
    return terms.every(t => text.includes(t));
  },

  /* Reading time buckets used by the filter */
  readOk(a, read) {
    if (read === 'short') return a.readTime <= 5;
    if (read === 'medium') return a.readTime >= 6 && a.readTime <= 10;
    if (read === 'long') return a.readTime > 10;
    return true;                                   // 'any'
  },

  SORTERS: {
    latest:  (a, b) => new Date(b.date) - new Date(a.date),
    popular: (a, b) => Search.score(b) - Search.score(a),
    viewed:  (a, b) => b.views - a.views,
    liked:   (a, b) => b.likes - a.likes
  },

  /* Step 1: ALL matching articles, sorted (no paging) */
  filter({q = '', category = '', sort = 'latest', read = 'any'} = {}) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const cat = CATEGORIES.find(c => c.slug === category);
    const list = ARTICLES.filter(a => (!cat || a.category === cat.name) && this.readOk(a, read) && this.matches(a, terms));
    return list.sort(this.SORTERS[sort] || this.SORTERS.latest);
  },

  /* Step 2a: group a list by category, in the order of the CATEGORIES list (empty categories are skipped) */
  group(list) {
    return CATEGORIES.map(c => ({category: c, items: list.filter(a => a.category === c.name)})).filter(g => g.items.length);
  },

  /* Step 2b: or cut one page out of the list (used by the "All articles" view) */
  run(opts = {}) {
    const list = this.filter(opts), total = list.length;
    const pages = Math.max(1, Math.ceil(total / this.PAGE_SIZE));
    const page = Math.min(Math.max(1, opts.page || 1), pages);
    const start = (page - 1) * this.PAGE_SIZE;
    return {items: list.slice(start, start + this.PAGE_SIZE), total, pages, page, from: total ? start + 1 : 0, to: Math.min(start + this.PAGE_SIZE, total)};
  },

  /* Quick suggestions while typing */
  suggest(q, n = 5) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return terms.length ? ARTICLES.filter(a => this.matches(a, terms)).slice(0, n) : [];
  }
};
