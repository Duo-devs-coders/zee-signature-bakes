/* =========================================================
   Zee Signature Bakes — site script (v2, no libraries)
   1) EDIT SITE below (name, phone, WhatsApp, email, address)
   2) EDIT the menu list P and the ingredient list INFO
   ========================================================= */
(() => {
'use strict';

/* ---------- 1. SITE SETTINGS (edit me) ---------- */
const SITE = {
  brand: 'Zee Signature Bakes',
  sub: 'Cakes · Pastries · Treats',
  tagline: 'Where luxury meets sweetness',
  phone: '0810 269 5233',             // 08102695233
  whatsapp: '2348102695233',           // country code + number without the leading 0, no "+" or spaces
  address: 'Sapele, Delta State',
  hours: ['Mon – Sat · 7am – 8pm', 'Sunday · 10am – 6pm'],   // placeholder hours until the baker confirms
  open: { week: [7, 20], sun: [10, 18] },   // 24h opening hours, used for the Open now / Closed badge
  social: { instagram: '#', facebook: '#', tiktok: 'https://www.tiktok.com/search?q=Zee%20Signature%20Bakes' },
  tiktokName: 'Zee Signature Bakes',
  // Delivery areas: [name, fee in Naira, quoteOnly?]. PLACEHOLDER fees until the baker confirms.
  delivery: { areas: [['Sapele town centre', 1000], ['Amukpe', 1500], ['Elume / Ugborhen', 2000], ['Another area (baker will quote)', 0, true]], freeAbove: 30000 },
  // Promo codes. pct = percent off, off = Naira off. Sample codes: change or delete.
  promos: { ZEE10: { pct: 10, label: '10% off' }, WELCOME: { off: 500, label: '₦500 off' } },
  // Announcement ribbon at the top (set text to '' to hide it)
  announce: { text: '🎂 Custom cakes: order 2+ days ahead.', link: 'cake-builder.html', linkText: 'Design yours →' },
  // Sold out today? Add item ids here, e.g. ['meat-pie'] (a whole group like 'cakes' hides nothing; use item ids)
  soldOut: [],
  // Optional: paste a Formspree / Getform URL here so the Order-page form (with photos) lands in an inbox.
  formEndpoint: ''
};

/* ---------- 2. MENU (mock listings — prices in Naira) ----------
   [id, category, name, description, price, emoji, tag, flags]
   flags: r = shows in the 3D ring, f = shows in "Customer favourites"
   Photo for any item: images/<id>.jpg */
const CATS = {
  breads: { label: 'Bakes & Sweets', emoji: '🧇', page: 'breads.html' },
  cakes:  { label: 'Cakes', emoji: '🎂', page: 'cakes.html' },
  donuts: { label: 'Donuts', emoji: '🍩', page: 'donuts.html' },
  snacks: { label: 'Pastries & Savoury', emoji: '🌯', page: 'snacks.html' }
};
const P = [
  ['banana-bread','breads','Banana Bread','Moist ripe-banana loaf with a hint of cinnamon.',3500,'🍌','Fresh','f'],
  ['cinnamon-rolls','breads','Cinnamon Rolls (4)','Warm swirls with a sweet cream glaze.',4500,'🌀','Fresh','rf'],
  ['waffles','breads','Waffles','Crisp golden waffles topped with fresh strawberries.',3000,'🧇','New',''],

  ['vanilla-cake','cakes','Vanilla Cake','Soft vanilla sponge with silky cream. Our signature.',15000,'🎂','Signature','rf'],
  ['red-velvet-cake','cakes','Red Velvet Cake','Velvety crumb, tangy cream-cheese icing.',20000,'🍰','',''],
  ['chocolate-cake','cakes','Chocolate Cake','Moist chocolate layers with glossy ganache.',18000,'🎂','','r'],
  ['strawberry-cake','cakes','Strawberry Cake','Fresh strawberry flavour with pink cream.',18000,'🍓','',''],
  ['caramel-cake','cakes','Caramel Cake','Buttery caramel sponge and caramel drizzle.',18000,'🍮','',''],
  ['coconut-cake','cakes','Coconut Cake','Light sponge with creamy coconut.',17000,'🥥','',''],
  ['cookies-cream-cake','cakes','Cookies & Cream Cake','Crushed cookies folded into vanilla cream.',19000,'🍪','',''],

  ['milky-caramel-donut','donuts','Milky Caramel Donut','Pillowy dough, milky caramel glaze and a caramel drizzle.',1200,'🍩','Bestseller','rf'],
  ['choco-glazed','donuts','Chocolate Glazed','Classic ring dipped in smooth chocolate.',1000,'🍩','',''],
  ['strawberry-sprinkle','donuts','Strawberry Sprinkle','Pink strawberry glaze with rainbow sprinkles.',1000,'🍩','',''],
  ['oreo-crunch-donut','donuts','Oreo Crunch','Cream glaze rolled in crunchy cookie crumbs.',1300,'🍩','',''],
  ['choco-filled-donut','donuts','Chocolate-Filled','Soft donut stuffed with chocolate cream.',1500,'🍩','',''],
  ['classic-sugar-donut','donuts','Classic Sugar Ring','Simple, sweet and sugar-dusted.',800,'🍩','',''],
  ['coconut-dream-donut','donuts','Coconut Dream','Vanilla glaze with toasted coconut.',1100,'🥥','',''],
  ['donut-box','donuts','Mixed Donut Box (6)','Donuts of all kinds, six assorted flavours. Perfect for sharing.',6500,'🍩','Party','r'],

  ['chicken-shawarma','snacks','Premium Shawarma','Seasoned grilled filling, crunchy veg and creamy sauce in a toasted wrap.',3500,'🌯','Hot','rf'],
  ['meat-pie','snacks','Juicy Meat Pie','Flaky pastry, spiced minced beef, potato and carrot.',1000,'🥧','Naija classic','rf'],
  ['egg-roll','snacks','Egg Roll','Soft, slightly sweet dough around a boiled egg.',800,'🥚','',''],
  ['chin-chin','snacks','Chin Chin (pack)','Crunchy nutmeg-spiced fried dough bites.',2000,'🥨','Crunchy','f'],
  ['puff-puff','snacks','Spicy Puff-Puff (bag of 12)','Golden, fluffy fried dough balls with a spicy kick.',1500,'🧆','Spicy',''],
  ['bbq-fish','snacks','BBQ Spicy Grilled Fish','Whole fish grilled in spicy BBQ sauce, served with salad and pepper sauce.',8000,'🐟','Special','rf']
].map(([id, c, n, d, p, e, t, x]) => ({ id, c, n, d, p, e, t, x, out: SITE.soldOut.includes(id) }));
const byId = Object.fromEntries(P.map(p => [p.id, p]));

/* Families: one card on the menu, then the customer picks the type on the product page.
   [id, name, description, [variant ids]] — add/remove ids here to regroup. */
const FAM = [
  ['cakes', 'Cakes', 'Pick your flavour: vanilla, red velvet, chocolate, strawberry, caramel, coconut or cookies & cream.', ['vanilla-cake', 'red-velvet-cake', 'chocolate-cake', 'strawberry-cake', 'caramel-cake', 'coconut-cake', 'cookies-cream-cake']],
  ['donuts', 'Donuts of all kinds', 'Milky caramel, chocolate, strawberry and more. Choose your flavour.', ['milky-caramel-donut', 'choco-glazed', 'strawberry-sprinkle', 'oreo-crunch-donut', 'choco-filled-donut', 'classic-sugar-donut', 'coconut-dream-donut']]
].map(([id, n, d, v]) => ({ id, n, d, v }));
FAM.forEach(f => f.v.forEach(i => { if (byId[i]) byId[i].fam = f; }));
/* Collapse variants into one entry per family (first variant stands in for the card). */
function collapse(list) {
  const seen = new Set(), out = [];
  list.forEach(p => {
    if (!p.fam) { out.push(p); return; }
    if (seen.has(p.fam.id)) return; seen.add(p.fam.id);
    const vs = p.fam.v.map(i => byId[i]).filter(Boolean), pr = vs.map(v => v.p);
    out.push({ ...p, isFam: true, n: p.fam.n, d: p.fam.d, p: Math.min(...pr), from: Math.min(...pr) !== Math.max(...pr), count: vs.length, t: vs.length + ' types', out: vs.every(v => v.out) });
  });
  return out;
}

/* Ingredients shown on each product page.
   Format: id: [ingredients text, [things a customer can tap to REMOVE]] */
const SHAW = 'Toasted flatbread wrap, cabbage, carrots, cucumber, tomatoes, onions, garlic sauce, ketchup, mayonnaise, hot pepper';
const SHAW_RM = ['Onions', 'Cabbage', 'Carrots', 'Cucumber', 'Tomatoes', 'Garlic sauce', 'Ketchup', 'Mayonnaise', 'Hot pepper'];
const INFO = {
  'agege-bread': ['Wheat flour, water, yeast, sugar, salt, butter', []],
  'milk-bread': ['Wheat flour, fresh milk, sugar, yeast, butter, eggs, salt', []],
  'sugar-bread': ['Wheat flour, sugar, yeast, butter, milk, salt', []],
  'coconut-bread': ['Wheat flour, coconut flakes, coconut milk, sugar, yeast, butter, salt', ['Coconut flakes on top']],
  'banana-bread': ['Ripe bananas, wheat flour, sugar, eggs, butter, cinnamon, baking powder', ['Cinnamon']],
  'wheat-loaf': ['Whole wheat flour, oats, mixed seeds, yeast, honey, salt', ['Seed topping']],
  'garlic-baguette': ['Baguette, butter, garlic, parsley, salt', ['Garlic', 'Parsley']],
  'burger-buns': ['Wheat flour, milk, butter, yeast, egg, sugar, sesame seeds', ['Sesame seeds']],
  'butter-croissant': ['Wheat flour, butter, milk, yeast, sugar, salt', []],
  'vanilla-cupcakes': ['Flour, sugar, eggs, butter, milk, vanilla, buttercream, sprinkles', ['Sprinkles']],
  'red-velvet-cupcakes': ['Flour, cocoa, buttermilk, eggs, butter, sugar, red food colouring, cream cheese frosting', ['Cream cheese frosting']],
  'choco-cupcakes': ['Flour, cocoa, eggs, butter, sugar, milk, chocolate frosting', ['Chocolate frosting']],
  'oreo-cupcakes': ['Flour, sugar, eggs, butter, milk, crushed Oreo cookies, cookies-and-cream frosting', ['Oreo crumbs']],
  'birthday-cake': ['Vanilla sponge, buttercream, sugar decorations (flavour and colours chosen by you)', []],
  'chocolate-cake': ['Flour, cocoa, eggs, butter, sugar, milk, chocolate ganache', ['Chocolate drip']],
  'red-velvet-cake': ['Flour, cocoa, buttermilk, eggs, butter, sugar, red food colouring, cream cheese icing', ['Red velvet crumbs']],
  'fruit-cake': ['Flour, mixed dried fruit, cherries, butter, eggs, brown sugar, mixed spice', ['Cherries', 'Raisins']],
  'cinnamon-rolls': ['Flour, milk, butter, sugar, yeast, cinnamon, cream glaze', ['Cream glaze', 'Cinnamon']],
  'milky-caramel-donut': ['Flour, milk, yeast, sugar, eggs, butter, caramel, milk glaze', ['Caramel drizzle']],
  'choco-glazed': ['Flour, milk, yeast, sugar, eggs, butter, chocolate glaze', []],
  'strawberry-sprinkle': ['Flour, milk, yeast, sugar, eggs, butter, strawberry glaze, sprinkles', ['Sprinkles']],
  'oreo-crunch-donut': ['Flour, milk, yeast, sugar, eggs, butter, cream glaze, crushed Oreo cookies', ['Oreo crumbs']],
  'choco-filled-donut': ['Flour, milk, yeast, sugar, eggs, butter, chocolate cream filling', []],
  'classic-sugar-donut': ['Flour, milk, yeast, sugar, eggs, butter', []],
  'coconut-dream-donut': ['Flour, milk, yeast, sugar, eggs, butter, vanilla glaze, toasted coconut', ['Toasted coconut']],
  'donut-box': ['Assorted donuts: milky caramel, chocolate, strawberry, Oreo, sugar and coconut', []],
  'chicken-shawarma': ['Grilled chicken, ' + SHAW, SHAW_RM],
  'beef-shawarma': ['Spiced beef, ' + SHAW, SHAW_RM],
  'meat-pie': ['Flour, butter, minced beef, potatoes, carrots, onions, curry, thyme, pepper', ['Potatoes', 'Carrots', 'Onions', 'Pepper']],
  'chicken-pie': ['Flour, butter, chicken, potatoes, carrots, onions, curry, thyme, pepper', ['Potatoes', 'Carrots', 'Onions', 'Pepper']],
  'fish-roll': ['Flour, butter, fish, onions, pepper, seasoning', ['Onions', 'Pepper']],
  'sausage-roll': ['Flour, butter, sausage meat, onions, spices', ['Onions', 'Pepper']],
  'egg-roll': ['Flour, sugar, yeast, butter, boiled egg, vegetable oil', []],
  'scotch-egg': ['Boiled egg, minced meat, breadcrumbs, seasoning, pepper, vegetable oil', ['Pepper']],
  'puff-puff': ['Flour, sugar, yeast, nutmeg, salt, vegetable oil', ['Nutmeg']],
  'chin-chin': ['Flour, sugar, butter, milk, eggs, nutmeg, vegetable oil', ['Nutmeg']],
  'nigerian-buns': ['Flour, sugar, butter, eggs, milk, nutmeg', ['Nutmeg']],
  'samosa-spring-rolls': ['Pastry sheets, vegetables, minced chicken or beef, onions, spices, dipping sauce', ['Onions', 'Pepper']],
  'small-chops-box': ['Samosas, spring rolls, puff puff, mini sausage rolls, chicken wings, dipping sauce', ['Samosas', 'Spring rolls', 'Puff puff', 'Mini sausage rolls', 'Chicken wings']]
};
Object.assign(INFO, {
  'vanilla-cake': ['Flour, sugar, eggs, butter, vanilla, milk, cream frosting', ['Cream rosettes']],
  'strawberry-cake': ['Flour, sugar, eggs, butter, strawberries, milk, strawberry cream frosting', ['Fresh strawberries on top']],
  'caramel-cake': ['Flour, sugar, eggs, butter, milk, caramel, caramel cream frosting', ['Caramel drizzle']],
  'coconut-cake': ['Flour, sugar, eggs, butter, coconut milk, desiccated coconut, cream frosting', ['Coconut flakes on top']],
  'cookies-cream-cake': ['Flour, sugar, eggs, butter, milk, crushed cookies, cookies-and-cream frosting', ['Cookie crumbs']],
  'chocolate-cake': ['Flour, cocoa, eggs, butter, sugar, milk, chocolate ganache', ['Ganache drip']],
  'waffles': ['Flour, eggs, milk, butter, sugar, baking powder, strawberries', ['Strawberries', 'Syrup']],
  'chicken-shawarma': ['Seasoned grilled filling, ' + SHAW, SHAW_RM],
  'bbq-fish': ['Whole fish, BBQ spice blend, pepper, onions, tomatoes, lettuce, pepper sauce', ['Onions', 'Tomatoes', 'Lettuce', 'Pepper sauce']]
});
const NOTE = {
  breads: 'Baked fresh daily.',
  cakes: 'Made to order — confirm timing with the baker.',
  donuts: 'Made fresh daily and best enjoyed the same day.',
  snacks: 'Made fresh. For party quantities, tell the baker the date.'
};

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => '₦' + Number(n).toLocaleString('en-NG');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const page = document.body.dataset.page || 'index';
/* text swap: old text blurs out, new text blurs in (used on buttons) */
function swap(el, text) {
  if (!el || el.textContent === text) return;
  if (reduce) { el.textContent = text; return; }
  el.classList.add('sw-out');
  setTimeout(() => { el.textContent = text; el.classList.remove('sw-out'); el.classList.add('sw-in'); setTimeout(() => el.classList.remove('sw-in'), 260); }, 130);
}
/* number pop-in: the new value rises in with a soft blur */
function setNum(el, text) {
  if (!el || el.textContent === text) return;
  el.textContent = text;
  if (reduce || !el.animate) return;
  el.animate([{ opacity: .15, filter: 'blur(4px)', transform: 'translateY(55%) scale(.9)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.9,.3,1.25)' });
}
const waUrl = msg => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
const openUrl = u => { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove(); };

/* ---------- cart (lines: product + removed ingredients + note) ---------- */
const KEY = 'gc_cart2';
const load = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter(l => l && byId[l.id] && l.q > 0) : []; } catch { return []; } };
let lines = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {} };
const keyOf = (id, no, note) => id + '|' + [...no].sort().join(',') + '|' + note.trim().toLowerCase();
const cart = {
  add(id, q = 1, no = [], note = '') {
    if (byId[id] && byId[id].out) { toast('Sorry, that one is sold out today'); return; }
    note = note.trim().slice(0, 200);
    const k = keyOf(id, no, note), l = lines.find(x => x.k === k);
    if (l) l.q = Math.min(99, l.q + q); else lines.push({ k, id, q, no: [...no], note });
    save(); sync();
  },
  qty(k, d) {
    const l = lines.find(x => x.k === k); if (!l) return;
    l.q += d; if (l.q <= 0) lines = lines.filter(x => x !== l); else l.q = Math.min(99, l.q);
    save(); sync();
  },
  remove(k) { lines = lines.filter(x => x.k !== k); save(); sync(); },
  clear() { lines = []; save(); sync(); },
  count: () => lines.reduce((a, l) => a + l.q, 0),
  total: () => lines.reduce((a, l) => a + byId[l.id].p * l.q, 0)
};
addEventListener('storage', e => { if (e.key === KEY) { lines = load(); sync(); } });

