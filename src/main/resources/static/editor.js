/* =====================================================================
   BlogSphere editor.js  (create-blog.html only)
   Needs main.js first (CATEGORIES, Store, esc, showToast, getParam).
   Sections: 1 Pure helpers (sanitiser, word count, checklist, images)
             2 Page state  3 Rendering  4 Toolbar  5 Tags and cover image
             6 Drafts, preview, publish  7 Start-up
   Everything is saved in this browser (localStorage) for the frontend demo.
   It is NOT a real database, and publishing does not send anything to a server.
   ===================================================================== */
const el = id => document.getElementById(id);

/* ---------------------------------------------------------------------
   1. PURE HELPERS (no page access, so they are easy to test)
   --------------------------------------------------------------------- */

/* HTML sanitiser: keeps only safe tags and attributes. The editor produces HTML, and HTML that is
   stored or shown again must never carry scripts, event handlers or javascript: links. */
const ALLOWED_TAGS = new Set(['p', 'h2', 'h3', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'a', 'img', 'blockquote', 'pre', 'code', 'br']);
function sanitizeHtml(html) {
  const cleaned = String(html)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed|svg|math|template|textarea|select)\b[\s\S]*?<\/\1\s*>/gi, '')   // remove these tags AND what is inside
    .replace(/<div\b[^>]*>/gi, '<p>').replace(/<\/div\s*>/gi, '</p>');
  return cleaned.replace(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>|[<>]/g, (match, slash, tag, attrs) => {
    if (!tag) return match === '<' ? '&lt;' : '&gt;';                        // a stray < or > becomes plain text
    tag = tag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return '';                                    // unknown tag removed, its text stays
    if (slash) return (tag === 'br' || tag === 'img') ? '' : `</${tag}>`;
    const attr = {};
    attrs.replace(/([a-zA-Z-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g, (_, k, a, b, c) => { attr[k.toLowerCase()] = a !== undefined ? a : (b !== undefined ? b : c); return ''; });
    if (tag === 'a') {
      const ok = attr.href && /^(https?:\/\/|mailto:)/i.test(attr.href) && !/[\u0000-\u001f]/.test(attr.href);
      return ok ? `<a href="${esc(attr.href)}" target="_blank" rel="noopener noreferrer">` : '<a>';
    }
    if (tag === 'img') {
      const ok = attr.src && (/^https?:\/\/[^\s"'<>]+$/i.test(attr.src) || /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+\/=]+$/.test(attr.src));
      return ok ? `<img src="${esc(attr.src)}" alt="${esc(attr.alt || 'Article image')}">` : '';
    }
    return `<${tag}>`;
  });
}

const countWords = text => (String(text).trim().match(/\S+/g) || []).length;
const readMinutes = words => Math.max(1, Math.ceil(words / 200));
const cleanTag = raw => String(raw).toLowerCase().replace(/[^a-z0-9\- ]/g, '').trim().replace(/\s+/g, '-').slice(0, 20);

const LIMITS = {titleMin: 10, titleMax: 120, descMin: 30, descMax: 200, words: 100, tagsMax: 5, inlineImages: 5};
/* The "Before you publish" list. Items with required:true block publishing until they are done. */
function checklist(d) {
  const t = d.title.trim().length, s = d.description.trim().length;
  return [
    {key: 'title', field: 'titleInput', label: `Title, ${LIMITS.titleMin} to ${LIMITS.titleMax} characters`, ok: t >= LIMITS.titleMin && t <= LIMITS.titleMax, required: true},
    {key: 'description', field: 'descInput', label: `Description, ${LIMITS.descMin} to ${LIMITS.descMax} characters`, ok: s >= LIMITS.descMin && s <= LIMITS.descMax, required: true},
    {key: 'category', field: 'categorySelect', label: 'Category chosen', ok: !!d.category, required: true},
    {key: 'tags', field: 'tagInput', label: 'At least one tag', ok: d.tags.length >= 1, required: true},
    {key: 'words', field: 'editor', label: `At least ${LIMITS.words} words in the article`, ok: d.words >= LIMITS.words, required: true},
    {key: 'cover', field: 'coverInput', label: 'Featured image added (recommended)', ok: !!d.cover, required: false}
  ];
}

/* Images: check the file, shrink it with a canvas, and return a small JPEG as text (data URL) */
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
function readAsDataURL(file) {
  return new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = () => reject(new Error('Could not read that file.')); r.readAsDataURL(file); });
}
async function prepareImage(file, maxWidth) {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Please choose a JPG, PNG, WebP or GIF image.');
  if (file.size > 5 * 1024 * 1024) throw new Error('That image is larger than 5 MB.');
  const url = await readAsDataURL(file);
  const img = await new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = () => reject(new Error('That file is not a valid image.')); i.src = url; });
  const scale = Math.min(1, maxWidth / img.width), c = document.createElement('canvas');
  c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}

