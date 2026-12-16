/* =====================================================================
   BlogSphere blog.js
   Runs on trending.html AND blog-details.html (each part starts only if its
   page elements exist).  Needs main.js (data + helpers); blog-details.html
   also loads article-content.js first.
   PART 1: Trending page      PART 2: Blog details page
   Likes, bookmarks, follows and comments are saved in this browser only (frontend demo).
   ===================================================================== */
const el = id => document.getElementById(id);
const popularity = a => a.views / 100 + a.likes * 2 + a.comments * 3;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const num = n => n.toLocaleString('en-IN');

/* ---------------------------------------------------------------------
   PART 1: TRENDING PAGE
   --------------------------------------------------------------------- */
const RANKINGS = {
  trending:  {note: 'Ranked by a popularity score that combines views, likes and comments.', value: popularity, text: v => `${Math.round(v)} points`},
  viewed:    {note: 'The articles that have been opened the most.', value: a => a.views, text: v => `${num(v)} views`},
  liked:     {note: 'The articles readers hit the like button on most.', value: a => a.likes, text: v => `${num(v)} likes`},
  discussed: {note: 'The articles that started the most conversations.', value: a => a.comments, text: v => `${num(v)} comments`}
};
let activeRank = 'trending';

function rankRow(a, i, rank, max) {
  const au = getAuthor(a.authorId), v = rank.value(a), pct = Math.max(6, Math.round(v / max * 100));
  const hot = key => activeRank === key ? ' hot' : '';
  return `
  <article class="rank-row">
    <span class="rank-badge rank-${i + 1}" aria-label="Rank ${i + 1}">${i + 1}</span>
    <a class="rank-thumb" href="blog-details.html?id=${a.id}" tabindex="-1" aria-hidden="true"><img src="${a.image}" alt="" loading="lazy"></a>
    <div class="rank-main">
      <div class="rank-meta"><span class="bs-badge">${esc(a.category)}</span><span>${esc(au.name)} &middot; ${formatDate(a.date)} &middot; ${a.readTime} min read</span></div>
      <h3><a href="blog-details.html?id=${a.id}">${esc(a.title)}</a></h3>
      <p>${esc(a.excerpt)}</p>
      <div class="rank-metric"><div class="metric-bar" aria-hidden="true"><span style="width:${pct}%"></span></div><b>${rank.text(v)}</b></div>
      <div class="rank-stats">
        <span class="${hot('viewed')}"><i class="fa-regular fa-eye"></i> ${formatNumber(a.views)}</span>
        <span class="${hot('liked')}"><i class="fa-regular fa-heart"></i> ${formatNumber(a.likes)}</span>
        <span class="${hot('discussed')}"><i class="fa-regular fa-comment"></i> ${a.comments}</span>
      </div>
    </div>
  </article>`;
}

function renderRanking() {
  const rank = RANKINGS[activeRank];
  const list = ARTICLES.slice().sort((a, b) => rank.value(b) - rank.value(a)).slice(0, 10);
  el('rankList').innerHTML = list.map((a, i) => rankRow(a, i, rank, rank.value(list[0]))).join('');
  el('rankNote').textContent = rank.note;
  document.querySelectorAll('#rankTabs [data-rank]').forEach(b => {
    const on = b.dataset.rank === activeRank;
    b.classList.toggle('active', on); b.setAttribute('aria-pressed', on);
  });
}

function initTrendingPage() {
  if (!el('rankList')) return;
  const sum = key => ARTICLES.reduce((n, a) => n + a[key], 0);
  el('trendStats').innerHTML = [['fa-eye', formatNumber(sum('views')), 'total reads'], ['fa-heart', formatNumber(sum('likes')), 'likes'], ['fa-comments', formatNumber(sum('comments')), 'comments']]
    .map(([icon, n, label]) => `<span><i class="fa-regular ${icon}"></i><b>${n}</b> ${label}</span>`).join('');
  el('rankTabs').addEventListener('click', e => {
    const b = e.target.closest('[data-rank]'); if (!b) return;
    activeRank = b.dataset.rank; renderRanking();
  });
  el('featuredGrid').innerHTML = ARTICLES.filter(a => a.featured).map(a => `<div class="col-md-6 col-xl-3">${articleCard(a)}</div>`).join('');
  renderRanking();
}