function badge(bump) {
  const n = cart.count();
  $$('.badge').forEach(b => {
    setNum(b, String(n)); b.hidden = !n;
    if (bump && n) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  });
}
const thumb = p => `<span class="ph" data-e="${p.e}"><img loading="lazy" decoding="async" src="images/${p.id}.jpg" alt="" onerror="this.remove()"></span>`;
function linesHtml() {
  if (!lines.length) return `<div class="empty-cart"><p>Your order is empty.</p><p style="margin-top:12px"><a class="btn sm" href="menu.html">Browse the menu</a></p></div>
    <p class="note">Ordering a custom cake? Tap “Chat with baker” or use the order form to add up to 3 inspiration photos.</p>`;
  return `<ul class="cl">${lines.map(l => {
    const p = byId[l.id];
    const o = [l.no.length ? 'No: ' + l.no.join(', ') : '', l.note ? 'Note: ' + l.note : ''].filter(Boolean).map(esc).join('<br>');
    return `<li data-row="${esc(l.k)}">${thumb(p)}<div><span class="nm">${esc(p.n)}</span>${o ? `<span class="opts-t">${o}</span>` : ''}<small>${money(p.p)} each</small></div>
      <div class="rt"><button type="button" class="rm" data-rm="${esc(l.k)}" aria-label="Remove ${esc(p.n)}">×</button>
      <div class="qty"><button type="button" data-q="-1" data-k="${esc(l.k)}" aria-label="One less">−</button><span data-qv>${l.q}</span><button type="button" data-q="1" data-k="${esc(l.k)}" aria-label="One more">+</button></div>
      <strong data-lt>${money(p.p * l.q)}</strong></div></li>`;
  }).join('')}</ul>`;
}
/* Updates everything in place. The list is only rebuilt when an item is added/removed;
   plus/minus just change the numbers, so nothing flickers or reloads. */
