/* =========================================================
   Zee Signature Bakes — accounts (v8)
   Log in / sign up / profile. IMPORTANT: there is no server, so accounts live
   only in this browser (password is salted + hashed, never stored in plain text).
   To get accounts that work on every device, connect a backend (Firebase, Supabase…)
   and replace the three functions marked BACKEND below.
   ========================================================= */
(() => {
'use strict';
const UK = 'gc_users', SK = 'gc_session';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const users = () => read(UK) || {};
const saveUsers = u => { try { localStorage.setItem(UK, JSON.stringify(u)); return true; } catch { return false; } };
const normPhone = p => { let d = String(p).replace(/\D/g, ''); if (d.startsWith('234') && d.length >= 13) d = '0' + d.slice(3); return d; };
const validPhone = p => /^0\d{10}$/.test(normPhone(p));
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));

async function hash(pw, salt) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  } catch { let h = 5381; for (const c of salt + pw) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return 'x' + h; }
}
const newSalt = () => { try { return [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join(''); } catch { return String(Math.random()).slice(2, 12); } };
const findUser = id => {
  const all = users(), s = String(id).trim().toLowerCase();
  if (s.includes('@')) return Object.entries(all).find(([, u]) => (u.email || '').toLowerCase() === s) || null;
  const p = normPhone(s); return all[p] ? [p, all[p]] : null;
};
const sessionId = () => { try { return localStorage.getItem(SK) || sessionStorage.getItem(SK); } catch { return null; } };
const setSession = (id, remember) => { try { localStorage.removeItem(SK); sessionStorage.removeItem(SK); (remember ? localStorage : sessionStorage).setItem(SK, id); } catch {} };
const current = () => { const id = sessionId(), u = id && users()[id]; return u ? { id, name: u.name, phone: u.phone, email: u.email || '', address: u.address || '', since: u.ts } : null; };

/* ---- BACKEND: replace these three with calls to your server when you have one ---- */
async function apiSignup({ name, phone, email, password, remember }) {
  const id = normPhone(phone), all = users();
  if (all[id]) return { err: ['phone', 'An account with this phone number already exists. Try logging in.'] };
  if (email && Object.values(all).some(u => (u.email || '').toLowerCase() === email.toLowerCase())) return { err: ['email', 'That email is already used on this device.'] };
  const salt = newSalt();
  all[id] = { name, phone: id, email, address: '', salt, hash: await hash(password, salt), ts: Date.now() };
  if (!saveUsers(all)) return { err: ['name', 'Could not save on this device. Please allow site storage and try again.'] };
  setSession(id, remember); return { ok: true };
}
async function apiLogin({ id, password, remember }) {
  const f = findUser(id); if (!f) return { err: ['id', 'No account found with that phone or email. Try signing up.'] };
  if (await hash(password, f[1].salt) !== f[1].hash) return { err: ['password', 'That password is not right. Please try again.'] };
  setSession(f[0], remember); return { ok: true };
}
async function apiUpdate(patch) {
  const c = current(); if (!c) return { err: ['name', 'Please log in again.'] };
  const all = users(); const u = all[c.id];
  const np = normPhone(patch.phone);
  if (np !== c.id && all[np]) return { err: ['phone', 'Another account already uses that phone number.'] };
  Object.assign(u, { name: patch.name, email: patch.email, address: patch.address, phone: np });
  if (np !== c.id) { delete all[c.id]; all[np] = u; const keepLocal = !!localStorage.getItem(SK); setSession(np, keepLocal); }
  saveUsers(all); return { ok: true };
}
function logout() { try { localStorage.removeItem(SK); sessionStorage.removeItem(SK); } catch {} }
window.ZACCT = { current, logout };

/* ---------- shared: header button + checkout prefill ---------- */
function header() {
  const u = current();
  $$('[data-acct]').forEach(a => {
    const first = u ? u.name.split(' ')[0] : '';
    a.innerHTML = u ? `<span class="ai av" aria-hidden="true">${esc((u.name[0] || '?').toUpperCase())}</span><span class="lab an">${esc(first)}</span>` : '<span class="ai" aria-hidden="true">👤</span><span class="lab an">Log in</span>';
    a.setAttribute('aria-label', u ? 'My account (' + u.name + ')' : 'Log in or sign up');
    a.classList.toggle('in', !!u);
  });
}
function prefill() {
  const u = current(); if (!u || !window.ZEE) return;
  const co = ZEE.getCo(), p = {};
  if (!co.name) p.name = u.name; if (!co.phone) p.phone = u.phone; if (!co.address && u.address) p.address = u.address;
  if (Object.keys(p).length) ZEE.setCo(p);
}
const boot = () => { header(); prefill(); initPage(); };
window.ZEE ? boot() : document.addEventListener('zee:ready', boot, { once: true });

/* ---------- account page ---------- */
function initPage() {
  const root = $('#acct'); if (!root) return;
  const { toast, burst, swap, SITE } = window.ZEE;
  const authV = $('[data-view=auth]', root), profV = $('[data-view=profile]', root), card = $('.auth-card', root);
  let tab = 'login';

  const show = v => {
    const prof = v === 'profile';
    authV.hidden = prof; profV.hidden = !prof;
    if (prof) drawProfile();
    header();
    const el = prof ? profV : authV;
    if (!reduce) el.animate([{ opacity: 0, filter: 'blur(8px)', transform: 'translateY(10px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  /* tabs with a sliding indicator */
  const tabs = $$('[data-tab]', root), ind = $('.tab-ind', root), forms = { login: $('#fLogin'), signup: $('#fSignup') };
  const setTab = t => {
    tab = t; tabs.forEach((b, i) => { const on = b.dataset.tab === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); if (on) ind.style.transform = `translateX(${i * 100}%)`; });
    Object.entries(forms).forEach(([k, f]) => {
      const on = k === t; if (on === !f.hidden) return;
      f.hidden = !on;
      if (on && !reduce) f.animate([{ opacity: 0, filter: 'blur(6px)', transform: 'translateX(' + (t === 'signup' ? 16 : -16) + 'px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
    $('[data-title]', root).textContent = t === 'login' ? 'Welcome back' : 'Join the family';
    $('[data-sub]', root).textContent = t === 'login' ? 'Log in to see your orders and check out faster.' : 'Create an account to save your details and see your orders.';
  };
  tabs.forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
  $$('[data-goto]', root).forEach(b => b.addEventListener('click', () => setTab(b.dataset.goto)));

  /* errors: shake the card, mark the field */
  const clearErr = f => { $$('.err', f).forEach(e => e.textContent = ''); $$('.bad', f).forEach(i => i.classList.remove('bad')); };
  const fail = (f, field, msg) => {
    const inp = $(`[name=${field}]`, f), e = $(`[data-err=${field}]`, f);
    if (e) e.textContent = msg; if (inp) { inp.classList.add('bad'); inp.focus({ preventScroll: true }); }
    card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  };
  document.addEventListener('input', e => { const f = e.target.closest('form'); if (f && root.contains(f) && e.target.classList.contains('bad')) { e.target.classList.remove('bad'); const x = $(`[data-err=${e.target.name}]`, f); if (x) x.textContent = ''; } });

  $('[data-forgot]', root).addEventListener('click', () => { const f = $('.forgot', root); f.hidden = !f.hidden; });
  $('[data-forgot-wa]', root).addEventListener('click', () => ZEE.openUrl(ZEE.waUrl('Hello ' + SITE.brand + '! I forgot my password for my website account. Can you help me?')));
  /* show / hide password: icons swap with a soft blur */
  $$('.eye', root).forEach(b => b.addEventListener('click', () => {
    const inp = b.parentElement.querySelector('input'), show = inp.type === 'password';
    inp.type = show ? 'text' : 'password'; b.classList.toggle('on', show); b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  }));
  /* password strength */
  const meter = $('#pwMeter'), pw = $('#fSignup [name=password]');
  const score = v => { let s = 0; if (v.length >= 6) s++; if (v.length >= 10) s++; if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++; if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) s++; return v ? Math.max(1, s) : 0; };
  pw.addEventListener('input', () => { const s = score(pw.value); meter.dataset.s = s; $('span', meter).textContent = ['', 'Weak', 'Okay', 'Good', 'Strong'][s]; });

  /* success overlay: the check draws itself */
  const success = async (title, text) => {
    const o = $('.okv', root); $('h3', o).textContent = title; $('p', o).textContent = text;
    o.classList.add('show'); const r = card.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 120);
    await sleep(1500); o.classList.remove('show');
  };
  const busy = (btn, on, label) => { btn.disabled = on; btn.classList.toggle('busy', on); if (on) { btn._t = btn.textContent; swap(btn, label); } else swap(btn, btn._t || btn.textContent); };

  $('#fLogin').addEventListener('submit', async e => {
    e.preventDefault(); const f = e.currentTarget, btn = $('[type=submit]', f); clearErr(f);
    const id = f.id.value.trim(), password = f.password.value;
    if (!id) return fail(f, 'id', 'Enter your phone number or email.');
    if (!password) return fail(f, 'password', 'Enter your password.');
    busy(btn, true, 'Logging in…'); await sleep(550);
    const r = await apiLogin({ id, password, remember: f.remember.checked });
    busy(btn, false);
    if (r.err) return fail(f, ...r.err);
    prefill(); f.reset(); await success('You’re in!', 'Welcome back 💛'); show('profile');
  });
  $('#fSignup').addEventListener('submit', async e => {
    e.preventDefault(); const f = e.currentTarget, btn = $('[type=submit]', f); clearErr(f);
    const name = f.name.value.trim(), phone = f.phone.value.trim(), email = f.email.value.trim(), password = f.password.value;
    if (name.length < 2) return fail(f, 'name', 'Please enter your name.');
    if (!validPhone(phone)) return fail(f, 'phone', 'Enter an 11-digit phone number, e.g. 08012345678.');
    if (email && !validEmail(email)) return fail(f, 'email', 'That email doesn’t look right.');
    if (password.length < 6) return fail(f, 'password', 'Use at least 6 characters.');
    if (!f.terms.checked) return fail(f, 'terms', 'Please tick the box to continue.');
    busy(btn, true, 'Creating account…'); await sleep(650);
    const r = await apiSignup({ name, phone, email, password, remember: true });
    busy(btn, false);
    if (r.err) return fail(f, ...r.err);
    prefill(); const gift = SITE.promos && SITE.promos.WELCOME;
    if (gift) ZEE.setCo({ promo: 'WELCOME' });
    f.reset(); meter.dataset.s = 0; $('span', meter).textContent = '';
    await success('Account created!', gift ? 'Your welcome gift (' + gift.label + ') is ready in your basket.' : 'Welcome to the family 💛'); show('profile');
  });

  /* ---------- profile ---------- */
  function drawProfile() {
    const u = current(); if (!u) { show('auth'); return; }
    let n = 0; try { n = JSON.parse(localStorage.getItem('gc_orders') || '[]').length; } catch {}
    let sv = 0; try { sv = JSON.parse(localStorage.getItem('gc_fav') || '[]').length; } catch {}
    profV.innerHTML = `
      <div class="pf-top"><span class="pf-av">${esc((u.name[0] || '?').toUpperCase())}</span>
        <div><h3>Hi, ${esc(u.name.split(' ')[0])} 👋</h3><p>${esc(u.phone)}${u.email ? ' · ' + esc(u.email) : ''}</p></div></div>
      <div class="pf-stats"><a href="orders.html"><b>${n}</b><span>Orders</span></a><a href="menu.html#saved"><b>${sv}</b><span>Saved treats</span></a><a href="cake-builder.html"><b>🎨</b><span>Cake builder</span></a></div>
      <form id="fProfile" novalidate>
        <h4>My details</h4>
        <div class="fld"><label for="pn">Full name</label><input id="pn" name="name" value="${esc(u.name)}" autocomplete="name"><small class="err" data-err="name"></small></div>
        <div class="fld"><label for="pp">Phone</label><input id="pp" name="phone" type="tel" value="${esc(u.phone)}" autocomplete="tel"><small class="err" data-err="phone"></small></div>
        <div class="fld"><label for="pe">Email (optional)</label><input id="pe" name="email" type="email" value="${esc(u.email)}" autocomplete="email"><small class="err" data-err="email"></small></div>
        <div class="fld"><label for="pa">Default delivery address</label><textarea id="pa" name="address" rows="2" autocomplete="street-address">${esc(u.address)}</textarea></div>
        <button class="btn" type="submit">Save changes</button>
      </form>
      <button class="btn ghost out" type="button" data-logout>Log out</button>`;
    const f = $('#fProfile', profV);
    f.addEventListener('submit', async e => {
      e.preventDefault(); clearErr(f); const btn = $('[type=submit]', f);
      if (f.name.value.trim().length < 2) return fail(f, 'name', 'Please enter your name.');
      if (!validPhone(f.phone.value)) return fail(f, 'phone', 'Enter an 11-digit phone number.');
      if (f.email.value.trim() && !validEmail(f.email.value.trim())) return fail(f, 'email', 'That email doesn’t look right.');
      const r = await apiUpdate({ name: f.name.value.trim(), phone: f.phone.value, email: f.email.value.trim(), address: f.address.value.trim() });
      if (r.err) return fail(f, ...r.err);
      const c = current(); ZEE.setCo({ name: c.name, phone: c.phone, address: c.address });
      header(); swap(btn, 'Saved ✓'); setTimeout(() => swap(btn, 'Save changes'), 1600); toast('✓ Details saved');
    });
    $('[data-logout]', profV).addEventListener('click', () => { logout(); header(); setTab('login'); show('auth'); toast('You are logged out'); });
  }

  setTab(location.hash === '#signup' ? 'signup' : 'login');
  show(current() ? 'profile' : 'auth');
}
})();
