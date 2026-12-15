/* =====================================================================
   BlogSphere pages.js  (about.html, contact.html, faq.html)
   Needs main.js first (Store, showToast).
   About: counting numbers | Contact: form validation (nothing is sent) | FAQ: accordion, tabs and search
   ===================================================================== */
const el = id => document.getElementById(id);

/* ---------------------------------------------------------------------
   ABOUT: numbers count up when scrolled into view
   --------------------------------------------------------------------- */
function initAboutCounters() {
  const nums = document.querySelectorAll('.stat-num[data-count]');
  if (!nums.length) return;
  const fmt = n => n.toLocaleString('en-IN');
  const run = node => {
    const target = Number(node.dataset.count), start = performance.now(), dur = 1500;
    const step = now => { const p = Math.min((now - start) / dur, 1); node.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if (!('IntersectionObserver' in window)) { nums.forEach(n => n.textContent = fmt(Number(n.dataset.count))); return; }
  const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), {threshold: .4});
  nums.forEach(n => io.observe(n));
}

/* ---------------------------------------------------------------------
   CONTACT: validation only (no message is sent anywhere)
   --------------------------------------------------------------------- */
const CONTACT_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONTACT_NAME_RE = /^\p{L}[\p{L}\p{M} .'-]{1,59}$/u;
function validateContact(v) {
  return {
    cName: !v.name.trim() ? 'Please enter your name.' : CONTACT_NAME_RE.test(v.name.trim()) ? '' : 'Use letters only, 2 to 60 characters.',
    cEmail: !v.email.trim() ? 'Please enter your email address.' : CONTACT_EMAIL_RE.test(v.email.trim()) ? '' : 'Enter a valid email address, like name@example.com.',
    cSubject: v.subject ? '' : 'Please choose a subject.',
    cMessage: v.message.trim().length < 20 ? 'Please write at least 20 characters so we can help you properly.' : v.message.length > 1000 ? 'Please keep your message under 1000 characters.' : ''
  };
}
function setFieldError(id, msg) {
  const input = el(id), box = el(id + 'Error');
  if (input) { input.classList.toggle('invalid', !!msg); input.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
  if (box) box.textContent = msg || '';
}
function initContact() {
  if (!el('contactForm')) return;
  ['cName', 'cEmail', 'cSubject', 'cMessage'].forEach(id => el(id).addEventListener('input', () => setFieldError(id, '')));
  el('cSubject').addEventListener('change', () => setFieldError('cSubject', ''));
  el('cMessage').addEventListener('input', () => { el('cCount').textContent = el('cMessage').value.length; });
  el('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = {name: el('cName').value, email: el('cEmail').value, subject: el('cSubject').value, message: el('cMessage').value}, errors = validateContact(v);
    Object.keys(errors).forEach(k => setFieldError(k, errors[k]));
    const first = Object.keys(errors).find(k => errors[k]);
    if (first) { el(first).focus(); showToast('Please fix the highlighted fields.', 'error'); return; }
    el('sentName').textContent = v.name.trim().split(' ')[0];
    el('sentEmail').textContent = v.email.trim();
    el('contactFormWrap').hidden = true; el('contactDone').hidden = false;
    showToast('Message looks good (demo, nothing was sent)', 'success');
  });
  el('sendAnother').addEventListener('click', () => {
    el('contactForm').reset(); el('cCount').textContent = 0;
    el('contactDone').hidden = true; el('contactFormWrap').hidden = false; el('cName').focus();
  });
}

/* ---------------------------------------------------------------------
   FAQ: accordion + category tabs + search
   --------------------------------------------------------------------- */
const faqState = {cat: 'all', q: ''};
function applyFaq() {
  const items = [...document.querySelectorAll('.faq-item')], q = faqState.q.trim().toLowerCase();
  let shown = 0;
  items.forEach(it => {
    const text = (it.textContent || '').toLowerCase();
    const ok = (faqState.cat === 'all' || it.dataset.cat === faqState.cat) && (!q || text.includes(q));
    it.hidden = !ok; if (ok) shown++;
  });
  el('faqEmpty').hidden = shown > 0;
  document.querySelectorAll('#faqTabs [data-faq]').forEach(b => { const on = b.dataset.faq === faqState.cat; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
}
function initFaq() {
  if (!el('faqList')) return;
  el('faqList').addEventListener('click', e => {
    const btn = e.target.closest('.faq-q'); if (!btn) return;
    const open = btn.getAttribute('aria-expanded') !== 'true', item = btn.closest('.faq-item');
    btn.setAttribute('aria-expanded', open); el(btn.getAttribute('aria-controls')).hidden = !open;
    item.classList.toggle('open', open);
  });
  el('faqTabs').addEventListener('click', e => { const b = e.target.closest('[data-faq]'); if (!b) return; faqState.cat = b.dataset.faq; applyFaq(); });
  el('faqSearch').addEventListener('input', e => { faqState.q = e.target.value; applyFaq(); });
  applyFaq();
}

document.addEventListener('DOMContentLoaded', () => { initAboutCounters(); initContact(); initFaq(); });
