/* Loads real data from the Spring Boot backend (articles, writers, notifications) BEFORE the page scripts run.
   Synchronous requests keep the older page code unchanged; they can be rewritten with async/await later. */
(function () {
  const get = url => { try { const x = new XMLHttpRequest(); x.open('GET', url, false); x.send(); return x.status === 200 ? JSON.parse(x.responseText) : null; } catch (e) { return null; } };
  const BASE = 1000;                                   // server id 5 becomes page id 1005, so it never clashes with sample ids
  window.SERVER_BASE = BASE;
  window.ME = get('/api/auth/me');                     // null when nobody is logged in
  const page = location.pathname.split('/').pop() || 'index.html';

  /* Only the writing pages need a login; reading is open to everybody */
  const needsLogin = ['create-blog.html', 'user-dashboard.html', 'bookmarks.html', 'notifications.html', 'edit-profile.html'];
  if (!window.ME && needsLogin.includes(page)) { document.documentElement.style.display = 'none'; location.replace('login.html'); return; }

  const defaultAvatar = id => `assets/avatars/author-${id % 6 + 1}.svg`;
  const users = {};
  const getUser = id => users[id] || (users[id] = get('/api/users/' + id));
  function authorFor(userId) {
    let au = AUTHORS.find(a => a.id === BASE + userId);
    if (!au) { au = {id: BASE + userId, name: 'Writer', username: '', role: 'BlogSphere writer', avatar: defaultAvatar(userId), followers: 0, following: 0, articles: 0, bio: ''}; AUTHORS.push(au); }
    return au;
  }
  function fillAuthor(userId) {
    const au = authorFor(userId), u = getUser(userId);
    if (u) Object.assign(au, {server: true, dbId: u.id, name: u.name, username: u.username, bio: u.bio || 'Writes on BlogSphere.', avatar: u.avatar || defaultAvatar(u.id),
      followers: u.followers, following: u.following, articles: u.articles, followedByMe: u.followedByMe, joined: u.joined});
    return au;
  }
  function toArticle(s) {
    const cover = s.cover || 'assets/images/article-0' + (s.id % 9 + 1) + '.svg';
    return {id: BASE + s.id, server: true, dbId: s.id, title: s.title, excerpt: s.description || '', category: s.category || 'Technology', authorId: BASE + s.authorId,
      date: s.createdAt, readTime: s.readTime || 1, views: 0, likes: 0, comments: s.comments, image: cover, remote: cover, fallback: 'assets/images/article-01.svg',
      tags: (s.tags || '').split(',').filter(Boolean), featured: false, html: s.html || null};
  }

  const list = get('/api/articles');
  if (list) {
    list.forEach(s => ARTICLES.push(toArticle(s)));
    [...new Set(list.map(s => s.authorId))].forEach(fillAuthor);
    CATEGORIES.forEach(c => c.count = ARTICLES.filter(a => a.category === c.name).length);
  }
  window.ME_USER = window.ME ? getUser(ME.id) : null;
  if (window.ME) fillAuthor(ME.id);
  const wanted = Number(new URLSearchParams(location.search).get('id'));
  if (page === 'author-profile.html' && wanted > BASE) fillAuthor(wanted - BASE);

  /* Blog details page: fetch the full text of the one article being read */
  if (wanted > BASE && document.getElementById('articleRoot')) {
    const a = ARTICLES.find(x => x.id === wanted), full = get('/api/articles/' + (wanted - BASE));
    if (a && full) a.html = full.html;
  }
  window.serverBlocks = a => {
    const doc = new DOMParser().parseFromString('<body>' + (a.html || '') + '</body>', 'text/html');
    const heads = [...doc.body.querySelectorAll('h2, h3')];
    heads.forEach((h, i) => h.id = 'sec-' + (i + 1));
    return [['html', doc.body.innerHTML], ...heads.map(h => ['h', h.textContent])];
  };
  window.loadServerComments = dbId => (get(`/api/articles/${dbId}/comments`) || []).map(c => ({name: c.authorName, text: c.text, ts: Date.parse(c.createdAt)}));

  /* Follow / unfollow a real writer */
  window.serverFollow = au => {
    if (!window.ME) { showToast('Please log in to follow writers', 'info'); return; }
    fetch('/api/users/' + au.dbId + '/follow', {method: 'POST'}).then(r => r.ok ? r.json() : Promise.reject()).then(r => {
      au.followedByMe = r.following; au.followers = r.followers;
      const b = document.getElementById('followBtn'), c = document.getElementById('folCount');
      if (b) { b.classList.toggle('following', r.following); b.setAttribute('aria-pressed', r.following); b.textContent = r.following ? 'Following' : 'Follow'; }
      if (c) c.textContent = formatNumber(r.followers);
      showToast(r.following ? `You are now following ${au.name}` : `You unfollowed ${au.name}`, r.following ? 'success' : 'info');
    }).catch(() => showToast('Could not update follow', 'error'));
  };
  window.serverDelete = id => {
    if (!confirm('Delete this article and its comments?')) return;
    fetch('/api/articles/' + (id - BASE), {method: 'DELETE'}).then(r => r.ok ? location.reload() : showToast('Could not delete the article', 'error'));
  };

  /* Notifications: comments on my articles and new followers (used by the bell, the dashboard and notifications.html) */
  let notes = null;
  window.currentNotifications = function () {
    if (notes === null) notes = window.ME ? (get('/api/notifications') || []) : [];
    const read = new Set(Store.get('notifRead', [])), gone = new Set(Store.get('notifDeleted', []));
    return notes.filter(n => !gone.has(n.id)).map(n => Object.assign({}, n, {isUnread: !read.has(n.id)}));
  };
  window.updateNotifBadge = function () {
    const bell = document.querySelector('a.bs-icon-btn[href="notifications.html"]'); if (!bell) return;
    const n = currentNotifications().filter(x => x.isUnread).length;
    let d = bell.querySelector('.nf-dot');
    if (!d) { d = document.createElement('span'); d.className = 'nf-dot'; bell.style.position = 'relative';
      d.style.cssText = 'position:absolute;top:-2px;right:-2px;min-width:17px;height:17px;border-radius:9px;background:#e5484d;color:#fff;font-size:10px;font-weight:700;align-items:center;justify-content:center;padding:0 4px'; bell.appendChild(d); }
    d.textContent = n; d.style.display = n ? 'flex' : 'none';
  };

  /* Header: my photo and name (opens my profile) and a Log out button */
  const draw = renderHeader;
  renderHeader = function () {
    draw();
    const box = document.querySelector('.bs-actions'); if (!box || !window.ME) { return; }
    box.querySelectorAll('a[href="login.html"], a[href="register.html"]').forEach(n => n.remove());
    const pic = (window.ME_USER && ME_USER.avatar) || defaultAvatar(ME.id);
    const me = document.createElement('a');
    me.className = 'bs-btn bs-btn-ghost bs-btn-sm'; me.href = 'author-profile.html?id=' + (BASE + ME.id); me.title = 'My profile';
    me.innerHTML = `<img src="${pic}" alt="" style="width:24px;height:24px;border-radius:50%;object-fit:cover;margin-right:6px;vertical-align:middle">${esc(ME.name)}`;
    const out = document.createElement('button'); out.type = 'button'; out.className = 'bs-btn bs-btn-accent bs-btn-sm'; out.textContent = 'Log out';
    out.onclick = () => fetch('/api/auth/logout', {method: 'POST'}).then(() => location.href = 'index.html');
    box.append(me, out);
    updateNotifBadge();
  };

  /* A nice pop-up with the newest article, once per visit, on the home page */
  function latestPopup() {
    if (page !== 'index.html') return;
    try { if (sessionStorage.getItem('bsPopup')) return; sessionStorage.setItem('bsPopup', '1'); } catch (e) {}
    const a = ARTICLES.filter(x => x.server).sort((x, y) => new Date(y.date) - new Date(x.date))[0]; if (!a) return;
    const au = AUTHORS.find(x => x.id === a.authorId) || {name: 'BlogSphere'};
    const css = document.createElement('style');
    css.textContent = `.bs-pop{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(15,23,28,.6);opacity:0;transition:opacity .3s}
      .bs-pop.show{opacity:1}.bs-pop-card{width:min(440px,100%);background:var(--bs-body-bg,#fff);color:var(--bs-body-color,#1f2a30);border-radius:22px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.35);transform:translateY(24px) scale(.96);transition:transform .35s}
      .bs-pop.show .bs-pop-card{transform:none}.bs-pop-img{height:190px;background:#0e7c6b center/cover no-repeat;position:relative}
      .bs-pop-tag{position:absolute;left:14px;top:14px;background:#f5a623;color:#1b1b1b;font-weight:700;font-size:12px;padding:5px 12px;border-radius:20px}
      .bs-pop-x{position:absolute;right:12px;top:10px;width:34px;height:34px;border:0;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font-size:20px;line-height:1}
      .bs-pop-body{padding:20px 22px 24px}.bs-pop-body h3{font-size:1.25rem;font-weight:800;margin:0 0 6px}.bs-pop-body p{margin:0 0 14px;opacity:.75;font-size:.92rem}
      .bs-pop-meta{font-size:.82rem;opacity:.65;margin-bottom:16px}`;
    const box = document.createElement('div'); box.className = 'bs-pop'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Latest blog');
    box.innerHTML = `<div class="bs-pop-card"><div class="bs-pop-img" style="background-image:url('${String(a.image).replace(/'/g, '%27')}')"><span class="bs-pop-tag">Latest blog</span><button type="button" class="bs-pop-x" aria-label="Close">&times;</button></div>
      <div class="bs-pop-body"><h3>${esc(a.title)}</h3><p>${esc(a.excerpt.slice(0, 120))}${a.excerpt.length > 120 ? '...' : ''}</p>
      <div class="bs-pop-meta">By ${esc(au.name)} &middot; ${esc(a.category)} &middot; ${a.readTime} min read</div>
      <a class="bs-btn bs-btn-primary" href="blog-details.html?id=${a.id}">Read now</a></div></div>`;
    document.head.appendChild(css); document.body.appendChild(box);
    const close = () => { box.classList.remove('show'); setTimeout(() => { box.remove(); css.remove(); }, 300); };
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('.bs-pop-x')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    setTimeout(() => box.classList.add('show'), 900);
  }
  document.addEventListener('DOMContentLoaded', latestPopup);
})();