function sync() {
  badge();
  const c = calc(), n = cart.count();
  $$('[data-total]').forEach(e => setNum(e, money(c.total) + (c.quote ? ' + delivery' : '')));
  $$('[data-sub]').forEach(e => setNum(e, money(c.sub)));
  $$('[data-fee]').forEach(e => { e.textContent = c.quote ? 'To be quoted' : c.free ? 'FREE' : money(c.fee); e.closest('.sr').hidden = co.type !== 'Delivery'; });
  $$('[data-disc]').forEach(e => { e.textContent = '−' + money(c.disc); e.closest('.sr').hidden = !c.disc; });
  $$('[data-feehint]').forEach(e => { const a = SITE.delivery.areas.find(x => x[0] === co.area); e.textContent = SITE.delivery.freeAbove ? `Free delivery on orders from ${money(SITE.delivery.freeAbove)}.` : ''; if (a && !a[2] && !c.free) e.textContent = `Delivery to ${a[0]}: ${money(a[1])}. ` + e.textContent; });
  $$('[data-items]').forEach(e => e.textContent = n);
  $$('[data-totrow],[data-co]').forEach(e => e.hidden = !lines.length);
  $$('[data-send="order"]').forEach(b => b.disabled = !lines.length);
  const sig = lines.map(l => l.k).join('\u0001');
  $$('[data-cartbox]').forEach(box => {
    if (box.dataset.sig !== sig) {
      const sc = box.closest('.dl'), top = sc ? sc.scrollTop : 0;
      box.innerHTML = linesHtml(); box.dataset.sig = sig; if (sc) sc.scrollTop = top;
      okImgs(box);
    } else {
      $$('[data-row]', box).forEach(r => {
        const l = lines.find(x => x.k === r.dataset.row); if (!l) return;
        setNum($('[data-qv]', r), String(l.q)); setNum($('[data-lt]', r), money(byId[l.id].p * l.q));
      });
    }
  });
}
/* ---------- checkout details (remembered on this device) ---------- */
const CKEY = 'gc_co';
const CO0 = { type: 'Pickup', area: '', name: '', phone: '', address: '', date: '', time: '', pay: 'Transfer', promo: '' };
let co = (() => { try { return Object.assign({}, CO0, JSON.parse(localStorage.getItem(CKEY) || '{}')); } catch { return { ...CO0 }; } })();
const saveCo = () => { try { localStorage.setItem(CKEY, JSON.stringify(co)); } catch {} };
const promoOf = c => SITE.promos[String(c || '').trim().toUpperCase()] || null;
/* subtotal, delivery fee, promo discount and total for the basket */
function calc() {
  const sub = cart.total();
  let fee = 0, quote = false;
  const area = co.type === 'Delivery' ? SITE.delivery.areas.find(a => a[0] === co.area) : null;
  if (co.type === 'Delivery') {
    if (!area || area[2]) quote = true;
    else fee = SITE.delivery.freeAbove && sub >= SITE.delivery.freeAbove ? 0 : area[1];
  }
  const pr = promoOf(co.promo);
  const disc = pr ? Math.min(sub, pr.pct ? Math.round(sub * pr.pct / 100) : (pr.off || 0)) : 0;
  return { sub, fee, quote, disc, code: pr ? co.promo.trim().toUpperCase() : '', label: pr ? pr.label : '', area: area ? area[0] : '', free: !!area && !area[2] && fee === 0, total: Math.max(0, sub - disc + fee) };
}