/* localStorage that tells us when it fails (for example when the browser storage is full) */
function saveKey(key, value) { try { localStorage.setItem('bs_' + key, JSON.stringify(value)); return true; } catch (e) { return false; } }
const ago = ts => { const m = Math.floor((Date.now() - ts) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.floor(m / 60) + ' h ago' : formatDate(ts); };

/* ---------------------------------------------------------------------
   2. PAGE STATE
   --------------------------------------------------------------------- */
const draft = {id: null, tags: [], cover: ''};      // text fields are read straight from the form
let dirty = false, autosaveTimer = null, savedRange = null, lastFocus = null;

const getData = () => {
  const text = el('editor').innerText || '';
  return {title: el('titleInput').value, description: el('descInput').value, category: el('categorySelect').value,
    tags: draft.tags.slice(), cover: draft.cover, html: sanitizeHtml(el('editor').innerHTML), words: countWords(text)};
};

/* ---------------------------------------------------------------------
   3. RENDERING (redraws counters, checklist, tags, cover, drafts)
   --------------------------------------------------------------------- */
function refresh() {
  const d = getData();
  el('titleCount').textContent = d.title.length;
  el('descCount').textContent = d.description.length;
  el('wordCount').textContent = d.words;
  el('readTime').textContent = readMinutes(d.words);
  el('checkList').innerHTML = checklist(d).map(i => `<li class="${i.ok ? 'ok' : ''}"><i class="${i.ok ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'}"></i><span>${esc(i.label)}</span></li>`).join('');
  el('tagChips').innerHTML = draft.tags.map((t, i) => `<span class="tag-chip">${esc(t)}<button type="button" data-rm="${i}" aria-label="Remove tag ${esc(t)}">&times;</button></span>`).join('');
  el('coverEmpty').hidden = !!draft.cover;
  el('coverPreview').hidden = !draft.cover;
  if (draft.cover) el('coverImg').src = draft.cover;
}

function setStatus(text) { el('saveStatus').textContent = text; }
function markChanged() {
  dirty = true; setStatus('Unsaved changes...'); refresh();
  clearTimeout(autosaveTimer); autosaveTimer = setTimeout(() => saveDraft(true), 1500);     // autosave 1.5 s after you stop typing
}

function renderDrafts() {
  const list = Store.get('drafts', []).slice().sort((a, b) => b.updated - a.updated);
  el('draftList').innerHTML = list.length ? list.map(d => `
    <div class="draft-item ${d.id === draft.id ? 'current' : ''}">
      <div><b>${esc(d.title || 'Untitled draft')}</b><small>${ago(d.updated)}</small></div>
      <div class="draft-btns">
        <button type="button" class="bs-btn bs-btn-outline bs-btn-sm" data-open="${d.id}">Open</button>
        <button type="button" class="draft-del" data-del="${d.id}" aria-label="Delete draft"><i class="fa-regular fa-trash-can"></i></button>
      </div>
    </div>`).join('') : '<p class="small mb-0">No drafts yet. Anything you write is saved here automatically.</p>';
}

/* ---------------------------------------------------------------------
   4. TOOLBAR (formatting commands on the editor)
   --------------------------------------------------------------------- */
const editor = () => el('editor');
function saveSelection() { const s = getSelection(); if (s && s.rangeCount && editor().contains(s.anchorNode)) savedRange = s.getRangeAt(0).cloneRange(); }
function restoreSelection() { editor().focus(); if (savedRange) { const s = getSelection(); s.removeAllRanges(); s.addRange(savedRange); } }
const block = tag => document.queryCommandValue('formatBlock').toLowerCase().replace(/[<>]/g, '') === tag;

function runCommand(cmd) {
  restoreSelection();
  const ex = (c, v) => document.execCommand(c, false, v);
  const toggleBlock = tag => ex('formatBlock', '<' + (block(tag) ? 'p' : tag) + '>');
  switch (cmd) {
    case 'bold': case 'italic': case 'underline': case 'undo': case 'redo': ex(cmd); break;
    case 'h2': case 'h3': toggleBlock(cmd); break;
    case 'p': ex('formatBlock', '<p>'); break;
    case 'quote': toggleBlock('blockquote'); break;
    case 'code': toggleBlock('pre'); break;
    case 'ul': ex('insertUnorderedList'); break;
    case 'ol': ex('insertOrderedList'); break;
    case 'clear': ex('removeFormat'); ex('formatBlock', '<p>'); break;
    case 'unlink': ex('unlink'); break;
    case 'link': addLink(); break;
    case 'image': el('editorImageInput').click(); break;
  }
  saveSelection(); updateToolbar(); markChanged();
}
function addLink() {
  const sel = getSelection();
  if (!sel || sel.isCollapsed) { showToast('Select the text you want to turn into a link first.', 'error'); return; }
  const url = prompt('Paste the link (it must start with https://)', 'https://');
  if (!url) return;
  try { const u = new URL(url.trim()); if (!/^https?:$/.test(u.protocol)) throw new Error(); document.execCommand('createLink', false, u.href); }
  catch (e) { showToast('That is not a valid web address. Start it with https://', 'error'); }
}
function updateToolbar() {
  const on = {bold: document.queryCommandState('bold'), italic: document.queryCommandState('italic'), underline: document.queryCommandState('underline'),
    ul: document.queryCommandState('insertUnorderedList'), ol: document.queryCommandState('insertOrderedList'),
    h2: block('h2'), h3: block('h3'), quote: block('blockquote'), code: block('pre')};
  document.querySelectorAll('#toolbar [data-cmd]').forEach(b => b.classList.toggle('on', !!on[b.dataset.cmd]));
}
async function insertImage(file) {
  if (editor().querySelectorAll('img').length >= LIMITS.inlineImages) { showToast(`You can add up to ${LIMITS.inlineImages} images inside an article.`, 'error'); return; }
  try {
    const src = await prepareImage(file, 900);
    restoreSelection(); document.execCommand('insertImage', false, src);
    editor().querySelectorAll('img:not([alt])').forEach(i => i.setAttribute('alt', 'Article image'));
    markChanged(); showToast('Image added', 'success');
  } catch (e) { showToast(e.message, 'error'); }
}

/* ---------------------------------------------------------------------
   5. TAGS AND FEATURED IMAGE
   --------------------------------------------------------------------- */
function addTags(raw) {
  String(raw).split(',').map(cleanTag).filter(Boolean).forEach(t => {
    if (draft.tags.includes(t)) return;
    if (draft.tags.length >= LIMITS.tagsMax) { showToast(`You can add up to ${LIMITS.tagsMax} tags.`, 'error'); return; }
    draft.tags.push(t);
  });
  el('tagInput').value = ''; markChanged();
}
async function setCover(file) {
  try { draft.cover = await prepareImage(file, 1200); markChanged(); showToast('Featured image added', 'success'); }
  catch (e) { showToast(e.message, 'error'); }
}

/* ---------------------------------------------------------------------
   6. DRAFTS, PREVIEW AND PUBLISH
   --------------------------------------------------------------------- */
function saveDraft(silent = false) {
  const d = getData();
  if (!d.title.trim() && !d.description.trim() && !d.words) { if (!silent) showToast('Nothing to save yet. Write something first.', 'info'); return false; }
  const list = Store.get('drafts', []);
  if (!draft.id) { draft.id = Date.now(); try { history.replaceState(null, '', '?draft=' + draft.id); } catch (e) {} }
  const rec = {id: draft.id, title: d.title.trim(), description: d.description.trim(), category: d.category, tags: d.tags, cover: d.cover, html: d.html, updated: Date.now()};
  const i = list.findIndex(x => x.id === draft.id);
  i >= 0 ? list[i] = rec : list.push(rec);
  if (!saveKey('drafts', list)) { setStatus('Could not save: browser storage is full'); if (!silent) showToast('Browser storage is full. Delete old drafts or use smaller images.', 'error'); return false; }
  dirty = false; clearTimeout(autosaveTimer);
  setStatus('Draft saved at ' + new Date().toLocaleTimeString('en-IN', {hour: '2-digit', minute: '2-digit'}));
  renderDrafts(); if (!silent) showToast('Draft saved', 'success');
  return true;
}
function loadDraft(id) {
  const rec = Store.get('drafts', []).find(x => x.id === id);
  if (!rec) { showToast('That draft was not found.', 'error'); return; }
  Object.assign(draft, {id: rec.id, tags: rec.tags || [], cover: rec.cover || ''});
  el('titleInput').value = rec.title; el('descInput').value = rec.description; el('categorySelect').value = rec.category;
  el('editor').innerHTML = sanitizeHtml(rec.html); setStatus('Draft loaded');
}

function openModal(id, opener) { lastFocus = opener || document.activeElement; el(id).hidden = false; document.body.classList.add('modal-open'); const b = el(id).querySelector('button, a'); if (b) b.focus(); }
function closeModal(id) { el(id).hidden = true; document.body.classList.remove('modal-open'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }

function openPreview() {
  const d = getData();
  el('previewBody').innerHTML = `
    <article class="preview-article">
      <span class="bs-badge">${esc(d.category || 'No category yet')}</span>
      <h1>${esc(d.title || 'Untitled article')}</h1>
      ${d.description ? `<p class="article-lead">${esc(d.description)}</p>` : ''}
      <div class="byline"><span class="avatar-sm" style="background:var(--teal)">You</span><div><b>You (demo author)</b><small>${formatDate(new Date().toISOString())} &middot; ${readMinutes(d.words)} min read</small></div></div>
      ${d.cover ? `<figure class="article-cover"><img src="${esc(d.cover)}" alt="Featured image"></figure>` : ''}
      <div class="article-body">${d.words || /<img/.test(d.html) ? d.html : '<p class="text-muted">You have not written anything yet.</p>'}</div>
      ${d.tags.length ? `<div class="article-tags"><span>Tags:</span>${d.tags.map(t => `<a>#${esc(t)}</a>`).join('')}</div>` : ''}
    </article>`;
  openModal('previewModal', el('previewBtn'));
}

function publish() {
  const d = getData(), missing = checklist(d).filter(i => i.required && !i.ok);
  if (missing.length) {
    showToast('Please complete: ' + missing.map(m => m.key).join(', '), 'error');
    const f = el(missing[0].field); if (f) { f.focus(); if (f.classList) f.classList.add('invalid'); }
    return;
  }
  const post = {id: Date.now(), title: d.title.trim(), description: d.description.trim(), category: d.category, tags: d.tags, cover: d.cover, html: d.html,
    words: d.words, readTime: readMinutes(d.words), date: new Date().toISOString(), status: 'published'};
  const list = Store.get('published', []); list.push(post);
  if (!saveKey('published', list)) { showToast('Browser storage is full. Delete old drafts or use smaller images.', 'error'); return; }
  if (draft.id) saveKey('drafts', Store.get('drafts', []).filter(x => x.id !== draft.id));
  dirty = false; clearTimeout(autosaveTimer);
  showToast('Article published (demo)', 'success');
  openModal('publishModal', el('publishBtn'));
}

/* ---------------------------------------------------------------------
   7. START-UP
   --------------------------------------------------------------------- */
function initEditor() {
  if (!el('articleForm')) return;
  el('categorySelect').innerHTML += CATEGORIES.map(c => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('');

  const id = Number(getParam('draft')); if (id) loadDraft(id);

  /* typing in any field */
  ['titleInput', 'descInput'].forEach(f => el(f).addEventListener('input', e => { e.target.classList.remove('invalid'); markChanged(); }));
  el('categorySelect').addEventListener('change', markChanged);
  editor().addEventListener('input', () => {
    if (!editor().innerText.trim() && !editor().querySelector('img')) editor().innerHTML = '';     // lets the placeholder come back
    markChanged();
  });
  editor().addEventListener('paste', e => {                                                         // paste as plain text: no messy styles from other websites
    e.preventDefault();
    document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
  });
  editor().addEventListener('keyup', () => { saveSelection(); updateToolbar(); });
  editor().addEventListener('mouseup', () => { saveSelection(); updateToolbar(); });
  document.addEventListener('selectionchange', () => { if (document.activeElement === editor()) { saveSelection(); updateToolbar(); } });

  /* toolbar: mousedown is cancelled so the text selection is not lost when you press a button */
  el('toolbar').addEventListener('mousedown', e => { if (e.target.closest('[data-cmd]')) e.preventDefault(); });
  el('toolbar').addEventListener('click', e => { const b = e.target.closest('[data-cmd]'); if (b) runCommand(b.dataset.cmd); });
  el('editorImageInput').addEventListener('change', e => { const f = e.target.files[0]; if (f) insertImage(f); e.target.value = ''; });

  /* tags */
  el('tagInput').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTags(el('tagInput').value); }
    else if (e.key === 'Backspace' && !el('tagInput').value && draft.tags.length) { draft.tags.pop(); markChanged(); }
  });
  el('tagInput').addEventListener('blur', () => { if (el('tagInput').value.trim()) addTags(el('tagInput').value); });
  el('tagChips').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { draft.tags.splice(Number(b.dataset.rm), 1); markChanged(); } });
  el('tagBox').addEventListener('click', () => el('tagInput').focus());

  /* featured image */
  el('coverInput').addEventListener('change', e => { const f = e.target.files[0]; if (f) setCover(f); e.target.value = ''; });
  el('coverRemove').addEventListener('click', () => { draft.cover = ''; markChanged(); });
  const dz = el('dropzone');
  ['dragenter', 'dragover'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.remove('drag'); }));
  dz.addEventListener('drop', e => { const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) setCover(f); });

  /* buttons */
  el('previewBtn').addEventListener('click', openPreview);
  el('saveBtn').addEventListener('click', () => saveDraft(false));
  el('publishBtn').addEventListener('click', publish);
  el('previewClose').addEventListener('click', () => closeModal('previewModal'));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !el('previewModal').hidden) closeModal('previewModal');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveDraft(false); }       // Ctrl+S saves the draft
  });
  el('previewModal').addEventListener('click', e => { if (e.target === el('previewModal')) closeModal('previewModal'); });

  /* drafts list */
  el('draftList').addEventListener('click', e => {
    const open = e.target.closest('[data-open]'), del = e.target.closest('[data-del]');
    if (open) { location.href = 'create-blog.html?draft=' + open.dataset.open; }
    if (del && confirm('Delete this draft? This cannot be undone.')) {
      const idn = Number(del.dataset.del); saveKey('drafts', Store.get('drafts', []).filter(x => x.id !== idn));
      if (idn === draft.id) draft.id = null;
      renderDrafts(); showToast('Draft deleted', 'info');
    }
  });

  addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });         // warns before closing with unsaved work
  renderDrafts(); refresh();
}

document.addEventListener('DOMContentLoaded', initEditor);