/* ---------------------------------------------------------------------
   PART 2: BLOG DETAILS PAGE
   --------------------------------------------------------------------- */
const FONT_SIZES = [0.95, 1.05, 1.15, 1.3, 1.45];     // rem, index 2 is the default
const SAMPLE_COMMENTS = [
  {name: 'Riya Patil', text: 'Clear and practical. I tried this today and it worked for me.', ago: '2 days ago'},
  {name: 'Kunal Mehta', text: 'Great explanation. The examples made it easy to follow.', ago: '3 days ago'},
  {name: 'Isha Verma', text: 'Bookmarked. I will share this with my study group.', ago: '5 days ago'},
  {name: 'Aditya Jain', text: 'I would love a follow-up article going deeper into this topic.', ago: '1 week ago'},
  {name: 'Neha Kulkarni', text: 'This is exactly what I was looking for. Thank you for writing it.', ago: '1 week ago'},
  {name: 'Sameer Shah', text: 'Short, honest and useful. More articles like this please.', ago: '2 weeks ago'}
];

/* Turns the content blocks of an article into HTML. Every heading gets an id (sec-1, sec-2...) for the table of contents */
function renderBlocks(blocks, id) {
  if (blocks[0] && blocks[0][0] === 'html') return blocks[0][1];   // article written on the site (already cleaned by the server)
  let n = 0;
  const parts = blocks.map(([type, a, b]) => {
    if (type === 'h') { n++; return `<h2 id="sec-${n}">${esc(a)}</h2>`; }
    if (type === 'list') return `<ul>${a.map(li => `<li>${esc(li)}</li>`).join('')}</ul>`;
    if (type === 'ol') return `<ol>${a.map(li => `<li>${esc(li)}</li>`).join('')}</ol>`;
    if (type === 'takeaways') return `<aside class="takeaways"><h3><i class="fa-solid fa-circle-check"></i> Key takeaways</h3><ul>${a.map(li => `<li>${esc(li)}</li>`).join('')}</ul></aside>`;
    if (type === 'quote') return `<blockquote>${esc(a)}</blockquote>`;
    if (type === 'tip') return `<div class="callout"><i class="fa-solid fa-lightbulb"></i><p>${esc(a)}</p></div>`;
    if (type === 'code') return `<div class="code-box"><span>${esc(a)}</span><pre><code>${esc(b)}</code></pre></div>`;
    return `<p>${esc(a)}</p>`;
  });
  /* Real photo after the first paragraph (data comes from article-content.js) */
  const photo = (typeof ARTICLE_PHOTOS !== 'undefined') && ARTICLE_PHOTOS[id];
  const first = blocks.findIndex(b => b[0] === 'p');
  if (photo && first >= 0) {
    const src = USE_LOCAL_PHOTOS ? '' : photoUrl(photo[0], id * 7 + 103, 900, 506);
    if (src) parts.splice(first + 1, 0, `<figure class="article-figure"><img src="${src}" alt="Photo related to ${esc(photo[1])}" loading="lazy"><figcaption>Related photo: ${esc(photo[1])}</figcaption></figure>`);
  }
  return parts.join('');
}

function timeAgo(ts) {
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return m + ' min ago';
  const h = Math.floor(m / 60);
  return h < 24 ? h + ' h ago' : formatDate(ts);
}