/* ---------- order history (saved in this browser) ---------- */
const OKEY = 'gc_orders';
const loadOrders = () => { try { const a = JSON.parse(localStorage.getItem(OKEY) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
let orders = loadOrders();
const saveOrders = () => { try { localStorage.setItem(OKEY, JSON.stringify(orders.slice(0, 50))); } catch {} };
addEventListener('storage', e => { if (e.key === OKEY) { orders = loadOrders(); syncOrders(); } });
function nextOrderId() {
  const d = new Date(), tag = String(d.getDate()).padStart(2, '0') + String(d.getMonth() + 1).padStart(2, '0');
  let n; try { n = (+localStorage.getItem('gc_seq') || 0) + 1; localStorage.setItem('gc_seq', n); } catch { n = Math.floor(Math.random() * 900) + 100; }
  return `GC-${tag}-${String(n).padStart(3, '0')}`;
}
const snap = () => lines.map(l => { const p = byId[l.id]; return { id: l.id, n: p.n, e: p.e, q: l.q, no: [...l.no], note: l.note, p: p.p }; });
const linesTotal = ls => ls.reduce((a, l) => a + l.p * l.q, 0);
const linesText = ls => ls.map((l, i) => {
  let s = `${i + 1}. ${l.n} × ${l.q} — ${money(l.p * l.q)}`;
  if (l.no && l.no.length) s += `\n   ✖ No: ${l.no.join(', ')}`;
  if (l.note) s += `\n   📝 ${l.note}`;
  return s;
}).join('\n');
const basketMsg = o => {
  const c = o.calc, k = o.co;
  let m = `Hello ${SITE.brand}! 👋 I'd like to place order ${o.id}:\n\n${linesText(o.lines)}\n\nSubtotal: ${money(c.sub)}`;
  if (k.type === 'Delivery') m += `\nDelivery${c.area ? ' (' + c.area + ')' : ''}: ${c.quote ? 'please quote me' : c.free ? 'FREE' : money(c.fee)}`;
  if (c.disc) m += `\nPromo ${c.code}: −${money(c.disc)}`;
  m += `\nTotal: ${money(c.total)}${c.quote ? ' + delivery' : ''} (estimated)\n\n👤 ${k.name} · ${k.phone}\n${k.type === 'Delivery' ? '🛵 Delivery to: ' + k.address : '🏪 Pickup'}`;
  if (k.date || k.time) m += `\n📅 Needed: ${[k.date, k.time && 'at ' + k.time].filter(Boolean).join(' ')}`;
  m += `\n💳 Payment: ${k.pay === 'Transfer' ? 'bank transfer (please send your account details)' : 'cash on ' + (k.type === 'Delivery' ? 'delivery' : 'pickup')}\n\nPlease confirm availability and the time. Thank you!`;
  return m;
};
function placeOrder(build, extra = {}) {
  const ls = extra.lines || snap();
  const o = { id: extra.id || nextOrderId(), ts: Date.now(), lines: ls, total: extra.calc ? extra.calc.total : linesTotal(ls), done: false, info: extra.info || null, calc: extra.calc || null, co: extra.co || null };
  o.msg = build(o); orders.unshift(o); saveOrders(); syncOrders(); return o;
}
function ordersHtml() {
  if (!orders.length) return `<div class="empty-cart"><p>No orders yet.</p><p style="margin-top:12px"><a class="btn sm" href="menu.html">Start an order</a></p></div>
    <p class="note">When you tap “Order now”, your order is saved here so you can see it again, reorder it or resend it.</p>`;
  return `<ul class="ol">${orders.map(o => {
    const when = new Date(o.ts).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    const custom = !o.lines.length;
    const items = o.lines.map(l => `<li><span>${l.q} × ${esc(l.n)}${l.no && l.no.length ? ` <em>(no ${esc(l.no.join(', '))})</em>` : ''}${l.note ? ` <em>“${esc(l.note)}”</em>` : ''}</span><span>${money(l.p * l.q)}</span></li>`).join('');
    const id = esc(o.id);
    return `<li class="oc"><div class="oh"><b>${id}</b><span class="st${o.done ? ' ok' : ''}">${o.done ? '✓ Received' : '⏳ Sent on WhatsApp'}</span></div><small>${when}</small>
      ${custom ? `<p class="ocn">Custom order — ${esc((o.info && o.info.notes) || 'details sent in chat')}</p>` : `<ul class="oi">${items}</ul>`}
      ${o.calc ? `<p class="ocn">${o.co.type === 'Delivery' ? '🛵 ' + esc(o.calc.area || 'Delivery') + (o.calc.quote ? ' · fee to be quoted' : o.calc.free ? ' · free delivery' : ' · ' + money(o.calc.fee)) : '🏪 Pickup'}${o.co.date || o.co.time ? ' · 📅 ' + esc([o.co.date, o.co.time].filter(Boolean).join(' ')) : ''}${o.calc.disc ? ' · 🏷 ' + esc(o.calc.code) + ' −' + money(o.calc.disc) : ''}</p>` : ''}
      <div class="ot"><span>${custom ? 'To be quoted by the baker' : 'Total'}</span><strong>${custom ? '' : money(o.total)}</strong></div>
      <div class="oa">${custom ? '' : `<button type="button" class="btn sm" data-reorder="${id}">↻ Reorder</button>`}<button type="button" class="btn sm ghost" data-resend="${id}">Resend</button><button type="button" class="btn sm ghost" data-odone="${id}">${o.done ? 'Undo received' : 'Mark received'}</button><button type="button" class="rm" data-odel="${id}" aria-label="Delete order ${id}">×</button></div></li>`;
  }).join('')}</ul>`;
}
function syncOrders() {
  $$('[data-ocount]').forEach(e => e.textContent = orders.length);
  $$('[data-ordersbox]').forEach(box => { box.innerHTML = ordersHtml(); });
  $$('[data-ostats]').forEach(e => { e.textContent = orders.length ? `${orders.length} order${orders.length > 1 ? 's' : ''} · ${money(orders.reduce((a, o) => a + o.total, 0))} ordered in total` : ''; });
}

/* ---------- saved favourites (hearts) ---------- */
const FKEY = 'gc_fav';
let favs = (() => { try { const a = JSON.parse(localStorage.getItem(FKEY) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } })();
let rerunMenu = null;
const isFav = id => favs.includes(id);
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.6-9.2-9A5.2 5.2 0 0112 6a5.2 5.2 0 019.2 6c-2.2 4.4-9.2 9-9.2 9z"/></svg>';
const favBtn = (p, inl) => `<button type="button" class="fav${inl ? ' inl' : ''}${isFav(p.id) ? ' on' : ''}" data-fav="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="Save ${esc(p.n)}">${HEART}</button>`;
function toggleFav(id) {
  favs = isFav(id) ? favs.filter(x => x !== id) : [...favs, id];
  try { localStorage.setItem(FKEY, JSON.stringify(favs)); } catch {}
  $$('[data-fav]').forEach(b => { if (b.dataset.fav === id) { b.classList.toggle('on', isFav(id)); b.setAttribute('aria-pressed', String(isFav(id))); } });
  toast(isFav(id) ? `♥ ${byId[id].n} saved` : `${byId[id].n} removed from saved`);
  if (rerunMenu) rerunMenu();
}

/* ---------- basket checkout form (pickup/delivery, details, promo) ---------- */
const CMAP = { 'co-name': 'name', 'co-phone': 'phone', 'co-address': 'address', 'co-area': 'area', 'co-date': 'date', 'co-time': 'time', 'co-type': 'type', 'co-pay': 'pay' };
function fillCo() {
  const f = $('[data-co]'); if (!f) return;
  Object.entries(CMAP).forEach(([n, k]) => {
    $$(`[name=${n}]`, f).forEach(el => { if (el.type === 'radio') el.checked = el.value === co[k]; else el.value = co[k] || ''; });
  });
  const pr = $('[name=co-promo]', f); if (pr) pr.value = co.promo || '';
  const d = $('[name=co-date]', f); if (d) d.min = new Date().toISOString().slice(0, 10);
  coView();
}
function coView() {
  const f = $('[data-co]'); if (!f) return;
  const del = co.type === 'Delivery';
  $('[data-co-area]', f).hidden = !del; $('[data-co-addr]', f).hidden = !del;
  const m = $('[data-promo-msg]', f), pr = promoOf(co.promo);
  if (m) m.innerHTML = pr ? `✓ <b>${esc(co.promo.trim().toUpperCase())}</b> applied · ${esc(pr.label)} <button type="button" class="lnk sm" data-promo-rm>Remove</button>` : '';
}
function initCheckout() {
  const f = $('[data-co]'); if (!f) return;
  const on = e => { const k = CMAP[e.target.name]; if (!k) return; co[k] = e.target.value; saveCo(); coView(); sync(); };
  f.addEventListener('input', on); f.addEventListener('change', on);
  fillCo();
}
function applyPromo(remove) {
  const f = $('[data-co]'); if (!f) return;
  if (remove) { co.promo = ''; saveCo(); fillCo(); sync(); return; }
  const code = $('[name=co-promo]', f).value.trim();
  if (!code) { toast('Type your promo code first'); return; }
  if (!promoOf(code)) { toast('Sorry, that code isn’t valid'); return; }
  co.promo = code.toUpperCase(); saveCo(); fillCo(); sync(); toast('🏷 Promo code applied: ' + promoOf(code).label);
}
function checkCo() {
  const bad = (name, msg) => {
    toast(msg); drawer(true, 'cart');
    const el = $(`[data-co] [name=${name}]`);
    if (el) { setTimeout(() => { el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); el.focus({ preventScroll: true }); }, 60); el.classList.add('bad'); setTimeout(() => el.classList.remove('bad'), 1800); }
    return false;
  };
  if (!co.name.trim()) return bad('co-name', 'Please add your name');
  if (co.phone.replace(/\D/g, '').length < 10) return bad('co-phone', 'Please add a valid phone number');
  if (co.type === 'Delivery') {
    if (!co.area) return bad('co-area', 'Please choose your delivery area');
    if (!co.address.trim()) return bad('co-address', 'Please add your delivery address');
  }
  return true;
}

/* ---------- order-sent confirmation ---------- */
function showDone(o) {
  const m = $('#done'); if (!m) return;
  const custom = !o.lines.length;
  m.innerHTML = `<div class="dcard" role="dialog" aria-modal="true" aria-labelledby="dt1">
    <svg class="chk" viewBox="0 0 52 52" aria-hidden="true"><circle class="chk-c" pathLength="1" cx="26" cy="26" r="23"/><path class="chk-p" pathLength="1" d="M15 27l8 8 15-17"/></svg>
    <h2 id="dt1">Order ready!</h2>
    <p>Your ${custom ? 'request' : 'order'} <b>${esc(o.id)}</b> is written in WhatsApp. <b>Press send there</b> so the baker receives it.</p>
    ${o.co && o.co.pay === 'Transfer' ? '<p class="dnote">💳 You chose bank transfer — the baker will send the account details in WhatsApp.</p>' : ''}
    ${custom ? '' : `<p class="dsum">${o.lines.reduce((a, l) => a + l.q, 0)} item(s) · ${money(o.total)}</p>`}
    <div class="dact"><button class="btn" type="button" data-done-orders>🧾 View my orders</button><button class="btn ghost" type="button" data-resend="${esc(o.id)}">Open WhatsApp again</button><button class="lnk" type="button" data-done-close>Keep browsing</button></div></div>`;
  m.classList.add('show'); burst(innerWidth / 2, innerHeight / 3);
  const b = $('.btn', m); if (b) b.focus();
}
function hideDone() { const m = $('#done'); if (m) m.classList.remove('show'); }

function sendWa(kind) {
  if (kind === 'order') {
    if (!lines.length) { toast('Your basket is empty'); return; }
    if (!checkCo()) return;
    const o = placeOrder(basketMsg, { calc: calc(), co: { ...co } });
    openUrl(waUrl(o.msg)); cart.clear(); co.promo = ''; saveCo(); fillCo(); sync(); showDone(o); return;
  }
  const m = lines.length
    ? `Hello ${SITE.brand}! 👋 I have a question about these items:\n\n${linesText(snap())}\n\nSubtotal: ${money(cart.total())} (estimated)\n\n`
    : `Hello ${SITE.brand}! 👋 I have a question.`;
  openUrl(waUrl(m));
}

/* ---------- open / closed badge ---------- */
function openStatus() {
  const n = new Date(), d = n.getDay(), mins = n.getHours() * 60 + n.getMinutes();
  const hrs = day => day === 0 ? SITE.open.sun : SITE.open.week;
  const t = x => (x % 12 || 12) + (x < 12 ? 'am' : 'pm');
  const [o, c] = hrs(d);
  if (mins >= o * 60 && mins < c * 60) return { open: true, text: `Open now · closes ${t(c)}` };
  if (mins < o * 60) return { open: false, text: `Closed · opens today ${t(o)}` };
  return { open: false, text: `Closed · opens tomorrow ${t(hrs((d + 1) % 7)[0])}` };
}
function initOpen() {
  const upd = () => { const s = openStatus(); $$('[data-open]').forEach(e => { e.textContent = (s.open ? '🟢 ' : '🔴 ') + s.text; e.classList.toggle('is-open', s.open); }); };
  upd(); setInterval(upd, 60000);
}

/* ---------- header, footer, drawer ---------- */
const ICON = {
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v8M4 3v5a3 3 0 003 3 3 3 0 003-3V3M7 11v10M17 3c-2 2-3 5-3 8h3v10"/></svg>',
  about: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.6-9.2-9A5.2 5.2 0 0112 6a5.2 5.2 0 019.2 6c-2.2 4.4-9.2 9-9.2 9z"/></svg>',
  gallery: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 9"/></svg>',
  contact: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/></svg>'
};
const TABS = [['index.html', 'Home', 'home'], ['menu.html', 'Menu', 'menu'], ['about.html', 'About', 'about'], ['gallery.html', 'Gallery', 'gallery'], ['contact.html', 'Contact', 'contact']];
function buildChrome() {
  const shopOn = [...Object.keys(CATS), 'product', 'cakebuilder', 'party'].includes(page);
  const cur = f => (f.replace('.html', '') === page || (f === 'index.html' && page === 'index')) ? ' aria-current="page"' : '';
  const b1 = esc(SITE.brand.split(' ')[0]), b2 = esc(SITE.brand.split(' ').slice(1).join(' '));
  const hdr = $('#hdr');
  if (hdr) hdr.outerHTML = `
  <header class="hdr"><div class="wrap">
    <a class="logo" href="index.html" aria-label="${esc(SITE.brand)} home"><i>🥐</i><span>${b1} <b>${b2}</b></span></a>
    <nav class="nav" id="nav" aria-label="Main">
      <a href="index.html"${cur('index.html')}>Home</a>
      <a href="about.html"${cur('about.html')}>About</a>
      <a href="menu.html"${cur('menu.html')}>Menu</a>
      <div class="dd"><a href="menu.html" class="${shopOn ? 'on' : ''}">Shop</a>
        <div class="dd-menu">${Object.values(CATS).map(c => `<a href="${c.page}"${cur(c.page)}>${c.emoji} ${c.label}</a>`).join('')}<hr><a href="cake-builder.html"${cur('cake-builder.html')}>🎨 Cake builder</a><a href="party.html"${cur('party.html')}>🎉 Party planner</a></div></div>
      <a href="gallery.html"${cur('gallery.html')}>Gallery</a>
      <a href="faq.html"${cur('faq.html')}>FAQ</a>
      <a href="contact.html"${cur('contact.html')}>Contact</a>
    </nav>
    <div class="hact">
      <a class="acctbtn" href="account.html" data-acct aria-label="Log in or sign up"><span class="ai" aria-hidden="true">👤</span><span class="lab an">Log in</span></a>
      <button class="btn sm cartbtn" data-open-cart aria-label="Open my order">🛒<span class="lab"> My order</span> <span class="badge" hidden>0</span></button>
    </div>
  </div></header>`;
  const ftr = $('#ftr');
  if (ftr) ftr.outerHTML = `
  <footer class="ftr"><svg class="wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30C240 70 480 0 720 25s480 45 720 5v30H0z" fill="#fff"/></svg>
    <div class="wrap"><div class="fg">
      <div><a class="logo" href="index.html"><i>🥐</i><span>${b1} <b>${b2}</b></span></a>
        <p>${esc(SITE.sub)}. ${esc(SITE.tagline)}. Freshly made, premium quality, affordable prices and prompt service — in Sapele.</p>
        <div class="soc">${SITE.social.instagram !== '#' ? `<a href="${SITE.social.instagram}" aria-label="Instagram">IG</a>` : ''}${SITE.social.facebook !== '#' ? `<a href="${SITE.social.facebook}" aria-label="Facebook">f</a>` : ''}<a href="${SITE.social.tiktok}" target="_blank" rel="noopener" aria-label="TikTok: ${esc(SITE.tiktokName)}">TT</a></div></div>
      <div><h4>Explore</h4><ul><li><a href="index.html">Home</a></li><li><a href="about.html">About us</a></li><li><a href="menu.html">Full menu</a></li><li><a href="gallery.html">Gallery</a></li><li><a href="orders.html">My orders</a></li><li><a href="faq.html">FAQ</a></li><li><a href="contact.html">Contact the baker</a></li></ul></div>
      <div><h4>Shop</h4><ul>${Object.values(CATS).map(c => `<li><a href="${c.page}">${c.label}</a></li>`).join('')}<li><a href="cake-builder.html">🎨 Cake builder</a></li><li><a href="party.html">🎉 Party planner</a></li><li><a href="order.html">Order with details &amp; photos</a></li></ul></div>
      <div><h4>Visit &amp; call</h4><ul><li>📍 ${esc(SITE.address)}</li><li>📞 <a href="tel:${SITE.phone.replace(/\s/g, '')}">${esc(SITE.phone)}</a></li><li>🎵 <a href="${SITE.social.tiktok}" target="_blank" rel="noopener">TikTok: ${esc(SITE.tiktokName)}</a></li>${SITE.hours.map(h => `<li>🕖 ${esc(h)}</li>`).join('')}</ul></div>
    </div><p class="inst" data-install-box hidden><button type="button" class="btn sm" data-install>📲 Install our app</button> <span>Faster ordering, works offline.</span></p><p class="copy">© ${new Date().getFullYear()} ${esc(SITE.brand)}. All rights reserved.</p></div>
  </footer>
  <nav class="tabbar" aria-label="Quick navigation"><div class="tb-wrap"><span class="tbi" aria-hidden="true"></span>${TABS.map(([h, l, i]) => `<a class="tb" href="${h}">${ICON[i]}<span>${l}</span></a>`).join('')}</div></nav>
  <button class="totop" aria-label="Back to top">↑</button>
  <div class="ov" id="ov"></div>
  <aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Basket and orders" aria-hidden="true">
    <div class="dh"><h2>Your order</h2><button class="x" data-close aria-label="Close">×</button></div>
    <div class="dtabs" role="tablist">
      <button class="dt on" role="tab" type="button" data-dtab="cart" aria-selected="true">🛒 Basket <span class="dc" data-items>0</span></button>
      <button class="dt" role="tab" type="button" data-dtab="orders" aria-selected="false">🧾 My orders <span class="dc" data-ocount>0</span></button>
    </div>
    <div class="pane" id="pane-cart">
      <div class="dl"><div data-cartbox></div>
        <form class="co" data-co hidden novalidate autocomplete="on">
          <h3>Delivery &amp; details</h3>
          <div class="seg"><label><input type="radio" name="co-type" value="Pickup"><span>🏪 Pickup</span></label><label><input type="radio" name="co-type" value="Delivery"><span>🛵 Delivery</span></label></div>
          <div class="cof" data-co-area hidden><label for="co-area">Delivery area</label><select id="co-area" name="co-area"><option value="">Choose your area…</option>${SITE.delivery.areas.map(a => `<option value="${esc(a[0])}">${esc(a[0])}${a[2] ? '' : ' · ' + money(a[1])}</option>`).join('')}</select><small data-feehint></small></div>
          <div class="cof"><label for="co-name">Your name *</label><input id="co-name" name="co-name" autocomplete="name"></div>
          <div class="cof"><label for="co-phone">Phone / WhatsApp *</label><input id="co-phone" name="co-phone" type="tel" inputmode="tel" autocomplete="tel"></div>
          <div class="cof" data-co-addr hidden><label for="co-address">Delivery address *</label><textarea id="co-address" name="co-address" rows="2" autocomplete="street-address"></textarea></div>
          <div class="cr"><div class="cof"><label for="co-date">Date needed</label><input id="co-date" name="co-date" type="date"></div><div class="cof"><label for="co-time">Time</label><input id="co-time" name="co-time" type="time"></div></div>
          <div class="cof"><span class="lbl">How will you pay?</span><div class="seg"><label><input type="radio" name="co-pay" value="Transfer"><span>💳 Transfer</span></label><label><input type="radio" name="co-pay" value="Cash"><span>💵 Cash</span></label></div></div>
          <div class="cof"><label for="co-promo">Promo code</label><div class="prow"><input id="co-promo" name="co-promo" placeholder="e.g. ZEE10" autocapitalize="characters" autocomplete="off"><button type="button" class="btn sm ghost" data-promo>Apply</button></div><small data-promo-msg></small></div>
        </form>
      </div>
      <div class="df">
        <div class="sums" data-totrow hidden>
          <div class="sr"><span>Subtotal</span><span data-sub>₦0</span></div>
          <div class="sr" hidden><span>Delivery</span><span data-fee>—</span></div>
          <div class="sr dsc" hidden><span>Promo</span><span data-disc></span></div>
          <div class="sr tot"><span>Estimated total</span><span data-total>₦0</span></div>
        </div>
        <button class="btn" data-send="order" disabled>✅ Order now</button>
        <button class="btn ghost" data-send="chat">💬 Chat with baker</button>
        <a class="lnk" href="order.html">Have photos to send? Use the order form →</a>
      </div>
    </div>
    <div class="pane" id="pane-orders" hidden>
      <div class="dl"><div data-ordersbox></div></div>
      <div class="df"><a class="btn ghost" href="orders.html">Open full order list</a></div>
    </div>
  </aside>
  <div id="done" aria-live="polite"></div>
  <div class="toast" role="status" aria-live="polite"></div>`;
  document.body.insertAdjacentHTML('afterbegin', '<div id="bar" aria-hidden="true"></div>');
  initAnnounce();
  const WAVE = '<svg class="wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30C240 70 480 0 720 25s480 45 720 5v30H0z" fill="#fff"/></svg>';
  $$('.phero').forEach(h => h.insertAdjacentHTML('beforeend', WAVE));
  const ob = $('#cart-list'); if (ob) ob.setAttribute('data-cartbox', '');
}
/* ---------- announcement ribbon (dismiss is remembered for the visit) ---------- */
function initAnnounce() {
  const a = SITE.announce; if (!a || !a.text) return;
  let gone = false; try { gone = sessionStorage.getItem('gc_ann') === a.text; } catch {}
  if (gone) return;
  document.body.insertAdjacentHTML('afterbegin', `<div class="ann" role="region" aria-label="Announcement"><p>${esc(a.text)} ${a.link ? `<a href="${esc(a.link)}">${esc(a.linkText || 'Learn more')}</a>` : ''}</p><button type="button" class="annx" aria-label="Dismiss announcement">×</button></div>`);
  document.body.classList.add('has-ann');
  $('.annx').addEventListener('click', () => {
    $('.ann').remove(); document.body.classList.remove('has-ann');
    try { sessionStorage.setItem('gc_ann', a.text); } catch {}
  });
}
function drawerTab(t) {
  const d = $('#drawer'); if (!d) return;
  $$('[data-dtab]', d).forEach(b => { const on = b.dataset.dtab === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
  $('#pane-cart').hidden = t !== 'cart'; $('#pane-orders').hidden = t !== 'orders';
}
function drawer(open, tab) {
  const d = $('#drawer'), o = $('#ov'); if (!d) return;
  if (tab) drawerTab(tab);
  d.classList.toggle('open', open); o.classList.toggle('show', open);
  d.setAttribute('aria-hidden', String(!open)); document.body.classList.toggle('lock', open);
  if (open) $('.x', d).focus();
}

/* ---------- images: hide the emoji once a photo loads ---------- */
function okImgs(root = document) {
  $$('.ph img', root).forEach(i => {
    const ok = () => i.parentNode.classList.add('ok');
    (i.complete && i.naturalWidth) ? ok() : i.addEventListener('load', ok, { once: true });
  });
}

/* ---------- product cards ---------- */
const link = p => `product.html?id=${encodeURIComponent(p.id)}`;
const card = p => `
<article class="card">
  <a class="ph" href="${link(p)}" data-e="${p.e}" aria-label="View ${esc(p.n)}">${p.out ? '<span class="chip out">Sold out</span>' : p.t ? `<span class="chip">${esc(p.t)}</span>` : ''}<img loading="lazy" decoding="async" width="640" height="480" src="images/${p.id}.jpg" alt="${esc(p.n)}" onerror="this.remove()"></a>
  ${favBtn(p)}
  <div class="cb"><h3><a href="${link(p)}">${esc(p.n)}</a></h3><p>${esc(p.d)}</p>
    <div class="row"><strong class="price">${p.from ? '<small>from</small> ' : ''}${money(p.p)}</strong>${p.isFam ? `<a class="btn sm" href="${link(p)}">Choose type →</a>` : p.out ? '<button class="btn sm" disabled>Sold out</button>' : `<button class="btn sm" data-add="${p.id}" aria-label="Add ${esc(p.n)} to order">+ Add</button>`}</div></div>
</article>`;
function renderGrid(el, list, anim) {
  el.innerHTML = collapse(list).map(card).join('');
  el.classList.toggle('anim', !!anim && !reduce);
  okImgs(el);
}
function listFor(key) {
  if (key === 'all') return P;
  if (key === 'fav') return P.filter(p => p.x.includes('f'));
  if (key === 'saved') return P.filter(p => isFav(p.id));
  return P.filter(p => p.c === key);
}
function initGrids() {
  $$('[data-grid]').forEach(el => renderGrid(el, listFor(el.dataset.grid), false));
  const tabs = $$('.tab'), q = $('#q'), sortSel = $('#sort'), grid = $('#menu-grid'), empty = $('#empty');
  if (grid) {
    let f = 'all';
    const emptyDefault = empty ? empty.innerHTML : '';
    const run = anim => {
      const t = (q ? q.value : '').trim().toLowerCase();
      let list = listFor(f).filter(p => !t || (p.n + ' ' + p.d).toLowerCase().includes(t));
      list = collapse(list);
      const so = sortSel ? sortSel.value : 'featured';
      if (so === 'low') list.sort((a, b) => a.p - b.p); else if (so === 'high') list.sort((a, b) => b.p - a.p); else if (so === 'az') list.sort((a, b) => a.n.localeCompare(b.n));
      renderGrid(grid, list, anim);
      if (empty) { empty.innerHTML = f === 'saved' ? 'Nothing saved yet — tap the ♥ on any treat to keep it here.' : emptyDefault; empty.hidden = list.length > 0; }
    };
    tabs.forEach(b => b.addEventListener('click', () => { f = b.dataset.f; tabs.forEach(x => x.classList.toggle('on', x === b)); run(true); }));
    if (sortSel) sortSel.addEventListener('change', () => run(true));
    if (q) { let t; q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => run(false), 120); }); }
    const hash = location.hash.slice(1);
    if (CATS[hash] || hash === 'saved') { f = hash; tabs.forEach(x => x.classList.toggle('on', x.dataset.f === f)); }
    run(false);
    rerunMenu = () => { if (f === 'saved') run(false); };
  }
  $$('[data-count="auto"]').forEach(el => el.dataset.count = collapse(P).length);
  $$('[data-catcount]').forEach(el => el.textContent = collapse(P.filter(p => p.c === el.dataset.catcount)).length + ' treats');
}

/* ---------- product page (tap a product to open it) ---------- */
function initProduct(sel) {
  const root = $('#product'); if (!root) return;
  const p = byId[sel || new URLSearchParams(location.search).get('id')];
  if (!p) {
    root.innerHTML = `<div class="center nf"><p class="big">🤔</p><h2>We couldn’t find that treat</h2><p>It may have been removed from the menu.</p><p style="margin-top:18px"><a class="btn" href="menu.html">Back to the menu</a></p></div>`;
    return;
  }
  document.title = `${p.n} · ${SITE.brand}`;
  seen(p.id);
  const [ing, rm] = INFO[p.id] || ['', []], c = CATS[p.c];
  root.innerHTML = `
  <p class="crumbs2"><a href="index.html">Home</a> / <a href="${c.page}">${esc(c.label)}</a> / ${esc(p.n)}</p>
  <div class="pd">
    <div class="ph pimg" data-e="${p.e}">${p.t ? `<span class="chip">${esc(p.t)}</span>` : ''}<img width="720" height="540" src="images/${p.id}.jpg" alt="${esc(p.n)}" onerror="this.remove()"></div>
    <div class="pi">
      ${p.fam ? `<p class="famtag">${esc(p.fam.n)} · ${p.fam.v.length} types</p>` : ''}
      <div class="ptitle"><h1>${esc(p.n)}</h1>${favBtn(p, true)}</div>
      ${p.fam ? `<h3 class="tyh">Choose your type</h3><div class="types" role="radiogroup" aria-label="Choose type">${p.fam.v.map(i => byId[i]).map(v => `<button type="button" role="radio" aria-checked="${v.id === p.id}" class="ty${v.id === p.id ? ' on' : ''}" data-type="${v.id}"><span class="tn">${v.e} ${esc(v.n)}</span><span class="tp">${money(v.p)}</span></button>`).join('')}</div>` : ''}
      <p class="pprice">${money(p.p)}</p>
      <p>${esc(p.d)} ${esc(NOTE[p.c] || '')}</p>
      ${ing ? `<h3>Ingredients</h3><p>${esc(ing)}</p>` : ''}
      ${rm.length ? `<h3>Make it yours</h3><p class="sub">Tap anything you don’t want in it.</p><div class="opts">${rm.map(r => `<label class="opt"><input type="checkbox" checked value="${esc(r)}"><span>${esc(r)}</span></label>`).join('')}</div>` : ''}
      <h3>Special instructions</h3>
      <textarea id="pnote" maxlength="200" placeholder="e.g. extra pepper, less sugar, write a name on it"></textarea>
      <div class="buy">
        <div class="qty big"><button type="button" id="pm" aria-label="One less">−</button><span id="pq">1</span><button type="button" id="pp" aria-label="One more">+</button></div>
        <button class="btn" id="padd" type="button"${p.out ? ' disabled' : ''}>${p.out ? 'Sold out today' : 'Add to order · ' + money(p.p)}</button>
      </div>
      <div class="pact"><button class="btn ghost" type="button" data-open-cart>🛒 View my basket <span class="badge" hidden>0</span></button><button class="btn ghost" type="button" data-share>↗ Share</button></div>
    </div>
  </div>`;
  okImgs(root);
  $$('[data-type]', root).forEach(b => b.addEventListener('click', () => {
    if (b.dataset.type === p.id) return;
    try { history.replaceState(null, '', 'product.html?id=' + encodeURIComponent(b.dataset.type)); } catch {}
    initProduct(b.dataset.type);
    const ty = $('.ty.on', root); if (ty) ty.scrollIntoView({ block: 'nearest', inline: 'center' });
  }));
  let q = 1;
  const upd = () => { $('#pq').textContent = q; if (!p.out) $('#padd').textContent = 'Add to order · ' + money(p.p * q); };
  $('#pm').addEventListener('click', () => { q = Math.max(1, q - 1); upd(); });
  $('#pp').addEventListener('click', () => { q = Math.min(20, q + 1); upd(); });
  $('#padd').addEventListener('click', e => {
    const no = $$('.opt input:not(:checked)', root).map(i => i.value);
    cart.add(p.id, q, no, $('#pnote').value);
    fly($('.pimg', root), p);
    toast(`${p.e} ${q} × ${p.n} added to your order`);
    const b = e.currentTarget; swap(b, '✓ Added'); setTimeout(() => swap(b, 'Add to order · ' + money(p.p * q)), 1500);
  });
  const rel = $('#related');
  if (rel) renderGrid(rel, P.filter(x => x.c === p.c && x.id !== p.id && !(p.fam && x.fam === p.fam)).slice(0, 12), false);
  if (rel) { const kids = $$('.card', rel); kids.slice(4).forEach(k => k.remove()); }
}

/* ---------- recently viewed (kept on this device) ---------- */
const RKEY = 'gc_recent';
function seen(id) {
  try { const a = JSON.parse(localStorage.getItem(RKEY) || '[]').filter(x => x !== id); a.unshift(id); localStorage.setItem(RKEY, JSON.stringify(a.slice(0, 10))); } catch {}
}
function initRecent() {
  const box = $('[data-recent]'); if (!box) return;
  let ids = []; try { ids = JSON.parse(localStorage.getItem(RKEY) || '[]'); } catch {}
  const cur = page === 'product' ? new URLSearchParams(location.search).get('id') : '';
  const list = ids.filter(i => byId[i] && i !== cur).slice(0, 4).map(i => byId[i]);
  const sec = box.closest('section') || box;
  if (!list.length) { sec.hidden = true; return; }
  sec.hidden = false; box.innerHTML = list.map(card).join(''); okImgs(box);
}

/* ---------- 3D ring (scroll-driven) ---------- */
function initRing() {
  const ring = $('.ring'); if (!ring) return;
  const items = P.filter(p => p.x.includes('r')).slice(0, 10), n = items.length;
  const w = innerWidth < 700 ? 140 : 180;
  ring.style.setProperty('--w', w + 'px');
  ring.style.setProperty('--step', (360 / n) + 'deg');
  ring.style.setProperty('--R', (Math.round(w / 2 / Math.tan(Math.PI / n)) + 26) + 'px');
  ring.innerHTML = items.map((p, i) => `<div class="it" style="--i:${i}"><span class="e">${p.e}</span><h4>${esc(p.n)}</h4><b>${money(p.p)}</b></div>`).join('');
}

/* ---------- reveal + counters ---------- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target); e.target.classList.add('in');
}), { threshold: .12, rootMargin: '0px 0px -6% 0px' }) : null;
function observe(root = document) {
  $$('.rv:not(.in)', root).forEach(el => (io && !reduce) ? io.observe(el) : el.classList.add('in'));
}
function initCounters() {
  const els = $$('[data-count]'); if (!els.length || !('IntersectionObserver' in window)) return;
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = to + suf; return; }
    const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  els.forEach(el => cio.observe(el));
}

/* ---------- split-word titles + hero sprinkles ---------- */
function split(node, c) {
  [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(w => {
        if (!w.trim()) { f.append(w); return; }
        const s = document.createElement('span'); s.className = 'w'; s.setAttribute('aria-hidden', 'true');
        s.style.setProperty('--i', c.i++); s.innerHTML = '<span>' + esc(w) + '</span>'; f.append(s);
      });
      n.replaceWith(f);
    } else if (n.nodeType === 1) split(n, c);
  });
}
function initText() {
  $$('[data-split]').forEach(h => { h.setAttribute('aria-label', h.textContent.trim()); split(h, { i: 0 }); });
  const cols = ['#ff7a1a', '#ffa04d', '#ffd1a3', '#ffffff', '#d24a05'];
  $$('.hero[data-sprinkles]').forEach(el => {
    const box = document.createElement('div'); box.className = 'sprk'; box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < (innerWidth < 700 ? 8 : 14); i++) {
      const s = document.createElement('i');
      s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;background:${cols[i % cols.length]};--r:${Math.random() * 360}deg;animation-delay:${-Math.random() * 8}s;animation-duration:${7 + Math.random() * 8}s`;
      box.append(s);
    }
    el.prepend(box);
  });
}

/* ---------- scroll: progress bar, header shadow, 3D ring, back-to-top ---------- */
function initScroll() {
  const bar = $('#bar'), hdr = $('.hdr'), top = $('.totop'), ring = $('.ring'), rsec = $('.ring-sec');
  let tick = false, lastY = scrollY;
  const update = () => {
    tick = false;
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    if (hdr) hdr.classList.toggle('sc', y > 10);
    if (top) top.classList.toggle('show', y > 520);
    const dy = y - lastY;
    if (Math.abs(dy) > 8) { document.body.classList.toggle('nb-hide', dy > 0 && y > 240); lastY = y; }
    if (reduce || !ring || !rsec) return;
    const r = rsec.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const pr = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      ring.style.transform = `rotateX(-7deg) rotateY(${-pr * 520}deg)`;
    }
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { initRing(); update(); }, 150); });
  if (top) top.addEventListener('click', () => {
    top.classList.add('flip'); setTimeout(() => top.classList.remove('flip'), 700);
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
  update();
}

/* ---------- escape key + floating tab bar ---------- */
function initNav() {
  addEventListener('keydown', e => { if (e.key === 'Escape') { drawer(false); hideDone(); } });
}
/* Liquid-glass tab bar: the glowing pill slides between tabs, stretching and squishing as it moves.
   It remembers the last tab, so the slide continues smoothly across page loads. */
function initTabbar() {
  const bar = $('.tabbar'); if (!bar) return;
  const tabs = $$('.tb', bar), ind = $('.tbi', bar), wrap = $('.tb-wrap', bar);
  const MAP = { index: 0, menu: 1, breads: 1, cakes: 1, donuts: 1, snacks: 1, product: 1, order: 1, cakebuilder: 1, party: 1, about: 2, gallery: 3, faq: 4, contact: 4 };
  const cur = page in MAP ? MAP[page] : -1;
  tabs.forEach((t, i) => { t.classList.toggle('on', i === cur); if (i === cur) t.setAttribute('aria-current', 'page'); });
  if (cur < 0) { ind.style.opacity = '0'; return; }
  const tw = () => wrap.clientWidth / 5;
  const place = i => { ind.style.transform = `translateX(${i * tw()}px)`; };
  const move = (a, b) => {
    place(b);
    if (reduce || a === b) return;
    const x0 = a * tw(), x1 = b * tw(), d = Math.min(Math.abs(b - a), 4);
    ind.animate([
      { transform: `translateX(${x0}px) scale(1,1)` },
      { offset: .45, transform: `translateX(${(x0 + x1) / 2}px) scale(${1 + d * .22},.86)` },
      { transform: `translateX(${x1}px) scale(1,1)` }
    ], { duration: 520, easing: 'cubic-bezier(.3,1.25,.5,1)' });
  };
  let prev = cur;
  try { const s = sessionStorage.getItem('gc_tab'); if (s !== null && +s >= 0 && +s <= 4) prev = +s; sessionStorage.setItem('gc_tab', cur); } catch {}
  place(prev);
  requestAnimationFrame(() => requestAnimationFrame(() => move(prev, cur)));
  addEventListener('resize', () => place(cur));
  tabs.forEach((t, i) => t.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    if (i === cur) { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return; }
    tabs.forEach((x, j) => x.classList.toggle('on', j === i));
    try { sessionStorage.setItem('gc_tab', i); } catch {}
    move(cur, i);
    setTimeout(() => { location.href = t.href; }, reduce ? 0 : 330);
  }));
}

/* ---------- toast, confetti, fly-to-cart ---------- */
let tt;
function toast(msg) {
  const t = $('.toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2200);
}
function burst(x, y) {
  if (reduce) return;
  const cols = ['#ff7a1a', '#ffa04d', '#ffd1a3', '#d24a05', '#ffffff'];
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('i'); s.className = 'cf';
    s.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % 5]}`;
    document.body.append(s);
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
    s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 34}px) rotate(${Math.random() * 540}deg) scale(.3)`, opacity: 0 }],
      { duration: 850, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => s.remove();
  }
}
function fly(src, p) {
  const cb = $('.cartbtn');
  if (!cb || !src || reduce) { badge(true); return; }
  const r = src.getBoundingClientRect(), t = cb.getBoundingClientRect(), S = 64;
  const x0 = Math.min(Math.max(r.left + r.width / 2, S / 2), innerWidth - S / 2), y0 = Math.min(Math.max(r.top + r.height / 2, S / 2), innerHeight - S / 2);
  const f = document.createElement('div'); f.className = 'fly';
  f.style.cssText = `left:${x0 - S / 2}px;top:${y0 - S / 2}px`;
  const im = new Image(); im.alt = ''; im.src = `images/${p.id}.jpg`;
  im.onerror = () => { im.replaceWith(document.createTextNode(p.e)); };
  f.append(im); document.body.append(f);
  const dx = t.left + t.width / 2 - x0, dy = t.top + t.height / 2 - y0;
  f.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.25)`, opacity: .4 }],
    { duration: 650, easing: 'cubic-bezier(.5,0,.75,.4)' }).onfinish = () => { f.remove(); badge(true); };
}

