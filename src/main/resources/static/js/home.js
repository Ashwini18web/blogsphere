/* =====================================================================
   BlogSphere home.js  (homepage only)
   Uses from main.js: ARTICLES, AUTHORS, CATEGORIES, articleCard, getAuthor,
                      esc, formatDate, formatNumber, Store, showToast
   Sections: hero search | featured | trending | categories | latest
             | authors (follow) | stats counters | newsletter
   ===================================================================== */

/* A simple popularity score used to rank trending articles */
const trendScore = a => a.views / 100 + a.likes * 2 + a.comments * 3;

/* ---------- Hero search: stop empty searches ---------- */
function initHeroSearch() {
  const form = document.getElementById('heroSearch');
  if (!form) return;
  form.addEventListener('submit', e => {
    const q = document.getElementById('heroQuery').value.trim();
    if (!q) { e.preventDefault(); showToast('Type a word to search for articles', 'error'); }
  });
}

/* ---------- Featured: one large article plus two smaller ones ---------- */
function renderFeatured() {
  const box = document.getElementById('featuredGrid');
  const picks = ARTICLES.filter(a => a.featured).sort((a, b) => b.views - a.views).slice(0, 3);
  const [big, ...small] = picks;
  const au = getAuthor(big.authorId);
  box.innerHTML = `
    <div class="col-lg-7 reveal">
      <a class="feature-lg" href="blog-details.html?id=${big.id}">
        <img src="${big.image}" alt="">
        <div class="feature-lg__text">
          <span class="bs-badge bs-badge--solid">${esc(big.category)}</span>
          <h3>${esc(big.title)}</h3>
          <p>${esc(big.excerpt)}</p>
          <div class="feature-meta">${esc(au.name)} &middot; ${formatDate(big.date)} &middot; ${big.readTime} min read</div>
        </div>
      </a>
    </div>
    <div class="col-lg-5 reveal d-flex flex-column gap-4">
      ${small.map(a => `
        <a class="feature-sm" href="blog-details.html?id=${a.id}">
          <img src="${a.image}" alt="">
          <div class="feature-sm__body">
            <span class="bs-badge align-self-start">${esc(a.category)}</span>
            <h3>${esc(a.title)}</h3>
            <div class="feature-meta">${esc(getAuthor(a.authorId).name)} &middot; ${a.readTime} min read</div>
          </div>
        </a>`).join('')}
    </div>`;
}

/* ---------- Trending: top 5 by score, with rank numbers ---------- */
function renderTrending() {
  const top = ARTICLES.slice().sort((a, b) => trendScore(b) - trendScore(a)).slice(0, 5);
  document.getElementById('trendList').innerHTML = top.map((a, i) => `
    <a class="trend-item reveal" href="blog-details.html?id=${a.id}">
      <span class="trend-rank">${i + 1}</span>
      <img src="${a.image}" alt="">
      <div>
        <h3>${esc(a.title)}</h3>
        <div class="trend-stats">
          <span>${esc(getAuthor(a.authorId).name)}</span>
          <span><i class="fa-regular fa-eye"></i> ${formatNumber(a.views)}</span>
          <span><i class="fa-regular fa-heart"></i> ${formatNumber(a.likes)}</span>
        </div>
      </div>
    </a>`).join('');

  /* Hot topics: the most used tags across all sample articles */
  const counts = {};
  ARTICLES.forEach(a => a.tags.forEach(t => counts[t] = (counts[t] || 0) + 1));
  const tags = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 12);
  document.getElementById('topicCloud').innerHTML = tags.map(t => `<a href="explore.html?q=${encodeURIComponent(t)}">#${esc(t)}</a>`).join('');
}

/* ---------- Categories: 8 biggest categories ---------- */
function renderCategories() {
  const top = CATEGORIES.slice().sort((a, b) => b.count - a.count).slice(0, 8);
  document.getElementById('categoryGrid').innerHTML = top.map(c => `
    <div class="col-sm-6 col-lg-3 reveal">
      <a class="cat-tile" href="explore.html?category=${c.slug}">
        <span class="cat-icon"><i class="fa-solid ${c.icon}"></i></span>
        <span><h3>${esc(c.name)}</h3><small>${c.count} articles</small></span>
      </a>
    </div>`).join('');
}