/* Comments for one article = a few sample comments + the ones written in this browser */
const myComments = id => (Store.get('comments', {})[id] || []);
function commentHtml(c, mine, idx) {
  return `<li class="comment">
    <span class="avatar-sm" style="background:hsl(${(c.name.length * 47) % 360},45%,38%)">${esc(c.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase())}</span>
    <div class="comment-body">
      <div class="comment-head"><b>${esc(c.name)}</b><small>${c.ago || timeAgo(c.ts)}</small>${mine ? `<button type="button" class="comment-del" data-del="${idx}" aria-label="Delete your comment"><i class="fa-regular fa-trash-can"></i></button>` : ''}</div>
      <p>${esc(c.text)}</p>
    </div></li>`;
}
function renderComments(a) {
  if (a.server) {
    const list = loadServerComments(a.dbId);
    el('commentList').innerHTML = list.map(c => commentHtml(c, false)).join('') || '<li class="text-muted">No comments yet. Be the first.</li>';
    el('commentTotal').textContent = list.length;
    return;
  }
  const mine = myComments(a.id).map((c, i) => commentHtml(c, true, i)).reverse().join('');
  const sample = Array.from({length: 3}, (_, i) => SAMPLE_COMMENTS[(a.id + i) % SAMPLE_COMMENTS.length]).map(c => commentHtml(c, false)).join('');
  el('commentList').innerHTML = mine + sample;
  el('commentTotal').textContent = a.comments + myComments(a.id).length;
}

/* Related: same category first, then shared tags, then most popular */
function relatedArticles(a, n = 3) {
  const rest = ARTICLES.filter(x => x.id !== a.id);
  const rel = x => (x.category === a.category ? 10 : 0) + x.tags.filter(t => a.tags.includes(t)).length * 3;
  return rest.sort((x, y) => rel(y) - rel(x) || popularity(y) - popularity(x)).slice(0, n);
}

function notFound() {
  document.title = 'Article not found | BlogSphere';
  el('articleRoot').innerHTML = `<div class="container"><div class="empty-nf">
    <span class="nf-icon"><i class="fa-solid fa-file-circle-question"></i></span>
    <h1>Article not found</h1><p>This article does not exist or the link is incomplete. Try browsing all articles instead.</p>
    <a class="bs-btn bs-btn-primary" href="explore.html">Explore articles</a></div></div>`;
}