/* ---------- click animations (ripple + pop) and click handlers ---------- */
function initFx() {
  document.addEventListener('pointerdown', e => {
    const t = e.target.closest('.btn,.tab,.dt,.fav,.qty button,.opt,.x,.rm,.totop,.cat,.card .ph,.gt');
    if (!t || reduce || t.disabled) return;
    if (t.classList.contains('btn') || t.classList.contains('tab')) {
      const r = t.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, sp = document.createElement('span');
      sp.className = 'rip'; sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
      t.append(sp); setTimeout(() => sp.remove(), 650);
    }
    t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
  }, { passive: true });
}
function initClicks() {
  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add) {
      const p = byId[add.dataset.add]; if (!p) return;
      cart.add(p.id);
      fly(add.closest('.card') ? $('.ph', add.closest('.card')) : add, p);
      toast(`${p.e} ${p.n} added to your order`);
      swap(add, '✓ Added'); clearTimeout(add._t); add._t = setTimeout(() => swap(add, '+ Add'), 1500);
      return;
    }
    const q = e.target.closest('[data-q]'); if (q) { cart.qty(q.dataset.k, +q.dataset.q); return; }
    const rm = e.target.closest('[data-rm]'); if (rm) { cart.remove(rm.dataset.rm); return; }
    if (e.target.closest('[data-clear]')) { cart.clear(); return; }
    if (e.target.closest('[data-open-cart]')) { drawer(true, 'cart'); return; }
    if (e.target.closest('[data-close]') || e.target.id === 'ov') { drawer(false); return; }
    const fv = e.target.closest('[data-fav]'); if (fv) { toggleFav(fv.dataset.fav); return; }
    if (e.target.closest('[data-promo]')) { applyPromo(false); return; }
    if (e.target.closest('[data-promo-rm]')) { applyPromo(true); return; }
    const dtb = e.target.closest('[data-dtab]'); if (dtb) { drawerTab(dtb.dataset.dtab); return; }
    const byOrder = a => orders.find(x => x.id === a);
    const ro = e.target.closest('[data-reorder]');
    if (ro) {
      const o = byOrder(ro.dataset.reorder); if (!o) return;
      let n = 0; o.lines.forEach(l => { if (byId[l.id]) { cart.add(l.id, l.q, l.no || [], l.note || ''); n++; } });
      toast(n ? `↻ ${n} item${n > 1 ? 's' : ''} added back to your basket` : 'Those items are no longer on the menu');
      if (n) drawer(true, 'cart'); return;
    }
    const rs = e.target.closest('[data-resend]'); if (rs) { const o = byOrder(rs.dataset.resend); if (o && o.msg) openUrl(waUrl(o.msg)); return; }
    const od = e.target.closest('[data-odone]'); if (od) { const o = byOrder(od.dataset.odone); if (o) { o.done = !o.done; saveOrders(); syncOrders(); } return; }
    const ox = e.target.closest('[data-odel]'); if (ox) { orders = orders.filter(x => x.id !== ox.dataset.odel); saveOrders(); syncOrders(); toast('Order removed from your list'); return; }
    if (e.target.closest('[data-done-orders]')) { hideDone(); drawer(true, 'orders'); return; }
    if (e.target.closest('[data-done-close]') || e.target.id === 'done') { hideDone(); return; }
    const sh = e.target.closest('[data-share]');
    if (sh) {
      const p = byId[new URLSearchParams(location.search).get('id')]; if (!p) return;
      const text = `${p.n} — ${SITE.brand}`;
      if (navigator.share) navigator.share({ title: text, url: location.href }).catch(() => {}); else openUrl(`https://wa.me/?text=${encodeURIComponent(text + '\n' + location.href)}`);
      return;
    }
    const s = e.target.closest('[data-send]'); if (s) sendWa(s.dataset.send);
  });
}

