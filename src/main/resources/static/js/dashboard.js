/* =====================================================================
   BlogSphere dashboard.js
   Runs on: user-dashboard.html, admin-dashboard.html, notifications.html, bookmarks.html
   Needs main.js first (data, Store, helpers, notifications) and Chart.js for the charts.
   1 Helpers  2 Charts  3 Shared lists (notifications, bookmarks)  4 User dashboard
   5 Admin dashboard  6 Dashboard engine (sidebar, router, events)  7 Notifications and Bookmarks pages
   Everything is sample data or saved in this browser (localStorage). Admin screens are NOT protected:
   real permissions are added in the backend stage.
   ===================================================================== */
const el = id => document.getElementById(id);

/* ---------------------------------------------------------------------
   1. HELPERS
   --------------------------------------------------------------------- */
const num = n => Number(n).toLocaleString('en-IN');
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const saveKey = (k, v) => { try { localStorage.setItem('bs_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const dropKey = k => { try { localStorage.removeItem('bs_' + k); } catch (e) {} };
const askUser = msg => (typeof confirm === 'function') ? confirm(msg) : true;
const since = ts => { const m = Math.max(0, Math.floor((Date.now() - ts) / 60000)); return m < 1 ? 'Just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.floor(m / 60) + ' h ago' : m < 10080 ? Math.floor(m / 1440) + ' d ago' : formatDate(ts); };
const pill = (text, kind = '') => `<span class="pill ${kind}">${esc(text)}</span>`;
const initialsOf = name => String(name).split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
const dAvatar = (name, size = '') => `<span class="d-avatar ${size}" style="background:hsl(${(String(name).length * 47) % 360},45%,38%)">${esc(initialsOf(name))}</span>`;
const emptyBox = (icon, title, text, action = '') => `<div class="dash-empty"><i class="${icon}"></i><h3>${esc(title)}</h3><p>${esc(text)}</p>${action}</div>`;
const statCard = (icon, value, label) => `<div class="stat-card"><span class="stat-ico"><i class="${icon}"></i></span><div><b>${value}</b><span>${esc(label)}</span></div></div>`;
const abtn = (label, act, id, kind = '') => `<button type="button" class="ibtn ${kind}" data-act="${act}" data-id="${esc(id)}">${label}</button>`;
const nameOk = v => /^\p{L}[\p{L}\p{M} .'-]{1,59}$/u.test(String(v).trim());
const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());

/* Builds a table. Every cell is an HTML string, so callers must escape user text with esc(). */
function dtable(cols, rows, empty = 'Nothing matches your filters.') {
  if (!rows.length) return emptyBox('fa-regular fa-folder-open', 'No results', empty);
  return `<div class="table-wrap"><table class="dtable"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

/* CSV export. A cell that starts with = + - @ could run as a spreadsheet formula, so it gets a leading apostrophe. */
function csvCell(v) { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }
const toCsv = rows => rows.map(r => r.map(csvCell).join(',')).join('\r\n');
function downloadText(name, text) {
  try {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + text], {type: 'text/csv;charset=utf-8'}));
    a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); return true;
  } catch (e) { return false; }
}

/* Repeatable sample numbers for the charts */
function seeded(seed) { let s = seed; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; }
function series(n, base, spread, seed) { const r = seeded(seed); let v = base; return Array.from({length: n}, () => (v = Math.max(0, v + (r() - 0.45) * spread), Math.round(v))); }
const lastDays = n => Array.from({length: n}, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1 - i)); return d.toLocaleDateString('en-IN', {day: 'numeric', month: 'short'}); });

/* ---------------------------------------------------------------------
   2. CHARTS (Chart.js). Colours come from the page theme, and charts redraw when dark mode is switched.
   --------------------------------------------------------------------- */
const PALETTE = ['#0B8575', '#F5A524', '#2B3A45', '#14B8A3', '#D98A0B', '#7FE3D3', '#6B7B84', '#E5484D'];
const charts = [];
function drawChart(id, type, data, extra = {}) {
  const canvas = el(id); if (!canvas) return;
  if (typeof Chart === 'undefined') { canvas.parentElement.innerHTML = '<p class="chart-fallback">Charts need an internet connection to load Chart.js.</p>'; return; }
  const cs = getComputedStyle(document.documentElement), text = cs.getPropertyValue('--text-muted').trim() || '#566771', grid = cs.getPropertyValue('--border').trim() || '#E0E7EA';
  Chart.defaults.font.family = "'Plus Jakarta Sans', system-ui, sans-serif"; Chart.defaults.color = text;
  const round = type === 'doughnut' || type === 'pie';
  charts.push(new Chart(canvas, {type, data, options: Object.assign({responsive: true, maintainAspectRatio: false,
    plugins: {legend: {display: round || data.datasets.length > 1, position: 'bottom', labels: {usePointStyle: true, boxWidth: 8}}},
    scales: round ? {} : {x: {grid: {display: false}, ticks: {maxTicksLimit: 8}}, y: {beginAtZero: true, grid: {color: grid}}}}, extra)}));
}
const destroyCharts = () => charts.splice(0).forEach(c => c.destroy());
const lineData = (labels, label, data) => ({labels, datasets: [{label, data, borderColor: PALETTE[0], backgroundColor: 'rgba(11,133,117,.14)', fill: true, tension: .35, pointRadius: 0, borderWidth: 2.5}]});
const donutData = (labels, data) => ({labels, datasets: [{data, backgroundColor: PALETTE, borderWidth: 0}]});
const chartBox = (id, title, note = '') => `<div class="panel"><div class="panel-head"><h2>${title}</h2>${note}</div><div class="chart-box"><canvas id="${id}" role="img" aria-label="${esc(title)}"></canvas></div></div>`;

/* ---------------------------------------------------------------------
   3. SHARED LISTS: notifications and bookmarks (used by the dashboard AND the stand-alone pages)
   --------------------------------------------------------------------- */
const NOTIF_ICON = {like: ['fa-heart', 'n-like'], comment: ['fa-comment', 'n-comment'], follow: ['fa-user-plus', 'n-follow'], publish: ['fa-pen-nib', 'n-publish'], milestone: ['fa-trophy', 'n-milestone'], system: ['fa-bell', 'n-system']};
function notifItemHtml(n) {
  const [icon, cls] = NOTIF_ICON[n.type] || NOTIF_ICON.system;
  return `<li class="notif ${n.isUnread ? 'unread' : ''}">
    <span class="notif-icon ${cls}"><i class="fa-solid ${icon}"></i></span>
    <div class="notif-body"><a href="${esc(n.link)}" data-open="${n.id}">${esc(n.text)}</a><small>${since(n.ts)}${n.isUnread ? ' &middot; New' : ''}</small></div>
    <div class="notif-btns">${n.isUnread ? `<button type="button" data-act="read" data-id="${n.id}" aria-label="Mark as read" title="Mark as read"><i class="fa-regular fa-circle-check"></i></button>` : ''}<button type="button" data-act="dismiss" data-id="${n.id}" aria-label="Delete notification" title="Delete"><i class="fa-regular fa-trash-can"></i></button></div></li>`;
}
function markNotifRead(ids) { const s = new Set(Store.get('notifRead', [])); ids.forEach(i => s.add(Number(i))); saveKey('notifRead', [...s]); updateNotifBadge(); }
function dismissNotif(id) { const s = new Set(Store.get('notifDeleted', [])); s.add(Number(id)); saveKey('notifDeleted', [...s]); updateNotifBadge(); }
function restoreNotifs() { dropKey('notifDeleted'); dropKey('notifRead'); updateNotifBadge(); }
/* The click handler for notification buttons. Returns true when the click was a notification action. */
function handleNotifAction(act, id) {
  if (act === 'read') markNotifRead([id]);
  else if (act === 'dismiss') { dismissNotif(id); showToast('Notification deleted', 'info'); }
  else if (act === 'readAll') { markNotifRead(currentNotifications().map(n => n.id)); showToast('All notifications marked as read', 'success'); }
  else if (act === 'restoreNotifs') { restoreNotifs(); showToast('Sample notifications restored', 'info'); }
  else return false;
  return true;
}

const savedList = () => Store.get('bookmarks', []).slice().reverse().map(id => ARTICLES.find(a => a.id === id)).filter(Boolean);      // newest saved first
function removeBookmark(id) { saveKey('bookmarks', Store.get('bookmarks', []).filter(x => x !== Number(id))); updateBookmarkBadge(); }
const miniArticle = a => `<div class="mini-article"><a href="blog-details.html?id=${a.id}"><img src="${a.image}" alt="" loading="lazy"></a>
  <div class="grow"><b><a href="blog-details.html?id=${a.id}">${esc(a.title)}</a></b><br><small>${esc(a.category)} &middot; ${a.readTime} min read</small></div>
  <button type="button" class="ibtn danger" data-act="unbookmark" data-id="${a.id}">Remove</button></div>`;

/* ---------------------------------------------------------------------
   4. USER DASHBOARD
   --------------------------------------------------------------------- */
const SAMPLE_FOLLOWERS = ['Sana Sheikh', 'Rohan Deshmukh', 'Priya Nair', 'Vikram Rao', 'Meera Joshi', 'Riya Patil', 'Kunal Mehta', 'Isha Verma', 'Aditya Jain', 'Neha Kulkarni'];

function userProfile() {
  const u = Store.get('demoUser', null) || {}, s = Store.get('settings', null) || {};
  return {name: window.ME ? ME.name : (u.name || 'Demo Writer'), username: window.ME ? ME.username : (u.username || 'demo_writer'), email: u.email || 'demo@example.com', avatar: (window.ME_USER && ME_USER.avatar) || u.avatar || '',
    bio: (window.ME_USER && ME_USER.bio) || s.bio || '', location: s.location || '', website: s.website || '', prefs: Object.assign({comments: true, follows: true, newsletter: false}, s.prefs || {})};
}
/* Articles you published in the editor (real, saved in this browser) + sample articles with sample statistics */
function myArticles() {
  if (window.ME) return ARTICLES.filter(a => a.server && a.authorId === SERVER_BASE + ME.id).map(a => ({id: a.id, title: a.title, category: a.category, date: a.date, views: 0, likes: 0, comments: a.comments, readTime: a.readTime, local: false, server: true}));
  const local = Store.get('published', []).map(p => ({id: p.id, title: p.title, category: p.category, date: p.date, views: 0, likes: 0, comments: 0, readTime: p.readTime, local: true}));
  const sample = ARTICLES.filter(a => a.authorId === 1).map(a => ({id: a.id, title: a.title, category: a.category, date: a.date, views: a.views, likes: a.likes, comments: a.comments, readTime: a.readTime, local: false}));
  return [...local, ...sample];
}
const totalsOf = list => list.reduce((t, a) => ({views: t.views + a.views, likes: t.likes + a.likes, comments: t.comments + a.comments}), {views: 0, likes: 0, comments: 0});

function userOverview() {
  const mine = myArticles(), t = totalsOf(mine), drafts = Store.get('drafts', []).length, news = currentNotifications().slice(0, 4);
  return `
  <div class="stat-grid">${statCard('fa-regular fa-newspaper', num(mine.length), 'Articles')}${statCard('fa-regular fa-eye', num(t.views), 'Total views')}${statCard('fa-regular fa-heart', num(t.likes), 'Total likes')}${statCard('fa-regular fa-comment', num(t.comments), 'Total comments')}${statCard('fa-solid fa-user-group', num(AUTHORS[0].followers), 'Followers')}</div>
  <p class="sample-note"><i class="fa-solid fa-flask"></i>Totals and charts are sample data until the backend is connected.</p>
  <div class="grid-2">${chartBox('chViews', 'Views in the last 30 days')}${chartBox('chCat', 'Views by category')}</div>
  <div class="grid-2 even">${chartBox('chEng', 'Likes and comments per article')}
    <div class="panel"><div class="panel-head"><h2>Recent activity</h2><a class="bs-link-more small" href="#notifications">See all</a></div>
      <ul class="notif-list">${news.map(n => `<li class="notif"><span class="notif-icon ${(NOTIF_ICON[n.type] || NOTIF_ICON.system)[1]}"><i class="fa-solid ${(NOTIF_ICON[n.type] || NOTIF_ICON.system)[0]}"></i></span><div class="notif-body"><a href="${esc(n.link)}">${esc(n.text)}</a><small>${since(n.ts)}</small></div></li>`).join('')}</ul>
      <div class="d-flex flex-wrap gap-2 mt-3"><a class="bs-btn bs-btn-primary bs-btn-sm" href="create-blog.html">Write an article</a><a class="bs-btn bs-btn-outline bs-btn-sm" href="#drafts">Drafts (${drafts})</a></div>
    </div></div>`;
}
function userOverviewCharts() {
  const mine = myArticles(), byCat = {};
  mine.forEach(a => byCat[a.category] = (byCat[a.category] || 0) + a.views);
  drawChart('chViews', 'line', lineData(lastDays(30), 'Views', series(30, 850, 260, 7)));
  drawChart('chCat', 'doughnut', donutData(Object.keys(byCat), Object.values(byCat)));
  const top = mine.slice().sort((a, b) => b.views - a.views).slice(0, 5), short = t => t.length > 22 ? t.slice(0, 21) + '…' : t;
  drawChart('chEng', 'bar', {labels: top.map(a => short(a.title)), datasets: [{label: 'Likes', data: top.map(a => a.likes), backgroundColor: PALETTE[0], borderRadius: 6}, {label: 'Comments', data: top.map(a => a.comments), backgroundColor: PALETTE[1], borderRadius: 6}]});
}

const FILTERS = {articles: {q: ''}, users: {q: '', role: 'all', status: 'all'}, blogs: {q: '', status: 'all'}, comments: {view: 'all'}, reports: {view: 'open'}, newsletter: {q: ''}};
function userArticles() {
  return `<div class="panel"><div class="panel-head"><h2>${plural(myArticles().length, 'article', 'articles')}</h2><a class="bs-btn bs-btn-accent bs-btn-sm" href="create-blog.html"><i class="fa-solid fa-pen-nib"></i> New article</a></div>
    <div class="tools"><label class="visually-hidden" for="fArt">Search your articles</label><input class="bs-input grow" id="fArt" type="search" placeholder="Search your articles" data-filter="q" value="${esc(FILTERS.articles.q)}"></div>
    <div id="tableArea">${userArticlesTable()}</div>
    <p class="sample-note mt-3 mb-0"><i class="fa-solid fa-flask"></i>Rows marked Sample show sample statistics. Articles you publish in the editor appear at the top with zero views.</p></div>`;
}
function userArticlesTable() {
  const q = FILTERS.articles.q.trim().toLowerCase();
  const rows = myArticles().filter(a => !q || (a.title + a.category).toLowerCase().includes(q)).map(a => [
    a.local ? `<b>${esc(a.title)}</b> ${pill('Your article', 'ok')}` : `<a href="blog-details.html?id=${a.id}">${esc(a.title)}</a> ${a.server ? pill('Published', 'ok') : pill('Sample')}`,
    esc(a.category), formatDate(a.date), `<span class="num">${num(a.views)}</span>`, `<span class="num">${num(a.likes)}</span>`, `<span class="num">${num(a.comments)}</span>`,
    `<div class="acts">${a.local ? abtn('Delete', 'delPub', a.id, 'danger') : `<a class="ibtn" href="blog-details.html?id=${a.id}">View</a>${a.server ? `<button type="button" class="ibtn danger" onclick="serverDelete(${a.id})">Delete</button>` : ''}`}</div>`]);
  return dtable(['Title', 'Category', 'Date', 'Views', 'Likes', 'Comments', ''], rows, 'No articles match your search.');
}
function userDrafts() {
  const drafts = Store.get('drafts', []).slice().sort((a, b) => b.updated - a.updated);
  return `<div class="panel"><div class="panel-head"><h2>${plural(drafts.length, 'draft', 'drafts')}</h2><a class="bs-btn bs-btn-accent bs-btn-sm" href="create-blog.html">New article</a></div>
    ${drafts.length ? dtable(['Title', 'Category', 'Last saved', ''], drafts.map(d => [`<b>${esc(d.title || 'Untitled draft')}</b>`, esc(d.category || 'Not chosen'), since(d.updated),
      `<div class="acts"><a class="ibtn solid" href="create-blog.html?draft=${d.id}">Continue writing</a>${abtn('Delete', 'delDraft', d.id, 'danger')}</div>`]))
      : emptyBox('fa-regular fa-file-lines', 'No drafts', 'Anything you start writing in the editor is saved here automatically.', '<a class="bs-btn bs-btn-primary bs-btn-sm" href="create-blog.html">Start writing</a>')}</div>`;
}
function userBookmarks() {
  const list = savedList();
  return `<div class="panel"><div class="panel-head"><h2>${plural(list.length, 'saved article', 'saved articles')}</h2><a class="bs-link-more small" href="bookmarks.html">Open full reading list</a></div>
    ${list.length ? list.slice(0, 8).map(miniArticle).join('') : emptyBox('fa-regular fa-bookmark', 'Nothing saved yet', 'Press Save on an article to add it to your reading list.', '<a class="bs-btn bs-btn-primary bs-btn-sm" href="explore.html">Explore articles</a>')}</div>`;
}
function userFollowers() {
  const following = Store.get('following', []);
  const rows = SAMPLE_FOLLOWERS.map(n => { const au = AUTHORS.find(a => a.name === n); return `<li class="person-row">${dAvatar(n)}<div class="grow"><b>${au ? `<a href="author-profile.html?id=${au.id}">${esc(n)}</a>` : esc(n)}</b><small>${au ? esc(au.role) : 'Reader'}</small></div>
    ${au ? abtn(following.includes(au.id) ? 'Following' : 'Follow back', 'toggleFollow', au.id, following.includes(au.id) ? 'solid' : '') : ''}</li>`; });
  return `<div class="panel"><div class="panel-head"><h2>Followers</h2>${pill(num(AUTHORS[0].followers) + ' in total (sample)')}</div><ul class="list-plain">${rows.join('')}</ul></div>`;
}
function userFollowing() {
  const list = Store.get('following', []).map(id => AUTHORS.find(a => a.id === id)).filter(Boolean);
  return `<div class="panel"><div class="panel-head"><h2>${plural(list.length, 'author', 'authors')} you follow</h2></div>
    ${list.length ? `<ul class="list-plain">${list.map(a => `<li class="person-row"><img class="d-avatar" src="${a.avatar}" alt=""><div class="grow"><b><a href="author-profile.html?id=${a.id}">${esc(a.name)}</a></b><small>${esc(a.role)}</small></div>${abtn('Unfollow', 'unfollow', a.id, 'danger')}</li>`).join('')}</ul>`
      : emptyBox('fa-solid fa-user-plus', 'You are not following anyone yet', 'Follow authors from their profile or from the homepage to see them here.', '<a class="bs-btn bs-btn-primary bs-btn-sm" href="index.html#authors">Find authors</a>')}</div>`;
}
function userNotifications() {
  const list = currentNotifications();
  return `<div class="panel p-0"><div class="panel-head p-3 pb-0"><h2>${plural(list.filter(n => n.isUnread).length, 'unread notification', 'unread notifications')}</h2><div class="d-flex gap-2"><button type="button" class="bs-btn bs-btn-outline bs-btn-sm" data-act="readAll">Mark all as read</button><a class="bs-btn bs-btn-outline bs-btn-sm" href="notifications.html">Open page</a></div></div>
    ${list.length ? `<ul class="notif-list">${list.map(notifItemHtml).join('')}</ul>` : emptyBox('fa-regular fa-bell-slash', 'All caught up', 'You have no notifications.', '<button type="button" class="bs-btn bs-btn-primary bs-btn-sm" data-act="restoreNotifs">Restore sample notifications</button>')}</div>`;
}
function userSettings() {
  const p = userProfile(), pf = (key, title, hint) => `<div class="switch-row"><div><b>${title}</b><small>${hint}</small></div><label class="switch"><input type="checkbox" data-pref="${key}" ${p.prefs[key] ? 'checked' : ''} aria-label="${title}"><span></span></label></div>`;
  return `<div class="panel"><div class="panel-head"><h2>Profile</h2></div>
    <form id="profileForm" data-form="profile" novalidate>
      <div class="avatar-edit">${p.avatar ? `<img class="d-avatar lg" id="avatarPrev" src="${esc(p.avatar)}" alt="Your profile picture">` : `<span id="avatarPrev">${dAvatar(p.name, 'lg')}</span>`}
        <div><label class="bs-btn bs-btn-outline bs-btn-sm" for="setAvatar"><i class="fa-regular fa-image"></i> Change picture</label><input type="file" id="setAvatar" accept="image/jpeg,image/png,image/webp" hidden><div class="bs-error" id="setAvatarErr" aria-live="polite"></div></div></div>
      <div class="form-grid">
        <div class="d-field"><label class="bs-label" for="setName">Full name</label><input class="bs-input" id="setName" value="${esc(p.name)}"><div class="bs-error" id="setNameErr"></div></div>
        <div class="d-field"><label class="bs-label" for="setUsername">Username</label><input class="bs-input" id="setUsername" value="${esc(p.username)}" maxlength="20"><div class="bs-error" id="setUsernameErr"></div></div>
        <div class="d-field"><label class="bs-label" for="setEmail">Email</label><input class="bs-input" id="setEmail" type="email" value="${esc(p.email)}"><div class="bs-error" id="setEmailErr"></div></div>
        <div class="d-field"><label class="bs-label" for="setLocation">Location</label><input class="bs-input" id="setLocation" value="${esc(p.location)}" maxlength="60" placeholder="City, country"><div class="bs-error" id="setLocationErr"></div></div>
        <div class="d-field full"><label class="bs-label" for="setWebsite">Website</label><input class="bs-input" id="setWebsite" value="${esc(p.website)}" placeholder="https://your-site.com"><div class="bs-error" id="setWebsiteErr"></div></div>
        <div class="d-field full"><label class="bs-label" for="setBio">Short bio <small class="text-muted">(up to 200 characters)</small></label><textarea class="bs-input" id="setBio" rows="3" maxlength="200">${esc(p.bio)}</textarea><div class="bs-error" id="setBioErr"></div></div>
      </div>
      <button class="bs-btn bs-btn-primary mt-3" type="submit">Save profile</button>
    </form></div>
  <div class="grid-2 even mt-3">
    <div class="panel"><div class="panel-head"><h2>Notification settings</h2></div>
      ${pf('comments', 'Comments on my articles', 'Tell me when someone comments')}${pf('follows', 'New followers', 'Tell me when someone follows me')}${pf('newsletter', 'Weekly newsletter', 'A short email with the best stories')}</div>
    <div class="panel"><div class="panel-head"><h2>Change password</h2></div>
      <form id="passwordForm" data-form="password" novalidate>
        <div class="d-field mb-2"><label class="bs-label" for="setCur">Current password</label><input class="bs-input" id="setCur" type="password" autocomplete="current-password"><div class="bs-error" id="setCurErr"></div></div>
        <div class="d-field mb-2"><label class="bs-label" for="setNew">New password</label><input class="bs-input" id="setNew" type="password" autocomplete="new-password"><div class="bs-error" id="setNewErr"></div></div>
        <div class="d-field mb-2"><label class="bs-label" for="setConf">Confirm new password</label><input class="bs-input" id="setConf" type="password" autocomplete="new-password"><div class="bs-error" id="setConfErr"></div></div>
        <button class="bs-btn bs-btn-outline" type="submit">Update password</button><p class="small text-muted mt-2 mb-0">Demo only: the password is checked but never stored.</p>
      </form></div></div>
  <div class="panel danger-zone mt-3"><div class="panel-head"><h2>Reset demo data</h2></div><p>Removes every draft, article, bookmark, follow, comment and setting this website saved in your browser.</p><button type="button" class="bs-btn bs-btn-outline" data-act="resetData"><i class="fa-regular fa-trash-can"></i> Reset demo data</button></div>`;
}

/* Settings forms: validate, then save into the browser */
function setFieldMsg(id, msg) { const i = el(id), e = el(id + 'Err'); if (i && i.classList) i.classList.toggle('invalid', !!msg); if (e) e.textContent = msg || ''; return !!msg; }
function saveProfileForm() {
  const v = {name: el('setName').value, username: el('setUsername').value.trim().toLowerCase(), email: el('setEmail').value, location: el('setLocation').value.trim(), website: el('setWebsite').value.trim(), bio: el('setBio').value.trim()};
  let siteOk = true; if (v.website) { try { siteOk = /^https?:$/.test(new URL(v.website).protocol); } catch (e) { siteOk = false; } }
  const errs = {setName: !nameOk(v.name) ? 'Use letters only, 2 to 60 characters.' : '', setUsername: /^[a-z][a-z0-9_]{2,19}$/.test(v.username) ? '' : '3 to 20 characters: start with a letter, then letters, numbers or underscores.',
    setEmail: emailOk(v.email) ? '' : 'Enter a valid email address.', setLocation: '', setWebsite: siteOk ? '' : 'Enter a full web address starting with https://', setBio: v.bio.length > 200 ? 'Please keep your bio under 200 characters.' : ''};
  Object.keys(errs).forEach(k => setFieldMsg(k, errs[k]));
  const bad = Object.keys(errs).find(k => errs[k]); if (bad) { el(bad).focus(); showToast('Please fix the highlighted fields.', 'error'); return false; }
  const cur = Store.get('demoUser', null) || {};
  const ok1 = saveKey('demoUser', Object.assign({}, cur, {name: v.name.trim(), username: v.username, email: v.email.trim().toLowerCase(), avatar: pendingAvatar !== null ? pendingAvatar : (cur.avatar || '')}));
  const ok2 = saveKey('settings', Object.assign({}, Store.get('settings', null) || {}, {bio: v.bio, location: v.location, website: v.website}));
  if (!ok1 || !ok2) { showToast('Browser storage is full. Try a smaller picture.', 'error'); return false; }
  pendingAvatar = null; renderUserBox(); showToast('Profile saved', 'success'); return true;
}
function savePasswordForm() {
  const cur = el('setCur').value, nw = el('setNew').value, conf = el('setConf').value;
  const errs = {setCur: cur ? '' : 'Enter your current password.',
    setNew: nw.length < 8 ? 'Use at least 8 characters.' : !(/[A-Za-z]/.test(nw) && /\d/.test(nw)) ? 'Include at least one letter and one number.' : nw === cur ? 'Choose a different password from the current one.' : '',
    setConf: conf !== nw ? 'The two passwords do not match.' : ''};
  Object.keys(errs).forEach(k => setFieldMsg(k, errs[k]));
  const bad = Object.keys(errs).find(k => errs[k]); if (bad) { el(bad).focus(); showToast('Please fix the highlighted fields.', 'error'); return false; }
  el('setCur').value = el('setNew').value = el('setConf').value = '';
  showToast('Password looks good (demo: it was not stored)', 'success'); return true;
}
let pendingAvatar = null;
const RESET_KEYS = ['drafts', 'published', 'likes', 'bookmarks', 'following', 'comments', 'commenter', 'notifRead', 'notifDeleted', 'newsletter', 'admin', 'demoUser', 'settings', 'remember', 'fontIndex'];

/* ---------------------------------------------------------------------
   5. ADMIN DASHBOARD (frontend demonstration, saved only in this browser)
   --------------------------------------------------------------------- */
const adminState = () => Object.assign({users: {}, blogs: {}, cats: [], catNames: {}, catRemoved: [], comments: {}, reports: {}, subs: {}, campaigns: []}, Store.get('admin', null) || {});
function setAdmin(fn) { const s = adminState(); fn(s); return saveKey('admin', s); }

const _t = id => (ARTICLES.find(a => a.id === id) || {title: 'Article'}).title;
const MORE_USERS = ['Riya Patil', 'Kunal Mehta', 'Isha Verma', 'Aditya Jain', 'Neha Kulkarni', 'Sameer Shah', 'Pooja Desai', 'Manish Gupta', 'Ananya Iyer', 'Farhan Ali', 'Tanvi Pawar', 'Harsh Vyas', 'Divya Menon', 'Omkar Bhosale'];
const ADMIN_USERS = [
  ...AUTHORS.map((a, i) => ({id: a.id, name: a.name, email: a.username + '@example.com', role: 'Author', joined: `2024-0${2 + i}-1${i}`})),
  ...MORE_USERS.map((n, i) => ({id: 7 + i, name: n, email: n.toLowerCase().replace(/\s+/g, '.') + '@example.com', role: i % 5 === 0 ? 'Author' : 'Reader', joined: `2025-${String(1 + i % 12).padStart(2, '0')}-${String(3 + (i * 2) % 25).padStart(2, '0')}`}))];
const ADMIN_COMMENTS = [
  {id: 1, aid: 1, user: 'Riya Patil', text: 'This helped me a lot, thank you for writing it.', date: '2026-12-05', flagged: false},
  {id: 2, aid: 10, user: 'Kunal Mehta', text: 'The roadmap section is exactly what I needed.', date: '2026-12-05', flagged: false},
  {id: 3, aid: 8, user: 'Guest 4821', text: 'Check out my website for cheap deals!!! Click here now.', date: '2026-12-04', flagged: true},
  {id: 4, aid: 6, user: 'Isha Verma', text: 'Could you write a follow-up about mutual funds?', date: '2026-12-04', flagged: false},
  {id: 5, aid: 3, user: 'Aditya Jain', text: 'Tried the weekly review idea and it works.', date: '2026-12-03', flagged: false},
  {id: 6, aid: 11, user: 'Guest 9033', text: 'This article is useless and so are you.', date: '2026-12-03', flagged: true},
  {id: 7, aid: 12, user: 'Neha Kulkarni', text: 'I sleep better since I stopped screens before bed.', date: '2026-12-02', flagged: false},
  {id: 8, aid: 2, user: 'Sameer Shah', text: 'Fair comparison. We use Spring Boot at work.', date: '2026-12-02', flagged: false},
  {id: 9, aid: 5, user: 'Guest 1107', text: 'Earn money fast from home, message me.', date: '2026-12-01', flagged: true},
  {id: 10, aid: 14, user: 'Pooja Desai', text: 'The two-minute rule is simple and effective.', date: '2026-12-01', flagged: false},
  {id: 11, aid: 16, user: 'Manish Gupta', text: 'Great examples of naming. Shared with my team.', date: '2026-11-30', flagged: false},
  {id: 12, aid: 7, user: 'Ananya Iyer', text: 'Added the circuit to my morning routine.', date: '2026-11-29', flagged: false}];
const ADMIN_REPORTS = [
  {id: 1, type: 'Comment', ref: 3, label: 'Spam comment on "' + _t(8) + '"', reason: 'Spam or advertising', by: 'Riya Patil', date: '2026-12-05'},
  {id: 2, type: 'Comment', ref: 6, label: 'Abusive comment on "' + _t(11) + '"', reason: 'Harassment', by: 'Neha Kulkarni', date: '2026-12-04'},
  {id: 3, type: 'Article', ref: 11, label: _t(11), reason: 'Claims need better sources', by: 'Kunal Mehta', date: '2026-12-03'},
  {id: 4, type: 'Comment', ref: 9, label: 'Scam message on "' + _t(5) + '"', reason: 'Spam or advertising', by: 'Isha Verma', date: '2026-12-02'},
  {id: 5, type: 'Article', ref: 15, label: _t(15), reason: 'Possible copied text', by: 'Aditya Jain', date: '2026-12-01'},
  {id: 6, type: 'Comment', ref: 4, label: 'Off-topic comment on "' + _t(6) + '"', reason: 'Off topic', by: 'Sameer Shah', date: '2026-11-30'}];
const SAMPLE_SUBS = ['reader1@example.com', 'reader2@example.com', 'priya.s@example.com', 'amit.k@example.com', 'sneha.p@example.com', 'rahul.v@example.com', 'divya.m@example.com', 'omkar.b@example.com'];

const adminUsers = () => { const st = adminState(); return ADMIN_USERS.filter(u => !(st.users[u.id] || {}).removed).map(u => Object.assign({}, u, st.users[u.id] || {})); };
function adminBlogs() {
  const st = adminState();
  const local = Store.get('published', []).map(p => ({id: p.id, title: p.title, author: 'You (demo)', category: p.category, date: p.date, views: 0, local: true}));
  const base = ARTICLES.map(a => ({id: a.id, title: a.title, author: getAuthor(a.authorId).name, category: a.category, date: a.date, views: a.views, local: false}));
  return [...local, ...base].filter(b => !(st.blogs[b.id] || {}).removed).map(b => Object.assign({hidden: false, featured: false}, b, st.blogs[b.id] || {}));
}
function adminCategories() {
  const st = adminState();
  return [...CATEGORIES.map(c => ({slug: c.slug, base: c.name, name: st.catNames[c.slug] || c.name, desc: c.desc, custom: false})), ...st.cats.map(c => ({slug: c.slug, base: c.name, name: st.catNames[c.slug] || c.name, desc: c.desc, custom: true}))]
    .filter(c => !st.catRemoved.includes(c.slug)).map(c => Object.assign(c, {count: ARTICLES.filter(a => a.category === c.base).length}));
}
const adminComments = () => { const st = adminState(); return ADMIN_COMMENTS.map(c => Object.assign({}, c, {status: st.comments[c.id] || (c.flagged ? 'flagged' : 'approved')})); };
const adminReports = () => { const st = adminState(); return ADMIN_REPORTS.map(r => Object.assign({}, r, {status: st.reports[r.id] || 'open'})); };
function subscribers() {
  const st = adminState(), real = Store.get('newsletter', []).map(e => ({email: e, source: 'Homepage form'})), sample = SAMPLE_SUBS.map(e => ({email: e, source: 'Sample'}));
  const seen = new Set(); return [...real, ...sample].filter(s => !st.subs[s.email] && !seen.has(s.email) && seen.add(s.email));
}

function adminOverview() {
  const users = adminUsers(), blogs = adminBlogs(), openReports = adminReports().filter(r => r.status === 'open'), recent = adminReports().slice(0, 4);
  return `<div class="stat-grid">${statCard('fa-solid fa-users', num(users.length), 'Users')}${statCard('fa-regular fa-newspaper', num(blogs.length), 'Articles')}${statCard('fa-regular fa-comments', num(adminComments().filter(c => c.status !== 'removed').length), 'Comments')}${statCard('fa-regular fa-flag', num(openReports.length), 'Open reports')}${statCard('fa-regular fa-envelope', num(subscribers().length), 'Subscribers')}</div>
  <p class="sample-note"><i class="fa-solid fa-flask"></i>Traffic charts are sample data until the backend is connected.</p>
  <div class="grid-2">${chartBox('chVisits', 'Website visits, last 30 days')}${chartBox('chRoles', 'Users by role')}</div>
  <div class="grid-2 even">${chartBox('chCats', 'Articles per category')}
    <div class="panel"><div class="panel-head"><h2>Latest reports</h2><a class="bs-link-more small" href="#reports">Manage reports</a></div>${recent.map(r => `<div class="person-row"><div class="grow"><b>${esc(r.label)}</b><small>${esc(r.reason)} &middot; ${esc(r.by)}</small></div>${pill(r.status, r.status === 'open' ? 'warn' : 'ok')}</div>`).join('')}</div></div>`;
}
function adminOverviewCharts() {
  const roles = {}; adminUsers().forEach(u => roles[u.role] = (roles[u.role] || 0) + 1);
  drawChart('chVisits', 'line', lineData(lastDays(30), 'Visits', series(30, 1800, 500, 3)));
  drawChart('chRoles', 'doughnut', donutData(Object.keys(roles), Object.values(roles)));
  const cats = adminCategories(); drawChart('chCats', 'bar', {labels: cats.map(c => c.name), datasets: [{label: 'Articles', data: cats.map(c => c.count), backgroundColor: PALETTE[0], borderRadius: 6}]}, {indexAxis: 'y'});
}

function adminUsersSection() {
  const f = FILTERS.users;
  return `<div class="panel"><div class="panel-head"><h2>User management</h2>${pill(plural(adminUsers().length, 'user', 'users'))}</div>
    <div class="tools"><label class="visually-hidden" for="fUser">Search users</label><input class="bs-input grow" id="fUser" type="search" placeholder="Search by name or email" data-filter="q" value="${esc(f.q)}">
      <select class="bs-input" data-filter="role" aria-label="Filter by role">${['all', 'Reader', 'Author', 'Admin'].map(r => `<option value="${r}" ${f.role === r ? 'selected' : ''}>${r === 'all' ? 'All roles' : r}</option>`).join('')}</select>
      <select class="bs-input" data-filter="status" aria-label="Filter by status">${['all', 'Active', 'Suspended'].map(r => `<option value="${r}" ${f.status === r ? 'selected' : ''}>${r === 'all' ? 'All statuses' : r}</option>`).join('')}</select></div>
    <div id="tableArea">${adminUsersTable()}</div></div>`;
}
function adminUsersTable() {
  const f = FILTERS.users, q = f.q.trim().toLowerCase();
  const rows = adminUsers().filter(u => (f.role === 'all' || u.role === f.role) && (f.status === 'all' || (u.status || 'Active') === f.status) && (!q || (u.name + u.email).toLowerCase().includes(q))).map(u => [
    `<div class="person">${dAvatar(u.name)}<div><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div></div>`,
    `<select data-act="setRole" data-id="${u.id}" aria-label="Role for ${esc(u.name)}">${['Reader', 'Author', 'Admin'].map(r => `<option ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select>`,
    formatDate(u.joined), pill(u.status || 'Active', (u.status || 'Active') === 'Active' ? 'ok' : 'bad'),
    `<div class="acts">${abtn((u.status || 'Active') === 'Active' ? 'Suspend' : 'Activate', 'toggleUser', u.id)}${abtn('Remove', 'removeUser', u.id, 'danger')}</div>`]);
  return dtable(['User', 'Role', 'Joined', 'Status', ''], rows);
}
function adminBlogsSection() {
  const f = FILTERS.blogs;
  return `<div class="panel"><div class="panel-head"><h2>Article management</h2>${pill(plural(adminBlogs().length, 'article', 'articles'))}</div>
    <div class="tools"><label class="visually-hidden" for="fBlog">Search articles</label><input class="bs-input grow" id="fBlog" type="search" placeholder="Search by title, author or category" data-filter="q" value="${esc(f.q)}">
      <select class="bs-input" data-filter="status" aria-label="Filter by status">${[['all', 'All articles'], ['published', 'Visible'], ['hidden', 'Hidden'], ['featured', 'Featured']].map(([v, l]) => `<option value="${v}" ${f.status === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div id="tableArea">${adminBlogsTable()}</div></div>`;
}
function adminBlogsTable() {
  const f = FILTERS.blogs, q = f.q.trim().toLowerCase();
  const rows = adminBlogs().filter(b => (f.status === 'all' || (f.status === 'hidden' ? b.hidden : f.status === 'featured' ? b.featured : !b.hidden)) && (!q || (b.title + b.author + b.category).toLowerCase().includes(q))).map(b => [
    (b.local ? `<b>${esc(b.title)}</b>` : `<a href="blog-details.html?id=${b.id}">${esc(b.title)}</a>`) + (b.featured ? ' ' + pill('Featured', 'warn') : ''),
    esc(b.author), esc(b.category), formatDate(b.date), `<span class="num">${num(b.views)}</span>`, pill(b.hidden ? 'Hidden' : 'Visible', b.hidden ? 'bad' : 'ok'),
    `<div class="acts">${abtn(b.featured ? 'Unfeature' : 'Feature', 'toggleFeature', b.id)}${abtn(b.hidden ? 'Show' : 'Hide', 'toggleHide', b.id)}${abtn('Remove', 'removeBlog', b.id, 'danger')}</div>`]);
  return dtable(['Title', 'Author', 'Category', 'Date', 'Views', 'Status', ''], rows);
}
function adminCategoriesSection() {
  const rows = adminCategories().map(c => [`<b>${esc(c.name)}</b>${c.custom ? ' ' + pill('New', 'ok') : ''}`, esc(c.desc || '-'), `<span class="num">${c.count}</span>`,
    `<div class="acts">${abtn('Rename', 'renameCat', c.slug)}${abtn('Delete', 'deleteCat', c.slug, 'danger')}</div>`]);
  return `<div class="panel"><div class="panel-head"><h2>Add a category</h2></div>
      <form id="catForm" data-form="category" class="tools" novalidate><label class="visually-hidden" for="catName">Category name</label><input class="bs-input" id="catName" placeholder="Category name" maxlength="30">
        <label class="visually-hidden" for="catDesc">Short description</label><input class="bs-input grow" id="catDesc" placeholder="Short description (optional)" maxlength="100"><button class="bs-btn bs-btn-primary bs-btn-sm" type="submit">Add category</button></form>
      <div class="bs-error" id="catNameErr" aria-live="polite"></div></div>
    <div class="panel"><div class="panel-head"><h2>${plural(rows.length, 'category', 'categories')}</h2></div>${dtable(['Name', 'Description', 'Articles', ''], rows)}
      <p class="sample-note mt-3 mb-0"><i class="fa-solid fa-flask"></i>A category with articles cannot be deleted. Changes here affect this admin demo only.</p></div>`;
}
function adminCommentsSection() {
  const view = FILTERS.comments.view, all = adminComments();
  const tab = (v, l, n) => `<button type="button" class="bs-chip ${view === v ? 'active' : ''}" data-filter="view" data-value="${v}" aria-pressed="${view === v}">${l} <span class="chip-count">${n}</span></button>`;
  return `<div class="panel"><div class="panel-head"><h2>Comment management</h2></div>
    <div class="tools">${tab('all', 'All', all.length)}${tab('flagged', 'Flagged', all.filter(c => c.status === 'flagged').length)}${tab('removed', 'Removed', all.filter(c => c.status === 'removed').length)}</div>
    <div id="tableArea">${adminCommentsTable()}</div></div>`;
}
function adminCommentsTable() {
  const view = FILTERS.comments.view;
  const rows = adminComments().filter(c => view === 'all' || c.status === view).map(c => [`<b>${esc(c.user)}</b><br><small class="text-muted">${esc(c.text)}</small>`,
    `<a href="blog-details.html?id=${c.aid}">${esc(_t(c.aid))}</a>`, formatDate(c.date), pill(c.status, c.status === 'approved' ? 'ok' : c.status === 'flagged' ? 'warn' : 'bad'),
    `<div class="acts">${c.status !== 'approved' && c.status !== 'removed' ? abtn('Approve', 'approveComment', c.id) : ''}${c.status === 'removed' ? abtn('Restore', 'approveComment', c.id) : abtn('Remove', 'removeComment', c.id, 'danger')}</div>`]);
  return dtable(['Comment', 'Article', 'Date', 'Status', ''], rows);
}
function adminReportsSection() {
  const view = FILTERS.reports.view, all = adminReports();
  const tab = (v, l, n) => `<button type="button" class="bs-chip ${view === v ? 'active' : ''}" data-filter="view" data-value="${v}" aria-pressed="${view === v}">${l} <span class="chip-count">${n}</span></button>`;
  return `<div class="panel"><div class="panel-head"><h2>Report management</h2></div>
    <div class="tools">${tab('open', 'Open', all.filter(r => r.status === 'open').length)}${tab('resolved', 'Resolved', all.filter(r => r.status === 'resolved').length)}${tab('dismissed', 'Dismissed', all.filter(r => r.status === 'dismissed').length)}${tab('all', 'All', all.length)}</div>
    <div id="tableArea">${adminReportsTable()}</div></div>`;
}
function adminReportsTable() {
  const view = FILTERS.reports.view;
  const rows = adminReports().filter(r => view === 'all' || r.status === view).map(r => [pill(r.type), esc(r.label), esc(r.reason), esc(r.by), formatDate(r.date), pill(r.status, r.status === 'open' ? 'warn' : r.status === 'resolved' ? 'ok' : ''),
    `<div class="acts">${r.status === 'open' ? abtn('Resolve', 'resolveReport', r.id, 'solid') + abtn('Dismiss', 'dismissReport', r.id) : abtn('Reopen', 'reopenReport', r.id)}</div>`]);
  return dtable(['Type', 'Item', 'Reason', 'Reported by', 'Date', 'Status', ''], rows, 'No reports in this view.');
}
function adminNewsletterSection() {
  const st = adminState();
  return `<div class="grid-2 even"><div class="panel"><div class="panel-head"><h2>Write a newsletter</h2></div>
      <form id="campaignForm" data-form="campaign" novalidate>
        <div class="d-field mb-2"><label class="bs-label" for="cmpSubject">Subject</label><input class="bs-input" id="cmpSubject" maxlength="100" placeholder="This week on BlogSphere"><div class="bs-error" id="cmpSubjectErr"></div></div>
        <div class="d-field mb-2"><label class="bs-label" for="cmpBody">Message</label><textarea class="bs-input" id="cmpBody" rows="5" maxlength="2000" placeholder="Write the newsletter text"></textarea><div class="bs-error" id="cmpBodyErr"></div></div>
        <button class="bs-btn bs-btn-primary" type="submit"><i class="fa-regular fa-paper-plane"></i> Send to ${num(subscribers().length)} subscribers (demo)</button></form></div>
    <div class="panel"><div class="panel-head"><h2>Sent newsletters</h2></div>
      ${st.campaigns.length ? dtable(['Subject', 'Sent', 'Recipients'], st.campaigns.slice().reverse().map(c => [esc(c.subject), since(c.ts), `<span class="num">${num(c.recipients)}</span>`])) : emptyBox('fa-regular fa-envelope-open', 'Nothing sent yet', 'Newsletters you send in this demo are listed here. Nothing is really emailed.')}</div></div>
    <div class="panel"><div class="panel-head"><h2>Subscribers</h2><button type="button" class="bs-btn bs-btn-outline bs-btn-sm" data-act="exportSubs"><i class="fa-solid fa-file-arrow-down"></i> Export CSV</button></div>
      <div class="tools"><label class="visually-hidden" for="fSub">Search subscribers</label><input class="bs-input grow" id="fSub" type="search" placeholder="Search by email" data-filter="q" value="${esc(FILTERS.newsletter.q)}"></div>
      <div id="tableArea">${adminSubsTable()}</div></div>`;
}
function adminSubsTable() {
  const q = FILTERS.newsletter.q.trim().toLowerCase();
  return dtable(['Email', 'Source', ''], subscribers().filter(s => !q || s.email.toLowerCase().includes(q)).map(s => [esc(s.email), pill(s.source, s.source === 'Sample' ? '' : 'ok'), `<div class="acts">${abtn('Remove', 'removeSub', s.email, 'danger')}</div>`]));
}
function adminAnalytics() {
  return `<div class="stat-grid">${statCard('fa-regular fa-eye', num(127430), 'Page views (30 days)')}${statCard('fa-solid fa-user', num(48210), 'Unique visitors')}${statCard('fa-regular fa-clock', '4 min 12 s', 'Average reading time')}${statCard('fa-solid fa-arrow-right-from-bracket', '38%', 'Bounce rate')}</div>
  <p class="sample-note"><i class="fa-solid fa-flask"></i>All analytics here are sample data.</p>
  <div class="grid-2">${chartBox('chTraffic', 'Visits and new users, last 30 days')}${chartBox('chDevices', 'Devices')}</div>
  <div class="grid-2 even">${chartBox('chTop', 'Top articles by views')}${chartBox('chRef', 'Where visitors come from')}</div>`;
}
function adminAnalyticsCharts() {
  drawChart('chTraffic', 'line', {labels: lastDays(30), datasets: [{label: 'Visits', data: series(30, 1800, 500, 3), borderColor: PALETTE[0], backgroundColor: 'rgba(11,133,117,.12)', fill: true, tension: .35, pointRadius: 0, borderWidth: 2.5}, {label: 'New users', data: series(30, 90, 30, 11), borderColor: PALETTE[1], tension: .35, pointRadius: 0, borderWidth: 2.5}]});
  drawChart('chDevices', 'doughnut', donutData(['Mobile', 'Desktop', 'Tablet'], [58, 34, 8]));
  const top = ARTICLES.slice().sort((a, b) => b.views - a.views).slice(0, 7), short = t => t.length > 30 ? t.slice(0, 29) + '…' : t;
  drawChart('chTop', 'bar', {labels: top.map(a => short(a.title)), datasets: [{label: 'Views', data: top.map(a => a.views), backgroundColor: PALETTE[0], borderRadius: 6}]}, {indexAxis: 'y'});
  drawChart('chRef', 'bar', {labels: ['Search', 'Direct', 'Social', 'Email', 'Other'], datasets: [{label: 'Share of visits (%)', data: [46, 28, 17, 6, 3], backgroundColor: PALETTE.slice(0, 5), borderRadius: 6}]});
}
