/* =====================================================================
   BlogSphere auth.js  (login.html and register.html)
   Needs main.js first (AUTHORS, Store, showToast).
   FRONTEND VALIDATION ONLY. Nothing is sent to a server, nobody is signed in,
   and no password is ever stored. Real authentication is built in the backend stage.
   Sections: 1 Validators (pure)  2 Shared form helpers  3 Login page
             4 Register page      5 Start-up
   ===================================================================== */
const el = id => document.getElementById(id);

/* ---------------------------------------------------------------------
   1. VALIDATORS (pure functions, easy to test)
   --------------------------------------------------------------------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_RE = /^[a-z][a-z0-9_]{2,19}$/;
const NAME_RE = /^\p{L}[\p{L}\p{M} .'-]{1,59}$/u;
const RESERVED_NAMES = ['admin', 'administrator', 'root', 'support', 'blogsphere', 'moderator', 'staff', 'help'];
const COMMON_PASSWORDS = ['password', 'password1', 'password123', '12345678', '123456789', 'qwerty123', 'iloveyou', 'admin123', 'letmein1', 'welcome1'];

function validateIdentifier(value) {                 // login: an email OR a username
  const v = String(value).trim();
  if (!v) return 'Enter your email or username.';
  if (v.includes('@')) return EMAIL_RE.test(v) ? '' : 'Enter a valid email address, like name@example.com.';
  return USERNAME_RE.test(v.toLowerCase()) ? '' : 'A username has 3 to 20 letters, numbers or underscores.';
}
const validateEmail = v => !String(v).trim() ? 'Enter your email address.' : EMAIL_RE.test(String(v).trim()) ? '' : 'Enter a valid email address, like name@example.com.';
const validateName = v => !String(v).trim() ? 'Enter your full name.' : NAME_RE.test(String(v).trim()) ? '' : 'Use letters only (spaces, dots, hyphens and apostrophes are fine), 2 to 60 characters.';

/* A username is "taken" if it belongs to a sample author or is reserved (sample check only) */
const usernameTaken = u => RESERVED_NAMES.includes(u) || (typeof AUTHORS !== 'undefined' && AUTHORS.some(a => a.username === u));
function validateUsername(value) {
  const u = String(value).trim().toLowerCase();
  if (!u) return 'Choose a username.';
  if (!USERNAME_RE.test(u)) return '3 to 20 characters. Start with a letter, then use letters, numbers or underscores.';
  if (usernameTaken(u)) return 'That username is already taken. Try another one.';
  return '';
}

/* Password strength: returns the checks, a score from 0 to 5 and a label */
function passwordInfo(pw, ctx = {}) {
  pw = String(pw);
  const checks = {length: pw.length >= 8, letterNumber: /[A-Za-z]/.test(pw) && /\d/.test(pw), mixedCase: /[a-z]/.test(pw) && /[A-Z]/.test(pw), symbol: /[^A-Za-z0-9\s]/.test(pw)};
  const common = COMMON_PASSWORDS.includes(pw.toLowerCase());
  let score = (pw.length >= 8) + (pw.length >= 12) + (checks.letterNumber) + checks.mixedCase + checks.symbol;
  if (!pw) score = 0; else if (common) score = Math.min(score, 1);
  const label = !pw ? 'Too short' : score <= 2 ? 'Weak' : score === 3 ? 'Fair' : score === 4 ? 'Good' : 'Strong';
  return {checks, common, score, label};
}
function validatePassword(pw, ctx = {}) {
  const info = passwordInfo(pw);
  if (!pw) return 'Create a password.';
  if (pw.length < 8) return 'Use at least 8 characters.';
  if (!info.checks.letterNumber) return 'Include at least one letter and one number.';
  if (info.common) return 'That password is too common. Choose something harder to guess.';
  const u = String(ctx.username || '').trim().toLowerCase();
  if (u.length >= 3 && pw.toLowerCase().includes(u)) return 'Your password should not contain your username.';
  return '';
}
/* Returns an object of error messages keyed by field id. Empty text means the field is fine. */
function validateRegister(v) {
  return {
    regName: validateName(v.name), regUsername: validateUsername(v.username), regEmail: validateEmail(v.email),
    regPassword: validatePassword(v.password, {username: v.username}),
    regConfirm: !v.confirm ? 'Repeat your password.' : v.confirm !== v.password ? 'The two passwords do not match.' : '',
    regTerms: v.terms ? '' : 'You must agree to the terms to create an account.'
  };
}

