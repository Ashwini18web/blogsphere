/* Loads real articles from the Spring Boot backend into the page data (ARTICLES, AUTHORS) BEFORE home.js, explore.js or blog.js run.
   Synchronous requests keep the old page code unchanged. Later, this can be rewritten with async/await. */
(function () {
  const get = url => { try { const x = new XMLHttpRequest(); x.open('GET', url, false); x.send(); return x.status === 200 ? JSON.parse(x.responseText) : null; } catch (e) { return null; } };
  const BASE = 1000;                                   // server article id 5 becomes page id 1005, so it never clashes with sample ids
  window.ME = get('/api/auth/me');                     // null when nobody is logged in
  window.SERVER_BASE = BASE;
  const page = location.pathname.split('/').pop();
  const needsLogin = ['create-blog.html', 'user-dashboard.html', 'bookmarks.html', 'notifications.html'];
  if (!window.ME && needsLogin.includes(page)) {
    document.documentElement.style.display = 'none';
    location.replace('login.html');
    return;
  }
  function toArticle(s) {
    const aid = BASE + s.authorId;
    if (!AUTHORS.some(a => a.id === aid))
      AUTHORS.push({id: aid, name: s.authorName, username: s.author, role: 'BlogSphere writer', avatar: `assets/avatars/author-${s.authorId % 6 + 1}.svg`, followers: 0, following: 0, articles: 0, bio: 'Writes on BlogSphere.'});
    const cover = s.cover || 'assets/images/article-0' + (s.id % 9 + 1) + '.svg';
    return {id: BASE + s.id, server: true, dbId: s.id, title: s.title, excerpt: s.description || '', category: s.category || 'Technology', authorId: aid,
      date: s.createdAt, readTime: s.readTime || 1, views: 0, likes: 0, comments: s.comments, image: cover, remote: cover, fallback: 'assets/images/article-01.svg',
      tags: (s.tags || '').split(',').filter(Boolean), featured: false, html: s.html || null};
  }
  const list = get('/api/articles');
  if (list) {
    list.forEach(s => ARTICLES.push(toArticle(s)));
    AUTHORS.forEach(au => { if (au.id > BASE) au.articles = ARTICLES.filter(a => a.authorId === au.id).length; });
    CATEGORIES.forEach(c => c.count = ARTICLES.filter(a => a.category === c.name).length);
  }
  /* Blog details page: fetch the full text of the one article being read */
  const id = Number(new URLSearchParams(location.search).get('id'));
  if (id > BASE && document.getElementById('articleRoot')) {
    const a = ARTICLES.find(x => x.id === id), full = get('/api/articles/' + (id - BASE));
    if (a && full) a.html = full.html;
  }
  /* Turns the saved article HTML into page HTML, giving each heading an id so the table of contents works */
  window.serverBlocks = a => {
    const doc = new DOMParser().parseFromString('<body>' + (a.html || '') + '</body>', 'text/html');
    const heads = [...doc.body.querySelectorAll('h2, h3')];
    heads.forEach((h, i) => h.id = 'sec-' + (i + 1));
    return [['html', doc.body.innerHTML], ...heads.map(h => ['h', h.textContent])];
  };
  window.loadServerComments = dbId => (get(`/api/articles/${dbId}/comments`) || []).map(c => ({name: c.authorName, text: c.text, ts: Date.parse(c.createdAt)}));

  /* Header: show the logged-in name and a Log out button instead of Log in / Join free */
  const draw = renderHeader;
  renderHeader = function () {
    draw();
    const box = document.querySelector('.bs-actions'); if (!box || !window.ME) return;
    box.querySelectorAll('a[href="login.html"], a[href="register.html"]').forEach(n => n.remove());
    const hi = document.createElement('span'); hi.className = 'bs-btn bs-btn-ghost bs-btn-sm'; hi.textContent = ME.name;
    const out = document.createElement('button'); out.type = 'button'; out.className = 'bs-btn bs-btn-accent bs-btn-sm'; out.textContent = 'Log out';
    out.onclick = () => fetch('/api/auth/logout', {method: 'POST'}).then(() => location.href = 'index.html');
    box.append(hi, out);
  };
})();