/* ---------- photo uploader (max 3) ---------- */
function initUploader(el) {
  const max = +el.dataset.max || 3, input = $('input', el), drop = $('.drop', el), th = $('.thumbs', el), hint = $('.hint', el);
  el.photos = [];
  const draw = () => {
    th.innerHTML = '';
    el.photos.forEach((f, i) => {
      const d = document.createElement('div'); d.className = 'th';
      const im = new Image(); im.alt = 'Selected photo ' + (i + 1); im.src = URL.createObjectURL(f); im.onload = () => URL.revokeObjectURL(im.src);
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Remove photo ' + (i + 1)); b.textContent = '×';
      b.onclick = () => { el.photos.splice(i, 1); draw(); };
      d.append(im, b); th.append(d);
    });
    hint.textContent = el.photos.length + ' / ' + max + ' photos added';
    drop.classList.toggle('full', el.photos.length >= max);
  };
  const add = files => {
    let msg = '';
    for (const f of files) {
      if (!f.type.startsWith('image/')) { msg = 'Only image files are allowed.'; continue; }
      if (f.size > 12 * 1024 * 1024) { msg = 'Each photo must be under 12 MB.'; continue; }
      if (el.photos.length >= max) { msg = 'You can add up to ' + max + ' photos.'; break; }
      el.photos.push(f);
    }
    draw(); if (msg) hint.textContent = msg;
  };
  input.addEventListener('change', () => { add([...input.files]); input.value = ''; });
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => add([...e.dataTransfer.files]));
  el.reset = () => { el.photos = []; draw(); };
  draw();
}
const shrink = (f, max = 1600) => new Promise(res => {
  const u = URL.createObjectURL(f), i = new Image();
  i.onload = () => {
    const s = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas');
    c.width = Math.round(i.width * s); c.height = Math.round(i.height * s);
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
    c.toBlob(b => res(b ? new File([b], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : f), 'image/jpeg', .85);
  };
  i.onerror = () => res(f); i.src = u;
});

/* ---------- forms (order page + contact page) ---------- */
function compose(kind, d, photos, o) {
  let m = kind === 'order' ? `Hello ${SITE.brand}! 👋 I'd like to place ${o ? 'order ' + o.id : 'an order'}.\n\n` : `Hello ${SITE.brand}!\n\n`;
  if (kind === 'order') {
    const ls = o ? o.lines : snap();
    m += (ls.length ? `${linesText(ls)}\n\nTotal: ${money(linesTotal(ls))} (estimated)` : '(Custom order — details below)') + '\n\n';
    m += `Name: ${d.name}\nPhone: ${d.phone}\n` + (d.email ? `Email: ${d.email}\n` : '') + `${d.type}${d.date ? ' on ' + d.date : ''}${d.time ? ' at ' + d.time : ''}\n`;
    if (d.type === 'Delivery' && d.address) m += `Address: ${d.address}\n`;
    if (d.notes) m += `\nNotes: ${d.notes}`;
  } else {
    m += `${d.message}\n\n— ${d.name}${d.phone ? ', ' + d.phone : ''}${d.email ? ', ' + d.email : ''}`;
  }
  if (photos.length) m += `\n\n(I have ${photos.length} reference photo${photos.length > 1 ? 's' : ''} to send — attaching in this chat.)`;
  return m;
}
function initForms() {
  const today = new Date().toISOString().slice(0, 10);
  $$('input[type=date]').forEach(i => i.min = today);
  $$('form[data-form]').forEach(form => {
    const kind = form.dataset.form, up = $('[data-uploader]', form), status = $('.fstatus', form);
    const addrBox = $('[data-addr]', form);
    if (addrBox) $$('[name=type]', form).forEach(r => r.addEventListener('change', () => {
      const del = $('[name=type]:checked', form).value === 'Delivery';
      addrBox.hidden = !del; $('textarea,input', addrBox).required = del;
    }));
    const data = () => Object.fromEntries(new FormData(form));
    const wantsRecord = d => kind === 'order' && (lines.length || (d.notes || '').trim());
    const viaWa = () => {
      if (!form.reportValidity()) return;
      const d = data(), photos = up ? up.photos : [];
      if (wantsRecord(d)) {
        const o = placeOrder(oo => compose(kind, d, photos, oo), { info: d });
        openUrl(waUrl(o.msg)); cart.clear(); showDone(o);
      } else openUrl(waUrl(compose(kind, d, photos)));
      status.textContent = photos.length ? 'Opening WhatsApp… attach your photos in the chat so the baker can see them.' : 'Opening WhatsApp…';
    };
    const wa = $('[data-wa]', form); if (wa) wa.addEventListener('click', viaWa);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!SITE.formEndpoint) { viaWa(); return; }
      if (!form.reportValidity()) return;
      const btn = $('[type=submit]', form), d = data(), photos = up ? up.photos : [];
      const rec = wantsRecord(d), id = rec ? nextOrderId() : null;
      const msg = compose(kind, d, photos, rec ? { id, lines: snap() } : null);
      btn.disabled = true; status.textContent = 'Sending…';
      try {
        const fd = new FormData();
        Object.entries(d).forEach(([k, v]) => fd.append(k, v));
        fd.append('summary', msg);
        const files = await Promise.all(photos.map(f => shrink(f)));
        files.forEach((f, i) => fd.append('photo' + (i + 1), f, f.name));
        const r = await fetch(SITE.formEndpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error('bad');
        status.textContent = '✅ Sent! We will reply shortly.';
        let o = null; if (rec) { o = placeOrder(() => msg, { id, info: d }); cart.clear(); }
        form.reset(); if (up) up.reset();
        if (o) showDone(o); else burst(innerWidth / 2, innerHeight / 2);
      } catch { status.textContent = 'Could not send right now. Please use the WhatsApp button instead.'; }
      finally { btn.disabled = false; }
    });
  });
}

