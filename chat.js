/* =========================================================
   Zee Signature Bakes — chat (v8)
   A gooey chat button: pick "Chat here" (in-app assistant) or WhatsApp.
   The in-app chat answers common questions instantly. It has no live server:
   "Send to baker" forwards the chat to WhatsApp (the baker replies there).
   ========================================================= */
(() => {
'use strict';
const start = () => {
  const { SITE, P, byId, money, esc, openUrl, waUrl, openStatus, toast, swap, $, $$ } = window.ZEE;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'gc_chat';
  const who = () => { try { return window.ZACCT && ZACCT.current(); } catch { return null; } };
  const first = () => { const u = who(); return u && u.name ? u.name.split(' ')[0] : ''; };
  let msgs = []; try { msgs = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(msgs)) msgs = []; } catch { msgs = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(msgs.slice(-60))); } catch {} };

  /* ---------- markup ---------- */
  const wrap = document.createElement('div');
  wrap.innerHTML = `
  <div class="chat" id="chat">
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter></defs></svg>
    <div class="goo" aria-hidden="true"><i class="gb g2"></i><i class="gb g1"></i><i class="gb g0"></i></div>
    <a class="wa gopt o2" href="${waUrl('Hello ' + SITE.brand + '! I would like to make an enquiry.')}" target="_blank" rel="noopener" tabindex="-1"><span class="gi" aria-hidden="true">🟢</span><span class="gl">WhatsApp</span></a>
    <button class="gopt o1" type="button" data-chat-open tabindex="-1"><span class="gi" aria-hidden="true">💬</span><span class="gl">Chat here</span></button>
    <button class="cfab" type="button" aria-expanded="false" aria-controls="cpanel" aria-label="Chat with us"><span class="ic i1" aria-hidden="true">💬</span><span class="ic i2" aria-hidden="true">✕</span></button>
  </div>
  <section class="cpanel" id="cpanel" role="dialog" aria-label="Chat with ${esc(SITE.brand)}" aria-hidden="true">
    <header class="ch"><div class="avg" aria-hidden="true"><span>👩🏽‍🍳</span><span>🎂</span><span>🛵</span></div>
      <div class="cht"><b>${esc(SITE.brand)}</b><small data-chat-status></small></div>
      <button class="x" type="button" data-chat-close aria-label="Close chat">×</button></header>
    <div class="cmsgs" id="cmsgs" aria-live="polite"></div>
    <div class="cquick" id="cquick"></div>
    <form class="cform" id="cform" autocomplete="off"><input id="cin" placeholder="Type your message…" aria-label="Type your message" maxlength="300"><button class="csend" type="submit" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5L21 3l-6.5 18-3-7.5z"/></svg></button></form>
    <button class="ctowa" type="button" data-chat-wa>🟢 Send this chat to the baker on WhatsApp</button>
  </section>`;
  document.body.append(...wrap.children);
  const chat = $('#chat'), fab = $('.cfab', chat), panel = $('#cpanel'), box = $('#cmsgs'), form = $('#cform'), input = $('#cin');

  /* ---------- menu (gooey) ---------- */
  const setMenu = on => {
    chat.classList.toggle('open', on); fab.setAttribute('aria-expanded', String(on));
    $$('.gopt', chat).forEach(b => b.tabIndex = on ? 0 : -1);
  };
  const setPanel = on => {
    panel.classList.toggle('show', on); panel.setAttribute('aria-hidden', String(!on));
    chat.classList.toggle('busy', on); document.body.classList.toggle('chat-on', on);
    if (on) { setMenu(false); status(); render(true); setTimeout(() => input.focus({ preventScroll: true }), 260); }
  };
  fab.addEventListener('click', () => { if (panel.classList.contains('show')) setPanel(false); else setMenu(!chat.classList.contains('open')); });
  $('[data-chat-open]', chat).addEventListener('click', () => setPanel(true));
  $('[data-chat-close]', panel).addEventListener('click', () => setPanel(false));
  $('.wa', chat).addEventListener('click', () => setMenu(false));
  document.addEventListener('click', e => { if (chat.classList.contains('open') && !chat.contains(e.target)) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); if (panel.classList.contains('show')) { setPanel(false); fab.focus(); } } });
  document.addEventListener('click', e => { const a = e.target.closest('[data-open-chat]'); if (a) { e.preventDefault(); setPanel(true); } });

  function status() {
    const s = openStatus(); const el = $('[data-chat-status]', panel);
    el.textContent = (s.open ? '🟢 ' : '🔴 ') + s.text + ' · replies instantly';
  }

  /* ---------- messages ---------- */
  const time = ts => new Date(ts).toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit' });
  const bubble = m => `<div class="m ${m.r}"><div class="mb2">${m.h}</div><small>${time(m.t)}</small></div>`;
  function render(scroll) {
    if (!msgs.length) welcome(true);
    box.innerHTML = msgs.map(bubble).join('');
    quick(); if (scroll) box.scrollTop = box.scrollHeight;
  }
  const push = (r, h, animate = true) => {
    const m = { r, h, t: Date.now() }; msgs.push(m); save();
    const d = document.createElement('div'); d.innerHTML = bubble(m); const el = d.firstElementChild;
    box.append(el); if (animate && !reduce) el.classList.add('in');
    box.scrollTo({ top: box.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  };
  const welcome = silent => {
    const n = first();
    msgs.push({ r: 'bot', t: Date.now(), h: `Hi${n ? ' ' + esc(n) : ''}! 👋 I’m the ${esc(SITE.brand)} assistant. Ask me about the menu, delivery, opening hours or custom cakes. For anything else, tap <b>Send to baker</b> and she’ll reply on WhatsApp.` });
    save();
  };
  const QUICK = [['🍰 See the menu', 'menu'], ['🛵 Delivery fees', 'delivery'], ['🕖 Opening hours', 'hours'], ['🎨 Custom cake', 'custom cake'], ['🎉 Party order', 'party'], ['👩🏽‍🍳 Talk to the baker', 'baker']];
  function quick() { $('#cquick').innerHTML = QUICK.map(([l, q]) => `<button type="button" data-q="${esc(q)}">${l}</button>`).join(''); }

  /* ---------- the assistant ---------- */
  const link = (href, text) => `<a href="${href}">${text}</a>`;
  function answer(text) {
    const t = text.toLowerCase(), has = (...w) => w.some(x => t.includes(x));
    if (t === 'baker' || has('talk to the baker', 'real person', 'human', 'speak to', 'baker')) return `Sure! The baker replies on WhatsApp. <button type="button" class="act" data-act="wa">🟢 Open WhatsApp</button>`;
    if (/^(hi|hey|hello|good (morning|afternoon|evening)|yo)\b/.test(t)) return `Hello${first() ? ' ' + esc(first()) : ''}! 😊 What would you like today? Try the buttons below.`;
    if (has('hour', 'open', 'close', 'time')) { const s = openStatus(); return `We are ${s.open ? '<b>open now</b>' : '<b>closed</b> right now'} (${esc(s.text)}).<br>${SITE.hours.map(esc).join('<br>')}`; }
    if (has('deliver', 'fee', 'shipping', 'dispatch', 'area')) return `🛵 Delivery fees:<br>${SITE.delivery.areas.map(a => `• ${esc(a[0])}: ${a[2] ? 'quoted by the baker' : money(a[1])}`).join('<br>')}<br>${SITE.delivery.freeAbove ? `Free delivery from ${money(SITE.delivery.freeAbove)}.` : ''} Choose Delivery in your <button type="button" class="act" data-open-cart>basket</button> to see yours.`;
    if (has('pay', 'transfer', 'cash', 'account number')) return `💳 You can pay by <b>bank transfer</b> or <b>cash</b> on pickup or delivery. For transfers, the baker sends her account details on WhatsApp once she confirms your order.`;
    if (has('promo', 'code', 'discount', 'coupon', 'offer')) return `🏷 Got a promo code? Type it in your basket under “Promo code” and tap Apply. New here? ${link('account.html', 'Sign up')} and watch for a welcome gift.`;
    if (has('custom', 'birthday', 'wedding', 'design') || (has('cake') && has('order', 'make', 'want', 'need'))) return `🎂 You can design your own cake with the ${link('cake-builder.html', 'Cake builder')}: pick the flavour, size, colour and message, then send it to the baker. Please order custom cakes 2+ days ahead.`;
    if (has('party', 'guests', 'small chop', 'event', 'owambe')) return `🎉 Try the ${link('party.html', 'Party planner')}. Tell it how many guests are coming and it suggests what to order.`;
    if (has('track', 'status', 'my order', 'history', 'orders')) return `🧾 See everything you have ordered on the ${link('orders.html', 'My orders')} page.`;
    if (has('where', 'address', 'location', 'sapele', 'visit', 'find you')) return `📍 We are in ${esc(SITE.address)}. For pickup, the baker confirms the exact spot on WhatsApp.`;
    if (has('phone', 'call', 'number', 'contact')) return `📞 Call or WhatsApp <b>${esc(SITE.phone)}</b>, or use the ${link('contact.html', 'contact page')}.`;
    const words = s => s.toLowerCase().replace(/\(.*?\)/g, '').split(/[^a-z]+/).filter(w => w.length >= 4);
    const hits = P.filter(p => words(p.n).some(w => t.includes(w)));
    if (hits.length) {
      const list = hits.slice(0, 4).map(p => `• ${link('product.html?id=' + p.id, esc(p.n))}: ${money(p.p)}${p.out ? ' (sold out today)' : ''}`).join('<br>');
      return `Here’s what I found:<br>${list}<br><small>Prices are estimates; the baker confirms.</small>`;
    }
    if (has('menu', 'price', 'cost', 'how much', 'what do you', 'sell', 'food', 'order')) return `🍰 Have a look at the ${link('menu.html', 'full menu')}: cakes, donuts, shawarma, meat pie, chin chin, puff-puff and more. Tap anything to see ingredients and add it to your order.`;
    if (has('thank', 'thanks', 'nice', 'great')) return `You’re welcome! 💛 Anything else I can help with?`;
    return `I’m not sure about that one 🤔. Tap <b>Send to baker</b> below and she’ll reply on WhatsApp, or try one of the buttons.`;
  }
  let typing = null;
  function say(text, key) {
    if (typing) return;
    push('me', esc(text));
    const dots = document.createElement('div'); dots.className = 'm bot typing'; dots.innerHTML = '<div class="mb2"><span class="shim">typing…</span></div>';
    box.append(dots); box.scrollTo({ top: box.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
    typing = setTimeout(() => { dots.remove(); typing = null; push('bot', answer(key || text)); }, reduce ? 50 : 650 + Math.random() * 450);
  }
  form.addEventListener('submit', e => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; say(v); });
  $('#cquick').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; say(b.textContent.replace(/^[^A-Za-z]+/, '').trim(), b.dataset.q); });

  /* ---------- hand over to WhatsApp ---------- */
  function toWa() {
    const mine = msgs.filter(m => m.r === 'me').map(m => '• ' + m.h.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'"));
    const u = who(), nm = u && u.name ? `\n\n— ${u.name}${u.phone ? ', ' + u.phone : ''}` : '';
    const m = `Hello ${SITE.brand}! 👋 I was chatting on your website.${mine.length ? '\n\nMy messages:\n' + mine.slice(-6).join('\n') : ' I have a question.'}${nm}`;
    openUrl(waUrl(m));
  }
  $('[data-chat-wa]', panel).addEventListener('click', toWa);
  panel.addEventListener('click', e => { if (e.target.closest('[data-act=wa]')) toWa(); if (e.target.closest('[data-open-cart]')) { setPanel(false); } });
  box.addEventListener('click', e => { if (e.target.closest('a')) setTimeout(() => setPanel(false), 50); });
  status();
};
window.ZEE ? start() : document.addEventListener('zee:ready', start, { once: true });
})();