/* ---------- Latest: 6 newest articles ---------- */
function renderLatest() {
  const latest = ARTICLES.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6);
  document.getElementById('latestGrid').innerHTML = latest.map(a => `<div class="col-md-6 col-lg-4 reveal">${articleCard(a)}</div>`).join('');
}

/* ---------- Authors: top 4 by followers, with a working Follow button ---------- */
function renderAuthors() {
  const following = Store.get('following', []);
  const top = AUTHORS.slice().sort((a, b) => b.followers - a.followers).slice(0, 4);
  document.getElementById('authorGrid').innerHTML = top.map(a => {
    const on = following.includes(a.id);
    return `
    <div class="col-sm-6 col-lg-3 reveal">
      <div class="author-card">
        <img src="${a.avatar}" alt="${esc(a.name)}">
        <h3>${esc(a.name)}</h3>
        <div class="author-role">${esc(a.role)}</div>
        <p>${esc(a.bio)}</p>
        <div class="author-stats">
          <span><b data-followers="${a.id}">${formatNumber(a.followers + (on ? 1 : 0))}</b>followers</span>
          <span><b>${a.articles}</b>articles</span>
        </div>
        <div class="author-actions">
          <a class="bs-btn bs-btn-outline bs-btn-sm" href="author-profile.html?id=${a.id}">Profile</a>
          <button class="bs-btn bs-btn-primary bs-btn-sm follow-btn ${on ? 'following' : ''}" data-author="${a.id}" aria-pressed="${on}">${on ? 'Following' : 'Follow'}</button>
        </div>
      </div>
    </div>`;
  }).join('');

  /* One click handler for all Follow buttons (event delegation) */
  document.getElementById('authorGrid').addEventListener('click', e => {
    const btn = e.target.closest('.follow-btn');
    if (!btn) return;
    const id = Number(btn.dataset.author), author = getAuthor(id);
    let list = Store.get('following', []);
    const nowFollowing = !list.includes(id);
    list = nowFollowing ? [...list, id] : list.filter(x => x !== id);
    Store.set('following', list);
    btn.classList.toggle('following', nowFollowing);
    btn.setAttribute('aria-pressed', nowFollowing);
    btn.textContent = nowFollowing ? 'Following' : 'Follow';
    document.querySelector(`[data-followers="${id}"]`).textContent = formatNumber(author.followers + (nowFollowing ? 1 : 0));
    showToast(nowFollowing ? `You are now following ${author.name}` : `You unfollowed ${author.name}`, nowFollowing ? 'success' : 'info');
  });
}

/* ---------- Stats: numbers count up when the band scrolls into view ---------- */
function initStats() {
  const nums = document.querySelectorAll('.stat-num');
  const run = el => {
    const target = Number(el.dataset.count), start = performance.now(), dur = 1600;
    const step = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!('IntersectionObserver' in window)) { nums.forEach(n => n.textContent = Number(n.dataset.count).toLocaleString('en-IN')); return; }
  const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), {threshold: .4});
  nums.forEach(n => io.observe(n));
}

/* ---------- Newsletter: frontend validation only (nothing is sent anywhere) ---------- */
function initNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;
  const input = document.getElementById('newsEmail'), error = document.getElementById('newsError');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      input.classList.add('invalid'); error.textContent = 'Please enter a valid email address.'; input.focus(); return;
    }
    input.classList.remove('invalid'); error.textContent = '';
    const list = Store.get('newsletter', []);
    if (list.includes(email.toLowerCase())) { showToast('You are already subscribed', 'info'); return; }
    Store.set('newsletter', [...list, email.toLowerCase()]);
    form.reset();
    showToast('Thanks for subscribing to BlogSphere!', 'success');
  });
  input.addEventListener('input', () => { input.classList.remove('invalid'); error.textContent = ''; });
}

/* ---------- Start-up. main.js already registered its own DOMContentLoaded handler, which
   runs first (header, footer, reveal). We render the sections right after it. ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initHeroSearch(); renderFeatured(); renderTrending(); renderCategories();
  renderLatest(); renderAuthors(); initStats(); initNewsletter();
  /* The .reveal elements were created just now, so start the scroll animation for them */
  initReveal();
});