/* ---------------------------------------------------------------------
   2. SHARED FORM HELPERS
   --------------------------------------------------------------------- */
function setError(fieldId, message) {                // shows or clears the red message under a field
  const input = el(fieldId), box = el(fieldId + 'Error');
  if (input) { input.classList.toggle('invalid', !!message); input.setAttribute('aria-invalid', message ? 'true' : 'false'); }
  if (box) box.textContent = message || '';
  return !!message;
}
function showErrors(errors) {                        // draws all errors, focuses the first bad field, returns true if there were any
  Object.keys(errors).forEach(k => setError(k, errors[k]));
  const first = Object.keys(errors).find(k => errors[k]);
  if (first) { el(first).focus(); showToast('Please fix the highlighted fields.', 'error'); }
  return !!first;
}
function clearOnInput(ids) { ids.forEach(id => el(id).addEventListener('input', () => setError(id, ''))); }

function initPasswordToggles() {                     // the eye buttons: show or hide a password
  document.addEventListener('click', e => {
    const b = e.target.closest('.pw-toggle'); if (!b) return;
    const input = el(b.dataset.pw), show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    b.querySelector('i').className = show ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
  });
}

let lastFocus = null;
function openModal(id) { lastFocus = document.activeElement; el(id).hidden = false; document.body.classList.add('modal-open'); const f = el(id).querySelector('input, button'); if (f) f.focus(); }
function closeModal(id) { el(id).hidden = true; document.body.classList.remove('modal-open'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
function wireModal(id, closeIds) {                   // close with buttons, Escape key or a click on the dark backdrop
  closeIds.forEach(c => el(c).addEventListener('click', () => closeModal(id)));
  el(id).addEventListener('click', e => { if (e.target === el(id)) closeModal(id); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el(id).hidden) closeModal(id); });
}

/* ---------------------------------------------------------------------
   3. LOGIN PAGE
   --------------------------------------------------------------------- */
function initLogin() {
  if (!el('loginForm')) return;
  const saved = Store.get('remember', null);          // only the email or username is remembered, never the password
  if (saved && saved.id) { el('loginId').value = saved.id; el('loginRemember').checked = true; }
  clearOnInput(['loginId', 'loginPw']);

  el('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const id = el('loginId').value, pw = el('loginPw').value;
    if (showErrors({loginId: validateIdentifier(id), loginPw: pw ? '' : 'Enter your password.'})) return;
    try { el('loginRemember').checked ? localStorage.setItem('bs_remember', JSON.stringify({id: id.trim()})) : localStorage.removeItem('bs_remember'); } catch (x) {}
    el('loginPw').value = '';
    el('loginForm').hidden = true; el('loginDone').hidden = false;
    showToast('Details look valid (demo, nobody was signed in)', 'success');
  });

  /* Forgot password window */
  el('forgotLink').addEventListener('click', () => { el('forgotForm').hidden = false; el('forgotDone').hidden = true; setError('forgotEmail', ''); openModal('forgotModal'); });
  wireModal('forgotModal', ['forgotClose', 'forgotOk']);
  clearOnInput(['forgotEmail']);
  el('forgotForm').addEventListener('submit', e => {
    e.preventDefault();
    if (setError('forgotEmail', validateEmail(el('forgotEmail').value))) { el('forgotEmail').focus(); return; }
    el('forgotForm').hidden = true; el('forgotDone').hidden = false;
  });
}

/* ---------------------------------------------------------------------
   4. REGISTER PAGE
   --------------------------------------------------------------------- */
let avatarData = '';

