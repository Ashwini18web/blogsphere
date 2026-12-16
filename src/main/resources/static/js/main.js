/* =====================================================================
   BlogSphere main.js  (loaded by EVERY page, inside <head>)
   Sections: 1 Store  2 Theme  3 Sample data  4 Helpers  5 Header/Footer
             6 Toast  7 Page behaviours  8 Start-up
   Sample data and localStorage are for the frontend demo only.
   They are NOT real authentication or a real database.
   ===================================================================== */

/* ---------- 1. Store: safe wrapper around localStorage ---------- */
const Store = {
  get(key, fallback) {
    try { const v = localStorage.getItem('bs_' + key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  },
  set(key, value) { try { localStorage.setItem('bs_' + key, JSON.stringify(value)); } catch (e) {} }
};

/* ---------- 2. Theme: light and dark mode (runs immediately to avoid a white flash) ---------- */
const Theme = {
  apply(mode) {
    document.documentElement.setAttribute('data-theme', mode);
    Store.set('theme', mode);
    const icon = document.querySelector('#themeToggle i');
    if (icon) icon.className = mode === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  },
  toggle() { this.apply(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); }
};
document.documentElement.classList.add('js');
Theme.apply(Store.get('theme', (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'));

/* ---------- 3. Sample data (replaced by Spring Boot + MySQL in the backend stage) ---------- */
const CATEGORIES = [
  {slug: 'technology', name: 'Technology', icon: 'fa-microchip', count: 128, desc: 'Gadgets, software and the ideas shaping the digital world.'},
  {slug: 'artificial-intelligence', name: 'Artificial Intelligence', icon: 'fa-robot', count: 96, desc: 'Machine learning, AI tools and what they mean for work.'},
  {slug: 'programming', name: 'Programming', icon: 'fa-code', count: 154, desc: 'Tutorials, patterns and lessons from real codebases.'},
  {slug: 'education', name: 'Education', icon: 'fa-graduation-cap', count: 72, desc: 'Study methods, learning paths and teaching ideas.'},
  {slug: 'science', name: 'Science', icon: 'fa-flask', count: 64, desc: 'Discoveries and complex ideas explained simply.'},
  {slug: 'business', name: 'Business', icon: 'fa-briefcase', count: 81, desc: 'Startups, strategy and management lessons.'},
  {slug: 'finance', name: 'Finance', icon: 'fa-chart-line', count: 58, desc: 'Saving, investing and understanding money.'},
  {slug: 'health', name: 'Health', icon: 'fa-heart-pulse', count: 69, desc: 'Evidence-based habits for body and mind.'},
  {slug: 'fitness', name: 'Fitness', icon: 'fa-dumbbell', count: 47, desc: 'Workouts, routines and staying consistent.'},
  {slug: 'travel', name: 'Travel', icon: 'fa-plane', count: 55, desc: 'Destinations, itineraries and travel stories.'},
  {slug: 'lifestyle', name: 'Lifestyle', icon: 'fa-mug-hot', count: 62, desc: 'Everyday habits, home and living well.'},
  {slug: 'motivation', name: 'Motivation', icon: 'fa-fire', count: 41, desc: 'Stories and ideas to keep you moving forward.'},
  {slug: 'career', name: 'Career', icon: 'fa-user-tie', count: 88, desc: 'Interviews, skills and growing in your profession.'},
  {slug: 'digital-marketing', name: 'Digital Marketing', icon: 'fa-bullhorn', count: 44, desc: 'SEO, content and growing an audience online.'},
  {slug: 'news', name: 'News', icon: 'fa-newspaper', count: 36, desc: 'Analysis of what is happening and why it matters.'}
];

const AUTHORS = [
  {id: 1, name: 'Aarav Kulkarni', username: 'aarav', role: 'Backend Developer', avatar: 'assets/avatars/author-1.svg', followers: 2840, following: 120, articles: 34, bio: 'Writes about Java, databases and building reliable backends.'},
  {id: 2, name: 'Meera Joshi', username: 'meera', role: 'Full Stack Student', avatar: 'assets/avatars/author-2.svg', followers: 1960, following: 210, articles: 27, bio: 'Shares notes on frontend, Git and lessons from learning in public.'},
  {id: 3, name: 'Sana Sheikh', username: 'sana', role: 'Final-year Student', avatar: 'assets/avatars/author-3.svg', followers: 1520, following: 98, articles: 19, bio: 'Honest stories about internships, hackathons and careers.'},
  {id: 4, name: 'Rohan Deshmukh', username: 'rohan', role: 'Product Analyst', avatar: 'assets/avatars/author-4.svg', followers: 1310, following: 76, articles: 22, bio: 'Business, finance and the numbers behind good decisions.'},
  {id: 5, name: 'Priya Nair', username: 'priya', role: 'Wellness Coach', avatar: 'assets/avatars/author-5.svg', followers: 2210, following: 143, articles: 31, bio: 'Practical health, fitness and sleep advice for busy people.'},
  {id: 6, name: 'Vikram Rao', username: 'vikram', role: 'Travel Writer', avatar: 'assets/avatars/author-6.svg', followers: 980, following: 64, articles: 16, bio: 'Slow travel, mountain trails and stories from the road.'}
];

const ARTICLES = [
  {id: 1, title: 'The Rise of AI Agents: What Developers Need to Know', excerpt: 'AI agents plan, call tools and finish tasks on their own. Here is how they work and where they fit in real software.', category: 'Artificial Intelligence', authorId: 1, date: '2026-12-01', readTime: 8, views: 9420, likes: 612, comments: 48, image: 'assets/images/article-01.svg', tags: ['ai', 'agents'], featured: true},
  {id: 2, title: 'Spring Boot or Node.js: Choosing a Backend in 2026', excerpt: 'Performance, ecosystem and hiring: a fair comparison to help you pick the right backend for your next project.', category: 'Programming', authorId: 1, date: '2026-11-28', readTime: 10, views: 7810, likes: 498, comments: 61, image: 'assets/images/article-02.svg', tags: ['java', 'spring', 'node'], featured: true},
  {id: 3, title: 'How to Build a Study Routine That Actually Sticks', excerpt: 'Small cues, short sessions and weekly reviews. A simple system for students who struggle to stay consistent.', category: 'Education', authorId: 3, date: '2026-11-26', readTime: 6, views: 6230, likes: 441, comments: 29, image: 'assets/images/article-03.svg', tags: ['study', 'habits'], featured: true},
  {id: 4, title: 'Quantum Computing Explained Without the Math', excerpt: 'Qubits, superposition and why quantum computers will not replace your laptop, in plain language.', category: 'Science', authorId: 2, date: '2026-11-24', readTime: 9, views: 5410, likes: 356, comments: 22, image: 'assets/images/article-04.svg', tags: ['quantum', 'science'], featured: false},
  {id: 5, title: 'Startup Lessons From Failing Fast', excerpt: 'Three small experiments taught one founder more than a year of planning. What failing fast really looks like.', category: 'Business', authorId: 4, date: '2026-11-22', readTime: 7, views: 4980, likes: 322, comments: 35, image: 'assets/images/article-05.svg', tags: ['startup', 'lessons'], featured: false},
  {id: 6, title: 'Index Funds for Beginners: A Practical Guide', excerpt: 'What an index fund is, why costs matter, and how to start investing small without stress.', category: 'Finance', authorId: 4, date: '2026-11-20', readTime: 8, views: 8760, likes: 589, comments: 74, image: 'assets/images/article-06.svg', tags: ['investing', 'beginners'], featured: false},
  {id: 7, title: 'Ten-Minute Workouts That Fit a Busy Day', excerpt: 'No gym, no equipment. Short routines you can do between classes or meetings and still see progress.', category: 'Fitness', authorId: 5, date: '2026-11-18', readTime: 5, views: 5120, likes: 377, comments: 18, image: 'assets/images/article-07.svg', tags: ['workout', 'routine'], featured: false},
  {id: 8, title: 'A Week in the Mountains of Himachal', excerpt: 'Trails, tea stalls and slow mornings. A seven-day itinerary with costs, tips and mistakes to avoid.', category: 'Travel', authorId: 6, date: '2026-11-16', readTime: 11, views: 4390, likes: 301, comments: 26, image: 'assets/images/article-08.svg', tags: ['himachal', 'itinerary'], featured: false},
  {id: 9, title: 'Minimalism for Students: Less Stuff, More Focus', excerpt: 'A small desk, a short to-do list and fewer apps. How simplifying your space helped one student study better.', category: 'Lifestyle', authorId: 3, date: '2026-11-14', readTime: 6, views: 3870, likes: 264, comments: 15, image: 'assets/images/article-09.svg', tags: ['minimalism', 'focus'], featured: false},
  {id: 10, title: 'Crack Your First Tech Interview: A Practical Roadmap', excerpt: 'What to study, what to build and how to explain your projects clearly when interviewers ask hard questions.', category: 'Career', authorId: 2, date: '2026-11-12', readTime: 12, views: 11250, likes: 804, comments: 96, image: 'assets/images/article-10.svg', tags: ['interview', 'roadmap'], featured: true},
  {id: 11, title: 'SEO in the Age of AI Search', excerpt: 'Search is changing. Which SEO habits still work, which are fading, and how to write for people and machines.', category: 'Digital Marketing', authorId: 4, date: '2026-11-10', readTime: 9, views: 3560, likes: 238, comments: 21, image: 'assets/images/article-11.svg', tags: ['seo', 'ai'], featured: false},
  {id: 12, title: 'Why Sleep Is Your Best Productivity Tool', excerpt: 'Seven hours beats another late-night study session. What research says about sleep, memory and focus.', category: 'Health', authorId: 5, date: '2026-11-08', readTime: 7, views: 6940, likes: 512, comments: 44, image: 'assets/images/article-12.svg', tags: ['sleep', 'health'], featured: false},
  {id: 13, title: 'Edge Computing: Why Your Data Is Moving Closer to You', excerpt: 'Instead of sending everything to a distant data centre, edge computing processes data near its source. Here is why that matters.', category: 'Technology', authorId: 1, date: '2026-12-03', readTime: 7, views: 5890, likes: 402, comments: 31, image: 'assets/images/article-13.svg', tags: ['edge', 'cloud'], featured: false},
  {id: 14, title: 'The Two-Minute Rule That Beat My Procrastination', excerpt: 'Start with just two minutes. A small trick that turned a stuck routine into a daily habit.', category: 'Motivation', authorId: 3, date: '2026-12-02', readTime: 5, views: 7320, likes: 655, comments: 52, image: 'assets/images/article-14.svg', tags: ['habits', 'focus'], featured: false},
  {id: 15, title: 'How to Read a News Story Critically: A Student Checklist', excerpt: 'Check the source, the evidence and the missing side. Five questions to ask before you believe or share a headline.', category: 'News', authorId: 2, date: '2026-11-30', readTime: 6, views: 3140, likes: 190, comments: 27, image: 'assets/images/article-15.svg', tags: ['media', 'critical-thinking'], featured: false},
  {id: 16, title: 'Clean Code in Java: Ten Habits Worth Building Early', excerpt: 'Meaningful names, small methods and honest error handling. Habits that make your code easy to read and easy to change.', category: 'Programming', authorId: 1, date: '2026-11-29', readTime: 9, views: 6670, likes: 470, comments: 38, image: 'assets/images/article-16.svg', tags: ['java', 'clean-code'], featured: false},
  {id: 17, title: 'Writing a One-Page Resume That Recruiters Finish Reading', excerpt: 'Lead with results, keep it to one page and tailor it to the role. A simple structure that works for freshers.', category: 'Career', authorId: 3, date: '2026-11-27', readTime: 6, views: 8210, likes: 590, comments: 64, image: 'assets/images/article-17.svg', tags: ['resume', 'freshers'], featured: false},
  {id: 18, title: 'Eye Strain and Screens: Simple Habits for Long Study Days', excerpt: 'Take short breaks, adjust your lighting and keep your screen at the right distance. Easy changes that help you study comfortably.', category: 'Health', authorId: 5, date: '2026-11-25', readTime: 5, views: 4260, likes: 311, comments: 20, image: 'assets/images/article-18.svg', tags: ['study', 'wellbeing'], featured: false}
];

/* Category article counts are calculated from the sample articles, so Explore and Categories always agree */
CATEGORIES.forEach(c => c.count = ARTICLES.filter(a => a.category === c.name).length);

/* ---------- Real photos for every article ----------
   Each article now has three image sources, tried in this order:
     1. your own photo  assets/photos/article-05.jpg   (only used when USE_LOCAL_PHOTOS is true)
     2. a real photo that matches the keywords, loaded from LoremFlickr (needs internet)
     3. the drawn cover art in assets/images/            (always works, even offline)
   If one fails, the safety net at the bottom of this file moves to the next one automatically.
   To get EXACT photos: download one per article (see assets/photos/README.txt), save them as
   assets/photos/article-01.jpg ... article-18.jpg and change the next line to true.
   To change a photo you do not like: change its keywords below, or its lock number (the number after lock=). */
const USE_LOCAL_PHOTOS = false;
const PHOTO_KEYWORDS = {
  1: 'robot,technology', 2: 'programming,computer', 3: 'student,study', 4: 'physics,laboratory', 5: 'startup,office', 6: 'finance,investment',
  7: 'fitness,workout', 8: 'himalaya,mountains', 9: 'minimalist,desk', 10: 'interview,business', 11: 'marketing,laptop', 12: 'sleeping,bedroom',
  13: 'server,datacenter', 14: 'sunrise,motivation', 15: 'newspaper,reading', 16: 'code,programmer', 17: 'resume,job', 18: 'laptop,eyes'
};
const photoUrl = (keywords, lock, w = 960, h = 540) => `https://loremflickr.com/${w}/${h}/${keywords}?lock=${lock}`;
ARTICLES.forEach(a => {
  a.fallback = a.image;                                              // drawn cover art (always exists)
  a.remote = photoUrl(PHOTO_KEYWORDS[a.id], a.id * 7 + 3);           // real photo from the internet
  a.image = USE_LOCAL_PHOTOS ? `assets/photos/article-${String(a.id).padStart(2, '0')}.jpg` : a.remote;
});

/* ---------- 4. Helpers (small reusable functions) ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));   // blocks HTML injection
const formatDate = iso => new Date(iso).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'});
const formatNumber = n => n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : String(n);
const getAuthor = id => AUTHORS.find(a => a.id === Number(id));
/* Wraps the words you searched for in <mark>. It splits the RAW text first and escapes each piece,
   so searching for 'lt' or 'amp' can never break the HTML. */
function highlightText(text, q) {
  const terms = String(q || '').toLowerCase().split(/\s+/).filter(t => t.length > 1);
  if (!terms.length) return esc(text);
  const re = new RegExp('(' + terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
  return String(text).split(re).map((part, i) => i % 2 ? '<mark>' + esc(part) + '</mark>' : esc(part)).join('');
}
const getParam = name => new URLSearchParams(location.search).get(name);   // reads ?id=3 from the address bar

/* Reusable article card: every page that lists articles uses this one function */
function articleCard(a, q = '') {
  const au = getAuthor(a.authorId);
  return `
  <article class="article-card">
    <a class="article-card__media" href="blog-details.html?id=${a.id}" tabindex="-1" aria-hidden="true">
      <img src="${a.image}" alt="" loading="lazy">
      <span class="article-card__cat bs-badge bs-badge--solid">${esc(a.category)}</span>
    </a>
    <div class="article-card__body">
      <h3 class="article-card__title"><a href="blog-details.html?id=${a.id}">${highlightText(a.title, q)}</a></h3>
      <p class="article-card__excerpt">${highlightText(a.excerpt, q)}</p>
      <div class="article-card__author">
        <img src="${au.avatar}" alt="">
        <span><a href="author-profile.html?id=${au.id}">${esc(au.name)}</a> &middot; ${formatDate(a.date)} &middot; ${a.readTime} min read</span>
      </div>
      <div class="article-card__stats">
        <span><i class="fa-regular fa-eye"></i>${formatNumber(a.views)}</span>
        <span><i class="fa-regular fa-heart"></i>${formatNumber(a.likes)}</span>
        <span><i class="fa-regular fa-comment"></i>${a.comments}</span>
      </div>
    </div>
  </article>`;
}

/* ---------- 5. Header and footer components (one copy here, shown on every page) ---------- */
const NAV_LINKS = [
  ['index.html', 'Home'], ['explore.html', 'Explore'], ['categories.html', 'Categories'],
  ['trending.html', 'Trending'], ['create-blog.html', 'Write']
];

function renderHeader() {
  const host = document.getElementById('site-header');
  if (!host) return;
  const page = location.pathname.split('/').pop() || 'index.html';
  host.innerHTML = `
  <header class="bs-header" id="bsHeader">
    <div class="container bs-header-inner">
      <a class="bs-logo" href="index.html" aria-label="BlogSphere home">
        <img src="assets/icons/logo-mark.svg" width="34" height="34" alt=""><span>Blog<b>Sphere</b></span>
      </a>
      <button class="bs-burger" id="bsBurger" aria-label="Open menu" aria-expanded="false" aria-controls="bsPanel"><i class="fa-solid fa-bars"></i></button>
      <div class="bs-panel" id="bsPanel">
        <nav class="bs-links" aria-label="Main navigation">
          ${NAV_LINKS.map(([href, label]) => `<a href="${href}" class="${href === page ? 'active' : ''}">${label}</a>`).join('')}
        </nav>
        <div class="bs-actions">
          <form class="bs-search" action="explore.html" role="search">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="search" name="q" placeholder="Search articles" aria-label="Search articles">
          </form>
          <button class="bs-icon-btn" id="themeToggle" type="button" aria-label="Toggle dark mode"><i class="fa-solid fa-moon"></i></button>
          <a class="bs-icon-btn" href="bookmarks.html" aria-label="Bookmarks"><i class="fa-regular fa-bookmark"></i><span class="bs-dot" id="bmCount"></span></a>
          <a class="bs-icon-btn" href="notifications.html" aria-label="Notifications"><i class="fa-regular fa-bell"></i></a>
          <a class="bs-btn bs-btn-ghost bs-btn-sm" href="login.html">Log in</a>
          <a class="bs-btn bs-btn-accent bs-btn-sm" href="register.html">Join free</a>
        </div>
      </div>
    </div>
  </header>`;
  Theme.apply(document.documentElement.getAttribute('data-theme'));   // sets the correct sun/moon icon
  updateBookmarkBadge();
}

function renderFooter() {
  const host = document.getElementById('site-footer');
  if (!host) return;
  host.innerHTML = `
  <footer class="bs-footer">
    <div class="container">
      <div class="row g-4">
        <div class="col-lg-4">
          <a class="bs-logo" href="index.html"><img src="assets/icons/logo-mark.svg" width="34" height="34" alt=""><span>Blog<b>Sphere</b></span></a>
          <p>Explore. Write. Inspire. A community where people share knowledge, thoughts and experiences through articles.</p>
          <div class="bs-social">
            <a href="https://x.com" target="_blank" rel="noopener" aria-label="X"><i class="fa-brands fa-x-twitter"></i></a>
            <a href="https://www.linkedin.com" target="_blank" rel="noopener" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in"></i></a>
            <a href="https://github.com" target="_blank" rel="noopener" aria-label="GitHub"><i class="fa-brands fa-github"></i></a>
            <a href="https://www.instagram.com" target="_blank" rel="noopener" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
          </div>
        </div>
        <div class="col-6 col-lg-2"><h5>Discover</h5><ul>
          <li><a href="explore.html">Explore</a></li><li><a href="categories.html">Categories</a></li>
          <li><a href="trending.html">Trending</a></li><li><a href="bookmarks.html">Bookmarks</a></li></ul></div>
        <div class="col-6 col-lg-2"><h5>Writers</h5><ul>
          <li><a href="create-blog.html">Start writing</a></li><li><a href="user-dashboard.html">Dashboard</a></li>
          <li><a href="author-profile.html">Author profile</a></li><li><a href="admin-dashboard.html">Admin demo</a></li></ul></div>
        <div class="col-6 col-lg-2"><h5>Company</h5><ul>
          <li><a href="about.html">About</a></li><li><a href="contact.html">Contact</a></li>
          <li><a href="faq.html">FAQ</a></li></ul></div>
        <div class="col-6 col-lg-2"><h5>Account</h5><ul>
          <li><a href="login.html">Log in</a></li><li><a href="register.html">Join free</a></li>
          <li><a href="notifications.html">Notifications</a></li></ul></div>
      </div>
      <div class="bs-footer-bottom"><span>&copy; 2026 BlogSphere. All rights reserved.</span><span>Built with Java, Spring Boot and MySQL</span></div>
    </div>
  </footer>`;
}

/* Shows how many bookmarks are saved (red badge on the bookmark icon) */
function updateBookmarkBadge() {
  const dot = document.getElementById('bmCount');
  if (!dot) return;
  const n = Store.get('bookmarks', []).length;
  dot.textContent = n;
  dot.style.display = n ? 'flex' : 'none';
}

/* ---------- 6. Toast notifications: showToast('Saved', 'success' | 'error' | 'info') ---------- */
function showToast(message, type = 'info') {
  let wrap = document.querySelector('.bs-toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'bs-toast-wrap'; wrap.setAttribute('aria-live', 'polite'); document.body.appendChild(wrap); }
  const icons = {success: 'fa-circle-check', error: 'fa-circle-exclamation', info: 'fa-circle-info'};
  const el = document.createElement('div');
  el.className = 'bs-toast ' + type;
  el.setAttribute('role', 'status');
  el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${esc(message)}</span>`;
  wrap.appendChild(el);
  setTimeout(() => { el.classList.add('hide'); setTimeout(() => el.remove(), 350); }, 3200);
}

/* ---------- 7. Page behaviours shared by all pages ---------- */
function initMobileMenu() {
  const burger = document.getElementById('bsBurger'), panel = document.getElementById('bsPanel');
  if (!burger || !panel) return;
  burger.addEventListener('click', () => {
    const open = panel.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.querySelector('i').className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
  });
}
function initThemeToggle() {
  const btn = document.getElementById('themeToggle');
  if (btn) btn.addEventListener('click', () => { Theme.toggle(); showToast(document.documentElement.getAttribute('data-theme') === 'dark' ? 'Dark mode on' : 'Light mode on'); });
}
function initScrollEffects() {
  const header = document.getElementById('bsHeader');
  const top = document.createElement('button');
  top.className = 'bs-top'; top.type = 'button'; top.setAttribute('aria-label', 'Back to top');
  top.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
  top.addEventListener('click', () => window.scrollTo({top: 0, behavior: 'smooth'}));
  document.body.appendChild(top);
  const onScroll = () => { if (header) header.classList.toggle('scrolled', scrollY > 10); top.classList.toggle('show', scrollY > 400); };
  addEventListener('scroll', onScroll, {passive: true}); onScroll();
}
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .12});
  items.forEach(i => io.observe(i));
}
/* Generic hooks any page can use without writing JavaScript:
   <button data-toast="Saved!" data-toast-type="success">   shows a toast on click
   <div data-article-grid="3"></div>                         fills itself with the first 3 sample cards */
function initDataHooks() {
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-toast]');
    if (t) showToast(t.dataset.toast, t.dataset.toastType || 'info');
  });
  document.querySelectorAll('[data-article-grid]').forEach(box => {
    box.innerHTML = ARTICLES.slice(0, Number(box.dataset.articleGrid)).map(a => `<div class="col-md-6 col-lg-4 reveal">${articleCard(a)}</div>`).join('');
  });
}

/* Safety net for images. When a picture fails to load it moves to the next source:
   your own photo -> internet photo -> drawn cover art -> neutral placeholder.
   (Photos inside article text are removed by blog.js instead.) */
document.addEventListener('error', e => {
  const img = e.target;
  if (img.tagName !== 'IMG' || (img.closest && img.closest('.article-figure'))) return;
  const src = img.getAttribute('src');
  const art = ARTICLES.find(a => a.image === src || a.remote === src);
  if (art && src === art.image && art.remote !== src) { img.src = art.remote; return; }
  if (art && src !== art.fallback) { img.src = art.fallback; return; }
  if (img.dataset.fallback) return;
  img.dataset.fallback = '1';
  img.src = "data:image/svg+xml;utf8," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#1E2A32'/><stop offset='1' stop-color='#0B8575'/></linearGradient></defs><rect width='800' height='450' fill='url(#g)'/><circle cx='400' cy='225' r='60' fill='none' stroke='#fff' stroke-opacity='.5' stroke-width='8'/></svg>");
}, true);

/* ---------- 8. Start-up: runs once the page HTML is ready ---------- */
document.addEventListener('DOMContentLoaded', () => {
  renderHeader(); renderFooter();
  initMobileMenu(); initThemeToggle(); initScrollEffects(); initDataHooks(); initReveal();
});