/* ---------- gallery lightbox ---------- */
function initLightbox() {
  const tiles = $$('[data-lb]'); if (!tiles.length) return;
  const lb = document.createElement('div'); lb.className = 'lb'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<button class="lbx" aria-label="Close">×</button><button class="lbp" aria-label="Previous">‹</button><div class="lbc"></div><button class="lbn" aria-label="Next">›</button>';
  document.body.append(lb);
  const box = $('.lbc', lb); let i = 0, opener = null;
  const show = n => {
    i = (n + tiles.length) % tiles.length;
    const t = tiles[i], img = $('img', t), cap = $('figcaption', t);
    box.innerHTML = (img ? `<img src="${img.src}" alt="${esc(img.alt)}">` : `<div class="big">${t.dataset.e}</div>`) + (cap ? `<p>${esc(cap.textContent)}</p>` : '');
  };
  const open = n => { opener = document.activeElement; show(n); lb.hidden = false; document.body.classList.add('lock'); $('.lbx', lb).focus(); };
  const close = () => { lb.hidden = true; document.body.classList.remove('lock'); if (opener) opener.focus(); };
  tiles.forEach((t, n) => { t.tabIndex = 0; t.setAttribute('role', 'button'); t.addEventListener('click', () => open(n)); t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n); } }); });
  $('.lbx', lb).onclick = close; $('.lbp', lb).onclick = () => show(i - 1); $('.lbn', lb).onclick = () => show(i + 1);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
}