/* Profile picture: check the file, crop the centre to a square and shrink it to 256 pixels */
async function prepareAvatar(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Please choose a JPG, PNG or WebP image.');
  if (file.size > 2 * 1024 * 1024) throw new Error('That image is larger than 2 MB.');
  const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error('Could not read that file.')); r.readAsDataURL(file); });
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('That file is not a valid image.')); i.src = url; });
  const side = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = 256;
  c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
  return c.toDataURL('image/jpeg', 0.85);
}
function drawAvatar() {
  el('avatarPreview').hidden = !avatarData; el('avatarEmpty').hidden = !!avatarData; el('avatarRemove').hidden = !avatarData;
  if (avatarData) el('avatarPreview').src = avatarData;
}

/* Strength bar, label and the requirement list under the password fields */
function drawPasswordStrength() {
  const info = passwordInfo(el('regPassword').value), pct = [0, 20, 40, 60, 80, 100][info.score];
  const colors = ['#C9D3D8', '#E5484D', '#E5484D', '#F5A524', '#0B8575', '#0B8575'];
  el('pwMeterBar').style.width = pct + '%'; el('pwMeterBar').style.background = colors[info.score];
  el('pwMeterLabel').textContent = info.label;
  const items = [[info.checks.length, 'At least 8 characters'], [info.checks.letterNumber, 'Letters and at least one number'], [info.checks.mixedCase, 'Upper and lower case letters (stronger)'], [info.checks.symbol, 'A symbol such as ! or @ (stronger)']];
  el('pwChecks').innerHTML = items.map(([ok, label]) => `<li class="${ok ? 'ok' : ''}"><i class="${ok ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'}"></i>${label}</li>`).join('');
}
function drawUsernameHint() {
  const u = el('regUsername').value.trim().toLowerCase(), hint = el('usernameHint');
  if (!u) { hint.textContent = ''; return; }
  const err = validateUsername(u);
  hint.textContent = err ? '' : `@${u} looks available (sample check).`;
}

function initRegister() {
  if (!el('regForm')) return;
  clearOnInput(['regName', 'regUsername', 'regEmail', 'regPassword', 'regConfirm']);
  el('regTerms').addEventListener('change', () => setError('regTerms', ''));
  drawPasswordStrength();

  el('regUsername').addEventListener('input', drawUsernameHint);
  el('regUsername').addEventListener('blur', () => { if (el('regUsername').value.trim()) setError('regUsername', validateUsername(el('regUsername').value)); });
  el('regEmail').addEventListener('blur', () => { if (el('regEmail').value.trim()) setError('regEmail', validateEmail(el('regEmail').value)); });
  el('regPassword').addEventListener('input', () => { drawPasswordStrength(); if (el('regConfirm').value) setError('regConfirm', el('regConfirm').value === el('regPassword').value ? '' : 'The two passwords do not match.'); });
  el('regConfirm').addEventListener('input', () => setError('regConfirm', el('regConfirm').value === el('regPassword').value ? '' : 'The two passwords do not match.'));

  el('avatarInput').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { avatarData = await prepareAvatar(f); setError('avatar', ''); drawAvatar(); } catch (err) { setError('avatar', err.message); }
  });
  el('avatarRemove').addEventListener('click', () => { avatarData = ''; drawAvatar(); });

  el('termsLink').addEventListener('click', () => openModal('termsModal'));
  wireModal('termsModal', ['termsClose']);
  el('termsAgree').addEventListener('click', () => { el('regTerms').checked = true; setError('regTerms', ''); closeModal('termsModal'); });

  el('regForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = {name: el('regName').value, username: el('regUsername').value, email: el('regEmail').value, password: el('regPassword').value, confirm: el('regConfirm').value, terms: el('regTerms').checked};
    if (showErrors(validateRegister(v))) return;
    /* Demo profile only: name, username, email and picture. The password is NEVER saved. */
    try { localStorage.setItem('bs_demoUser', JSON.stringify({name: v.name.trim(), username: v.username.trim().toLowerCase(), email: v.email.trim().toLowerCase(), avatar: avatarData, created: new Date().toISOString()})); } catch (x) {}
    el('regPassword').value = ''; el('regConfirm').value = '';
    el('doneName').textContent = v.name.trim().split(' ')[0];
    el('regForm').hidden = true; el('regDone').hidden = false;
    showToast('Details look valid (demo, no account was created)', 'success');
  });
}

/* ---------------------------------------------------------------------
   5. START-UP
   --------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => { initPasswordToggles(); initLogin(); initRegister(); });