function renderArticle(a) {
  const au = getAuthor(a.authorId), cat = CATEGORIES.find(c => c.name === a.category);
  const hasText = a.server || (typeof ARTICLE_CONTENT !== 'undefined' && ARTICLE_CONTENT[a.id]);
  if (!hasText) console.warn('BlogSphere: js/article-content.js was not loaded. Check that the file is inside the js folder.');
  const blocks = a.server ? serverBlocks(a) : hasText ? ARTICLE_CONTENT[a.id]
    : [['p', a.excerpt], ['tip', 'The full article text could not be loaded. Make sure js/article-content.js is inside your js folder, then refresh with Ctrl + F5.']];
  const heads = blocks.filter(b => b[0] === 'h').map(b => b[1]);
  const toc = heads.map((t, i) => `<li><a href="#sec-${i + 1}" data-toc="${i + 1}">${esc(t)}</a></li>`).join('');
  const liked = Store.get('likes', []).includes(a.id), saved = Store.get('bookmarks', []).includes(a.id);
  const following = au.server ? !!au.followedByMe : Store.get('following', []).includes(au.id);
  const url = encodeURIComponent(location.href.split('#')[0]), title = encodeURIComponent(a.title);
  const sorted = ARTICLES.slice().sort((x, y) => new Date(x.date) - new Date(y.date)), pos = sorted.findIndex(x => x.id === a.id);
  const prev = sorted[pos - 1], next = sorted[pos + 1];
  const pn = (x, label, icon, cls) => x ? `<a class="pn-card ${cls}" href="blog-details.html?id=${x.id}"><small>${icon ? '<i class="fa-solid fa-arrow-left"></i> ' : ''}${label}${icon ? '' : ' <i class="fa-solid fa-arrow-right"></i>'}</small><span>${esc(x.title)}</span></a>` : '<span></span>';

  document.title = `${a.title} | BlogSphere`;
  el('articleRoot').innerHTML = `
  <div class="container">
    <header class="article-head">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <a href="explore.html">Explore</a> / <a href="explore.html?category=${cat.slug}">${esc(a.category)}</a></nav>
      <a class="bs-badge" href="explore.html?category=${cat.slug}">${esc(a.category)}</a>
      <h1>${esc(a.title)}</h1>
      <p class="article-lead">${esc(a.excerpt)}</p>
      <div class="byline">
        <img src="${au.avatar}" alt="">
        <div><a href="author-profile.html?id=${au.id}"><b>${esc(au.name)}</b></a><small>${esc(au.role)}</small></div>
        <div class="byline-meta"><span><i class="fa-regular fa-calendar"></i> ${formatDate(a.date)}</span><span><i class="fa-regular fa-clock"></i> ${a.readTime} min read</span><span><i class="fa-regular fa-eye"></i> ${num(a.views)} views</span></div>
      </div>
    </header>
    <figure class="article-cover"><img src="${a.image}" alt="Cover photo for ${esc(a.title)}">${a.image.startsWith('http') ? '<figcaption class="photo-credit">Photos on this page come from Flickr (Creative Commons) through LoremFlickr. Use your own photos for a public website.</figcaption>' : ''}</figure>

    <div class="article-actions">
      <div class="action-group">
        <button type="button" class="act-btn ${liked ? 'on' : ''}" id="likeBtn" aria-pressed="${liked}"><i class="${liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i> <span id="likeCount">${num(a.likes + (liked ? 1 : 0))}</span></button>
        <button type="button" class="act-btn ${saved ? 'on' : ''}" id="bookmarkBtn" aria-pressed="${saved}"><i class="${saved ? 'fa-solid' : 'fa-regular'} fa-bookmark"></i> <span>${saved ? 'Saved' : 'Save'}</span></button>
      </div>
      <div class="action-group" aria-label="Share this article">
        <a class="share-btn" target="_blank" rel="noopener" aria-label="Share on X" href="https://twitter.com/intent/tweet?url=${url}&text=${title}"><i class="fa-brands fa-x-twitter"></i></a>
        <a class="share-btn" target="_blank" rel="noopener" aria-label="Share on LinkedIn" href="https://www.linkedin.com/sharing/share-offsite/?url=${url}"><i class="fa-brands fa-linkedin-in"></i></a>
        <a class="share-btn" target="_blank" rel="noopener" aria-label="Share on WhatsApp" href="https://wa.me/?text=${title}%20${url}"><i class="fa-brands fa-whatsapp"></i></a>
        <a class="share-btn" target="_blank" rel="noopener" aria-label="Share on Facebook" href="https://www.facebook.com/sharer/sharer.php?u=${url}"><i class="fa-brands fa-facebook-f"></i></a>
        <button type="button" class="share-btn" id="copyBtn" aria-label="Copy link"><i class="fa-solid fa-link"></i></button>
      </div>
      <div class="action-group font-ctrl" role="group" aria-label="Text size">
        <button type="button" id="fontDown" aria-label="Smaller text">A-</button><button type="button" id="fontReset" aria-label="Default text size">A</button><button type="button" id="fontUp" aria-label="Larger text">A+</button>
      </div>
    </div>

    <div class="row g-5">
      <div class="col-lg-8">
        <details class="toc-mobile d-lg-none"><summary><i class="fa-solid fa-list-ul"></i> In this article</summary><ol class="toc-list">${toc}</ol></details>
        <article class="article-body" id="articleBody">${renderBlocks(blocks, a.id)}</article>

        <div class="article-tags"><span>Tags:</span>${a.tags.map(t => `<a href="explore.html?q=${encodeURIComponent(t)}">#${esc(t)}</a>`).join('')}</div>

        <nav class="prevnext" aria-label="More articles">${pn(prev, 'Previous article', true, 'pn-prev')}${pn(next, 'Next article', false, 'pn-next')}</nav>

        <section class="comments" aria-labelledby="commentsTitle">
          <h2 id="commentsTitle">Comments (<span id="commentTotal">0</span>)</h2>
          <form id="commentForm" novalidate>
            <label class="bs-label" for="cName">Your name</label>
            <input class="bs-input" id="cName" maxlength="40" autocomplete="name" placeholder="For example, Riya Patil" value="${esc(Store.get('commenter', ''))}">
            <label class="bs-label mt-3" for="cText">Your comment</label>
            <textarea class="bs-input" id="cText" rows="4" maxlength="500" placeholder="Share your thoughts about this article"></textarea>
            <div class="comment-foot"><small><span id="cCount">0</span>/500 &middot; ${a.server ? 'Saved on the server' : 'Demo only: comments stay in this browser'}</small><button class="bs-btn bs-btn-primary" type="submit">Post comment</button></div>
            <div class="bs-error" id="cError" aria-live="polite"></div>
          </form>
          <ul class="comment-list" id="commentList"></ul>
        </section>
      </div>

      <aside class="col-lg-4">
        <div class="side-sticky">
          <div class="side-card d-none d-lg-block"><h3>In this article</h3><ol class="toc-list" id="tocList">${toc}</ol></div>
          <div class="side-card author-card-side">
            <img src="${au.avatar}" alt="${esc(au.name)}">
            <h3>${esc(au.name)}</h3><div class="author-role">${esc(au.role)}</div>
            <p>${esc(au.bio)}</p>
            <div class="author-stats"><span><b id="folCount">${formatNumber(au.followers + (au.server ? 0 : following ? 1 : 0))}</b>followers</span><span><b>${au.articles}</b>articles</span></div>
            <div class="author-actions">
              <a class="bs-btn bs-btn-outline bs-btn-sm" href="author-profile.html?id=${au.id}">Profile</a>
              <button type="button" class="bs-btn bs-btn-primary bs-btn-sm ${following ? 'following' : ''}" id="followBtn" aria-pressed="${following}">${following ? 'Following' : 'Follow'}</button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>

  <section class="section section-alt related">
    <div class="container">
      <div class="section-head"><span class="eyebrow">Keep reading</span><h2>Related Articles</h2></div>
      <div class="row g-4">${relatedArticles(a).map(r => `<div class="col-md-6 col-lg-4">${articleCard(r)}</div>`).join('')}</div>
    </div>
  </section>`;

  /* If a photo inside the article cannot load, remove its frame instead of showing a broken image */
  el('articleBody').querySelectorAll('.article-figure img').forEach(img => img.addEventListener('error', () => img.closest('figure').remove()));
  renderComments(a);
  bindArticleActions(a, au);
  initReadingTools(heads.length);
}

/* Like, bookmark, copy link, follow, comments */
function bindArticleActions(a, au) {
  el('likeBtn').addEventListener('click', () => {
    let list = Store.get('likes', []); const on = !list.includes(a.id);
    list = on ? [...list, a.id] : list.filter(x => x !== a.id); Store.set('likes', list);
    el('likeBtn').classList.toggle('on', on); el('likeBtn').setAttribute('aria-pressed', on);
    el('likeBtn').querySelector('i').className = (on ? 'fa-solid' : 'fa-regular') + ' fa-heart';
    el('likeCount').textContent = num(a.likes + (on ? 1 : 0));
    showToast(on ? 'You liked this article' : 'Like removed', on ? 'success' : 'info');
  });
  el('bookmarkBtn').addEventListener('click', () => {
    let list = Store.get('bookmarks', []); const on = !list.includes(a.id);
    list = on ? [...list, a.id] : list.filter(x => x !== a.id); Store.set('bookmarks', list);
    el('bookmarkBtn').classList.toggle('on', on); el('bookmarkBtn').setAttribute('aria-pressed', on);
    el('bookmarkBtn').querySelector('i').className = (on ? 'fa-solid' : 'fa-regular') + ' fa-bookmark';
    el('bookmarkBtn').querySelector('span').textContent = on ? 'Saved' : 'Save';
    updateBookmarkBadge();
    showToast(on ? 'Saved to your bookmarks' : 'Removed from bookmarks', on ? 'success' : 'info');
  });
  el('copyBtn').addEventListener('click', async () => {
    const link = location.href.split('#')[0];
    try { await navigator.clipboard.writeText(link); }
    catch (e) { const t = document.createElement('textarea'); t.value = link; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (x) {} t.remove(); }
    showToast('Link copied to clipboard', 'success');
  });
  if (el('followBtn')) el('followBtn').addEventListener('click', () => {
    if (au.server) return serverFollow(au);
    let list = Store.get('following', []); const on = !list.includes(au.id);
    list = on ? [...list, au.id] : list.filter(x => x !== au.id); Store.set('following', list);
    el('followBtn').classList.toggle('following', on); el('followBtn').setAttribute('aria-pressed', on);
    el('followBtn').textContent = on ? 'Following' : 'Follow';
    el('folCount').textContent = formatNumber(au.followers + (on ? 1 : 0));
    showToast(on ? `You are now following ${au.name}` : `You unfollowed ${au.name}`, on ? 'success' : 'info');
  });

  /* Comments: validate, save in this browser, redraw */
  const text = el('cText');
  text.addEventListener('input', () => { el('cCount').textContent = text.value.length; el('cError').textContent = ''; });
  el('commentForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = a.server && window.ME ? ME.name : el('cName').value.trim(), msg = text.value.trim();
    if (name.length < 2) { el('cError').textContent = 'Please enter your name (at least 2 characters).'; el('cName').focus(); return; }
    if (msg.length < 3) { el('cError').textContent = 'Please write a comment (at least 3 characters).'; text.focus(); return; }
    if (a.server) {
      if (!window.ME) { el('cError').textContent = 'Please log in to comment.'; return; }
      fetch(`/api/articles/${a.dbId}/comments`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({text: msg})})
        .then(r => { if (!r.ok) throw 0; text.value = ''; el('cCount').textContent = 0; renderComments(a); showToast('Your comment was posted', 'success'); })
        .catch(() => showToast('Could not post the comment', 'error'));
      return;
    }
    const all = Store.get('comments', {});
    all[a.id] = [...(all[a.id] || []), {name, text: msg, ts: Date.now()}];
    Store.set('comments', all); Store.set('commenter', name);
    text.value = ''; el('cCount').textContent = 0; el('cError').textContent = '';
    renderComments(a); showToast('Your comment was posted', 'success');
  });
  el('commentList').addEventListener('click', e => {
    const b = e.target.closest('[data-del]'); if (!b) return;
    const all = Store.get('comments', {}); (all[a.id] || []).splice(Number(b.dataset.del), 1);
    Store.set('comments', all); renderComments(a); showToast('Comment deleted', 'info');
  });
}

/* Reading progress bar, font size buttons and the table-of-contents highlight */
function initReadingTools(headingCount) {
  const body = el('articleBody'), bar = document.querySelector('#readProgress span');

  const updateProgress = () => {
    if (!bar) return;
    const top = body.getBoundingClientRect().top + scrollY, end = top + body.offsetHeight - innerHeight;
    const p = end <= top ? 1 : Math.min(1, Math.max(0, (scrollY - top) / (end - top)));
    bar.style.width = (p * 100).toFixed(1) + '%';
  };
  addEventListener('scroll', updateProgress, {passive: true}); addEventListener('resize', updateProgress); updateProgress();

  let size = Math.min(FONT_SIZES.length - 1, Math.max(0, Number(Store.get('fontIndex', 2))));
  const applySize = () => { body.style.fontSize = FONT_SIZES[size] + 'rem'; Store.set('fontIndex', size); updateProgress(); };
  el('fontDown').addEventListener('click', () => { if (size > 0) { size--; applySize(); } else showToast('Smallest text size', 'info'); });
  el('fontUp').addEventListener('click', () => { if (size < FONT_SIZES.length - 1) { size++; applySize(); } else showToast('Largest text size', 'info'); });
  el('fontReset').addEventListener('click', () => { size = 2; applySize(); });
  applySize();

  /* Highlight the current section in the table of contents while scrolling */
  if (!('IntersectionObserver' in window) || !headingCount) return;
  const links = document.querySelectorAll('[data-toc]');
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const n = en.target.id.replace('sec-', '');
    links.forEach(l => l.classList.toggle('active', l.dataset.toc === n));
  }), {rootMargin: '-15% 0px -75% 0px'});
  body.querySelectorAll('h2[id^="sec-"]').forEach(h => io.observe(h));
}

function initBlogDetails() {
  if (!el('articleRoot')) return;
  /* No ?id= in the address (for example the page was opened directly): show the most-read article instead of an error */
  const raw = getParam('id');
  const a = raw === null ? ARTICLES.slice().sort((x, y) => y.views - x.views)[0] : ARTICLES.find(x => x.id === Number(raw));
  a ? renderArticle(a) : notFound();
}

/* ---------------------------------------------------------------------
   PART 3: AUTHOR PROFILE PAGE  (author-profile.html?id=NUMBER)
   --------------------------------------------------------------------- */
const AUTHOR_EXTRA = {
  1: {location: 'Pune, India', joined: '2024-03-10'}, 2: {location: 'Nashik, India', joined: '2024-06-21'}, 3: {location: 'Mumbai, India', joined: '2024-09-02'},
  4: {location: 'Hyderabad, India', joined: '2024-04-15'}, 5: {location: 'Kochi, India', joined: '2024-02-08'}, 6: {location: 'Shimla, India', joined: '2024-11-12'}
};
/* Sample links to each platform's home page (real profile links will come from the user's settings later) */
const SOCIALS = [['GitHub', 'fa-brands fa-github', 'https://github.com'], ['LinkedIn', 'fa-brands fa-linkedin-in', 'https://www.linkedin.com'], ['X', 'fa-brands fa-x-twitter', 'https://x.com'], ['Website', 'fa-solid fa-globe', 'https://example.com']];

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (x) {} t.remove(); }
}

function profileNotFound() {
  document.title = 'Author not found | BlogSphere';
  el('profileRoot').innerHTML = `<div class="container"><div class="empty-nf"><span class="nf-icon"><i class="fa-solid fa-user-slash"></i></span>
    <h1>Author not found</h1><p>We could not find this author. Browse the writers on the homepage instead.</p><a class="bs-btn bs-btn-primary" href="index.html#authors">See popular authors</a></div></div>`;
}

function initAuthorProfile() {
  if (!el('profileRoot')) return;
  const raw = getParam('id');
  const au = raw === null ? AUTHORS.slice().sort((a, b) => b.followers - a.followers)[0] : getAuthor(raw);
  if (!au) { profileNotFound(); return; }

  const extra = AUTHOR_EXTRA[au.id] || {location: 'India', joined: au.joined || '2026-12-01'};
  const mine = ARTICLES.filter(a => a.authorId === au.id);
  const latest = mine.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);
  const popular = mine.slice().sort((a, b) => popularity(b) - popularity(a)).slice(0, 3);
  const totalViews = mine.reduce((n, a) => n + a.views, 0), totalLikes = mine.reduce((n, a) => n + a.likes, 0);
  const topics = {}; mine.forEach(a => topics[a.category] = (topics[a.category] || 0) + 1);
  const following = au.server ? !!au.followedByMe : Store.get('following', []).includes(au.id);
  const stat = (id, value, label) => `<div class="pstat"><b${id ? ` id="${id}"` : ''}>${value}</b><span>${label}</span></div>`;

  document.title = `${au.name} | BlogSphere`;
  el('profileRoot').innerHTML = `
  <div class="profile-banner" aria-hidden="true"></div>
  <div class="container profile-wrap">
    <div class="profile-card">
      <img class="profile-avatar" src="${au.avatar}" alt="${esc(au.name)}">
      <div class="profile-main">
        <h1>${esc(au.name)}</h1>
        <div class="profile-role">${esc(au.role)} &middot; <i class="fa-solid fa-location-dot"></i> ${esc(extra.location)}</div>
        <p class="profile-bio">${esc(au.bio)}</p>
        <div class="profile-social">${SOCIALS.map(([n, icon, url]) => `<a href="${url}" target="_blank" rel="noopener" aria-label="${n}" title="${n} (sample link)"><i class="${icon}"></i></a>`).join('')}</div>
      </div>
      <div class="profile-actions">
        ${window.ME && au.id === SERVER_BASE + ME.id ? '<a class="bs-btn bs-btn-primary" href="edit-profile.html"><i class="fa-solid fa-pen"></i> Edit profile</a>' : `<button type="button" class="bs-btn bs-btn-primary ${following ? 'following' : ''}" id="followBtn" aria-pressed="${following}">${following ? 'Following' : 'Follow'}</button>`}
        <button type="button" class="bs-btn bs-btn-outline" id="shareBtn"><i class="fa-solid fa-link"></i> Copy profile link</button>
      </div>
    </div>

    <div class="profile-stats">
      ${stat('folCount', formatNumber(au.followers + (au.server ? 0 : following ? 1 : 0)), 'Followers')}${stat('', formatNumber(au.following), 'Following')}${stat('', mine.length, mine.length === 1 ? 'Article' : 'Articles')}
      ${stat('', formatNumber(totalViews), 'Total views')}${stat('', formatNumber(totalLikes), 'Total likes')}
    </div>

    <div class="row g-4 mt-1">
      <div class="col-lg-8">
        <h2 class="profile-h">Latest articles</h2>
        ${latest.length ? `<div class="row g-4">${latest.map(a => `<div class="col-md-6">${articleCard(a)}</div>`).join('')}</div>` : '<p class="text-muted">No published articles yet.</p>'}
        ${popular.length ? `<h2 class="profile-h mt-5">Popular articles</h2><div class="rank-list">${popular.map((a, i) => rankRow(a, i, RANKINGS.trending, popularity(popular[0]))).join('')}</div>` : ''}
      </div>
      <aside class="col-lg-4">
        <div class="side-sticky">
          <div class="side-card"><h3>About</h3>
            <ul class="about-list">
              <li><i class="fa-regular fa-calendar"></i> Joined ${formatDate(extra.joined)}</li>
              <li><i class="fa-solid fa-location-dot"></i> ${esc(extra.location)}</li>
              <li><i class="fa-regular fa-newspaper"></i> ${plural(mine.length, 'published article', 'published articles')}</li>
            </ul>
          </div>
          <div class="side-card"><h3>Writes about</h3>
            ${Object.keys(topics).map(c => `<a class="topic-link" href="explore.html?category=${CATEGORIES.find(x => x.name === c).slug}">${esc(c)} <small>${topics[c]}</small></a>`).join('') || '<p class="small mb-0">Topics will appear after the first article.</p>'}
          </div>
        </div>
      </aside>
    </div>
  </div>`;

  if (el('followBtn')) el('followBtn').addEventListener('click', () => {
    if (au.server) return serverFollow(au);
    let list = Store.get('following', []); const on = !list.includes(au.id);
    list = on ? [...list, au.id] : list.filter(x => x !== au.id); Store.set('following', list);
    el('followBtn').classList.toggle('following', on); el('followBtn').setAttribute('aria-pressed', on);
    el('followBtn').textContent = on ? 'Following' : 'Follow';
    el('folCount').textContent = formatNumber(au.followers + (on ? 1 : 0));
    showToast(on ? `You are now following ${au.name}` : `You unfollowed ${au.name}`, on ? 'success' : 'info');
  });
  el('shareBtn').addEventListener('click', async () => { await copyText(location.href.split('#')[0]); showToast('Profile link copied to clipboard', 'success'); });
}

document.addEventListener('DOMContentLoaded', () => { initTrendingPage(); initBlogDetails(); initAuthorProfile(); });