/* ---------- install as an app (works once the site is on https) ---------- */
let installEv = null;
function initInstall() {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; $$('[data-install-box]').forEach(b => b.hidden = false); });
  addEventListener('appinstalled', () => { installEv = null; $$('[data-install-box]').forEach(b => b.hidden = true); toast('✅ App installed'); });
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-install]') || !installEv) return;
    installEv.prompt(); installEv.userChoice.finally(() => { installEv = null; $$('[data-install-box]').forEach(b => b.hidden = true); });
  });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
}

/* ---------- boot ---------- */
function boot() {
  buildChrome();
  initText();
  initGrids();
  initProduct();
  initRing();
  observe();
  initCounters();
  initNav();
  initTabbar();
  initScroll();
  initFx();
  initClicks();
  $$('[data-uploader]').forEach(initUploader);
  initRecent();
  initCheckout();
  initForms();
  initLightbox();
  okImgs();
  $$('[data-site]').forEach(el => { const v = SITE[el.dataset.site]; if (typeof v === 'string') el.textContent = v; });
  sync();
  syncOrders();
  initOpen();
  initInstall();
  window.ZEE = { SITE, P, byId, FAM, cart, money, esc, toast, swap, setNum, setCo: o => { Object.assign(co, o); saveCo(); fillCo(); sync(); }, getCo: () => ({ ...co }), openStatus,  openUrl, waUrl, placeOrder, showDone, initUploader, shrink, burst, okImgs, drawer, $, $$ };
  document.dispatchEvent(new Event('zee:ready'));
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
