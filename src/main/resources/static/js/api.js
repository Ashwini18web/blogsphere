/* Connects register, login and publish to the Spring Boot backend. */
const post = (url, body) => fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
const val = id => document.getElementById(id).value;
const fail = msg => showToast(msg, 'error');

document.addEventListener('submit', async e => {
  const id = e.target.id;
  if (id !== 'loginForm' && id !== 'regForm') return;
  e.preventDefault(); e.stopImmediatePropagation();
  try {
    if (id === 'regForm') {
      const v = {name: val('regName'), username: val('regUsername'), email: val('regEmail'), password: val('regPassword'),
        confirm: val('regConfirm'), terms: document.getElementById('regTerms').checked};
      if (showErrors(validateRegister(v))) return;
      const r = await post('/api/auth/register', v);
      if (r.ok) location.href = 'login.html';
      else fail(r.status === 409 ? 'Username or email already taken' : 'Could not register');
    } else {
      const r = await post('/api/auth/login', {id: val('loginId').trim(), password: val('loginPw')});
      if (r.ok) location.href = 'index.html'; else fail('Wrong username or password');
    }
  } catch (x) { fail('Server not reachable'); }
}, true);

document.addEventListener('click', async e => {
  if (!e.target.closest('#publishBtn')) return;
  e.stopImmediatePropagation();
  const d = getData();
  if (checklist(d).some(i => i.required && !i.ok)) return publish(); // shows what is missing
  try {
    const r = await post('/api/articles', {title: d.title, description: d.description, category: d.category, tags: d.tags.join(','), readTime: Math.max(1, Math.ceil(d.words / 200)), cover: d.cover, html: d.html});
    if (r.ok) publish(); else fail(r.status === 401 ? 'Please log in first' : 'Could not publish');
  } catch (x) { fail('Server not reachable'); }
}, true);
