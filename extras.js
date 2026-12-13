/* =========================================================
   Zee Signature Bakes — extra pages (v7)
   Cake builder · Party planner · FAQ search
   Loaded after site.js, only on those pages. Uses window.ZEE from site.js.
   ========================================================= */
(() => {
'use strict';
const start = () => {
  const { SITE, byId, FAM, cart, money, esc, toast, openUrl, waUrl, placeOrder, showDone, initUploader, burst, okImgs, drawer, $, $$ } = window.ZEE;
  const saved = (() => { try { return JSON.parse(localStorage.getItem('gc_co') || '{}'); } catch { return {}; } })();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- CAKE BUILDER ---------- */
  const form = $('#cbForm');
  if (form) {
    const flavours = FAM.find(f => f.id === 'cakes').v.map(i => byId[i]);
    const SIZES = [
      { id: '6', n: '6 inch', serves: '8–10 slices', m: .7, tiers: [[140, 86]] },
      { id: '8', n: '8 inch', serves: '12–15 slices', m: 1, tiers: [[184, 96]] },
      { id: '10', n: '10 inch', serves: '20–25 slices', m: 1.45, tiers: [[216, 102]] },
      { id: '12', n: '12 inch', serves: '30–40 slices', m: 2, tiers: [[246, 108]] },
      { id: '2t', n: '2 tiers', serves: '40–50 slices', m: 2.6, tiers: [[246, 86], [168, 74]] }
    ];
    const COLORS = [['Cream', '#fff1dc'], ['White', '#ffffff'], ['Blush pink', '#ffc4d6'], ['Rose', '#f58aa8'], ['Red', '#d8343a'], ['Orange', '#ff9a4d'], ['Gold', '#f2c14e'], ['Mint', '#bfe8cf'], ['Sky blue', '#b9defa'], ['Lavender', '#d5c3f3'], ['Chocolate', '#6b3a22']];
    const FINISH = [['none', 'Clean & simple', 0, '✨'], ['drip', 'Chocolate drip', 2000, '🍫'], ['berries', 'Fresh strawberries', 2500, '🍓'], ['sprinkles', 'Rainbow sprinkles', 1000, '🌈'], ['gold', 'Gold flakes', 3000, '🪙']];
    const st = { flavour: flavours[0].id, size: '8', color: 1, finish: 'drip', msg: '' };
    const pickBtn = (name, id, on, html) => `<label class="pk"><input type="radio" name="${name}" value="${id}"${on ? ' checked' : ''}><span>${html}</span></label>`;
    $('#cbFlavour').innerHTML = flavours.map(f => pickBtn('fl', f.id, f.id === st.flavour, `${f.e} ${esc(f.n.replace(' Cake', ''))}`)).join('');
    $('#cbSize').innerHTML = SIZES.map(z => pickBtn('sz', z.id, z.id === st.size, `<b>${z.n}</b><small>${z.serves}</small>`)).join('');
    $('#cbColor').innerHTML = COLORS.map((c, i) => `<label class="sw" title="${c[0]}"><input type="radio" name="cl" value="${i}"${i === st.color ? ' checked' : ''}><span style="--c:${c[1]}" aria-label="${c[0]}"></span></label>`).join('');
    $('#cbFinish').innerHTML = FINISH.map(f => pickBtn('fn', f[0], f[0] === st.finish, `${f[3]} ${f[1]}${f[2] ? `<small>+${money(f[2])}</small>` : ''}`)).join('');
    const dateEl = $('#cbDate'); dateEl.min = new Date().toISOString().slice(0, 10);
    $('#cbName').value = saved.name || ''; $('#cbPhone').value = saved.phone || '';
    const up = $('[data-uploader]', form); initUploader(up);

    const lum = hex => { const n = parseInt(hex.slice(1), 16); return (.299 * (n >> 16) + .587 * ((n >> 8) & 255) + .114 * (n & 255)) / 255; };
    const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, '0')).join(''); };
    const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; });

    function cakeSvg() {
      const sz = SIZES.find(z => z.id === st.size), col = COLORS[st.color][1], dark = shade(col, .86), edge = shade(col, .72);
      const W = 320, plateY = 268; let y = plateY, out = '';
      out += `<ellipse cx="160" cy="${plateY + 2}" rx="148" ry="16" fill="#e9d9c7"/><ellipse cx="160" cy="${plateY - 2}" rx="140" ry="13" fill="#fff"/>`;
      const geo = [];
      sz.tiers.forEach(([w, h]) => { y -= h; geo.push({ w, h, y, x: 160 - w / 2 }); });
      geo.forEach((g, ti) => {
        const ry = g.w * .09;
        out += `<path d="M${g.x} ${g.y} v${g.h} a${g.w / 2} ${ry} 0 0 0 ${g.w} 0 v${-g.h}z" fill="${col}"/>`;
        out += `<path d="M${g.x} ${g.y} v${g.h} a${g.w / 2} ${ry} 0 0 0 ${g.w} 0 v${-g.h}z" fill="url(#shade)"/>`;
        out += `<path d="M${g.x} ${g.y + g.h} a${g.w / 2} ${ry} 0 0 0 ${g.w} 0" fill="none" stroke="${edge}" stroke-width="1.5" opacity=".6"/>`;
        // piped border along the bottom
        for (let i = 0; i < Math.floor(g.w / 18); i++) { const cx = g.x + 12 + i * 18; out += `<ellipse cx="${cx + 3}" cy="${g.y + g.h + ry - 1}" rx="8" ry="5" fill="${shade(col, .96)}" stroke="${edge}" stroke-width=".6" opacity=".9"/>`; }
        if (st.finish === 'drip') {
          let d = `M${g.x} ${g.y}`; const n = Math.max(5, Math.round(g.w / 22)), step = g.w / n, r = rnd();
          for (let i = 0; i < n; i++) { const len = ry + 8 + r() * 28; d += ` h${step * .22} v${len} a${step * .14} ${step * .14} 0 0 0 ${step * .28} 0 v${-len} h${step * .5}`; }
          d += ` v0 a${g.w / 2} ${ry} 0 0 1 ${-g.w} 0z`;
          out += `<path d="${d}" fill="#4a2414"/>`;
        }
        out += `<ellipse cx="160" cy="${g.y}" rx="${g.w / 2}" ry="${ry}" fill="${shade(col, 1.04 > 1 ? 1.03 : 1)}" stroke="${edge}" stroke-width="1" opacity=".98"/>`;
        if (st.finish === 'drip') out += `<ellipse cx="160" cy="${g.y}" rx="${g.w / 2 - 6}" ry="${ry - 2}" fill="#5b2d19"/>`;
        // toppings on the top tier only
        if (ti === geo.length - 1) {
          const r = rnd(), cy = g.y;
          if (st.finish === 'berries') for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + .4, cx = 160 + Math.cos(a) * g.w * .28, yy = cy + Math.sin(a) * ry * .55 - 8; out += `<g transform="translate(${cx} ${yy})"><path d="M0 -9 C-12 -9 -12 6 0 12 C12 6 12 -9 0 -9z" fill="#e0243a"/><path d="M-6 -9 l6 -5 l6 5z" fill="#2f9e4f"/><circle cx="-3" cy="0" r="1" fill="#ffd6dc"/><circle cx="3" cy="3" r="1" fill="#ffd6dc"/></g>`; }
          if (st.finish === 'sprinkles') for (let i = 0; i < 38; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()), px = 160 + Math.cos(a) * rr * (g.w / 2 - 10), py = cy + Math.sin(a) * rr * (ry - 2), c = ['#ff5d8f', '#ffd23f', '#3ec1d3', '#7bd34f', '#9b5de5'][i % 5]; out += `<rect x="${px}" y="${py}" width="7" height="2.6" rx="1.3" fill="${c}" transform="rotate(${Math.round(r() * 180)} ${px} ${py})"/>`; }
          if (st.finish === 'gold') for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()), px = 160 + Math.cos(a) * rr * (g.w / 2 - 12), py = cy + Math.sin(a) * rr * (ry - 3); out += `<path d="M${px} ${py} l${3 + r() * 5} -${2 + r() * 3} l${2 + r() * 3} ${2 + r() * 4}z" fill="#e8b92f" stroke="#fff3b0" stroke-width=".5"/>`; }
          if (st.finish === 'none') for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, cx = 160 + Math.cos(a) * (g.w / 2 - 14), yy = cy + Math.sin(a) * (ry - 3) - 3; out += `<path d="M${cx - 7} ${yy + 5} q7 -15 14 0z" fill="${shade(col, 1.0)}" stroke="${edge}" stroke-width=".8"/>`; }
        }
      });
      // message on the front of the biggest tier (or the base of a two-tier cake)
      const msg = st.msg.trim().slice(0, 30);
      if (msg) {
        const g = geo[0], light = lum(st.finish === 'drip' ? '#4a2414' : col) > .55, fs = msg.length > 20 ? 12 : msg.length > 12 ? 15 : 19;
        out += `<text x="160" y="${g.y + g.h * .78}" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-style="italic" font-weight="600" font-size="${fs}" fill="${lum(col) > .55 ? '#7a2e0a' : '#fff'}" stroke="${lum(col) > .55 ? 'none' : 'rgba(0,0,0,.15)'}" stroke-width=".4">${esc(msg)}</text>`;
      }
      const top = geo[geo.length - 1];
      return `<svg viewBox="0 0 ${W} 290" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".35" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient></defs>${out}</svg>`;
    }
    function price() {
      const f = byId[st.flavour], z = SIZES.find(x => x.id === st.size), fin = FINISH.find(x => x[0] === st.finish);
      return Math.round((f.p * z.m + fin[2]) / 500) * 500;
    }
    const stage = $('#cbSvg');
    function paint(pop) {
      stage.innerHTML = cakeSvg();
      if (pop && !reduce) stage.animate([{ transform: 'scale(.96)' }, { transform: 'scale(1.015)', offset: .6 }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
      const f = byId[st.flavour], z = SIZES.find(x => x.id === st.size), fin = FINISH.find(x => x[0] === st.finish);
      $('#cbTitle').textContent = f.n;
      $('#cbSum').textContent = `${z.n} · serves ${z.serves} · ${COLORS[st.color][0]} frosting · ${fin[1]}${st.msg.trim() ? ` · “${st.msg.trim()}”` : ''}`;
      $('#cbPrice').textContent = money(price());
      $('#cbCount').textContent = st.msg.length + ' / 30';
    }
    form.addEventListener('change', e => {
      const n = e.target.name; if (!n) return;
      if (n === 'fl') st.flavour = e.target.value; else if (n === 'sz') st.size = e.target.value; else if (n === 'cl') st.color = +e.target.value; else if (n === 'fn') st.finish = e.target.value;
      paint(true);
    });
    $('#cbMsg').addEventListener('input', e => { st.msg = e.target.value; paint(false); });
    const hint = () => {
      const d = dateEl.value; if (!d) { $('#cbDateHint').textContent = ''; return; }
      const days = Math.round((new Date(d) - new Date(new Date().toISOString().slice(0, 10))) / 864e5);
      $('#cbDateHint').textContent = days < 2 ? '⚠️ That is very soon. Custom cakes usually need 2+ days. The baker will let you know.' : '';
    };
    dateEl.addEventListener('change', hint);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#cbName').value.trim(), phone = $('#cbPhone').value.trim(), status = $('#cbStatus');
      if (!name) { status.textContent = 'Please add your name.'; $('#cbName').focus(); return; }
      if (phone.replace(/\D/g, '').length < 10) { status.textContent = 'Please add a valid phone number.'; $('#cbPhone').focus(); return; }
      const f = byId[st.flavour], z = SIZES.find(x => x.id === st.size), fin = FINISH.find(x => x[0] === st.finish), photos = up.photos.length;
      const summary = `${f.n}, ${z.n}, ${COLORS[st.color][0]} frosting, ${fin[1].toLowerCase()}${st.msg.trim() ? ', “' + st.msg.trim() + '”' : ''}`;
      const build = o => `Hello ${SITE.brand}! 👋 I'd like to order a custom cake (${o.id}):\n\n🎂 Flavour: ${f.n}\n📏 Size: ${z.n} (serves ${z.serves})\n🎨 Frosting: ${COLORS[st.color][0]}\n✨ Finish: ${fin[1]}\n✍️ Message on cake: ${st.msg.trim() ? '“' + st.msg.trim() + '”' : 'none'}\n📅 Needed: ${dateEl.value || 'not sure yet'}\n💰 My estimate: ${money(price())} (please confirm)\n\n👤 ${name} · ${phone}${$('#cbNotes').value.trim() ? '\n\nNotes: ' + $('#cbNotes').value.trim() : ''}${photos ? `\n\n(I have ${photos} reference photo${photos > 1 ? 's' : ''} to send. Attaching in this chat.)` : ''}`;
      const o = placeOrder(build, { lines: [], info: { notes: 'Custom cake: ' + summary + ' · est. ' + money(price()) } });
      try { localStorage.setItem('gc_co', JSON.stringify({ ...saved, name, phone })); } catch {}
      openUrl(waUrl(o.msg)); status.textContent = photos ? 'Opening WhatsApp… attach your photos in the chat.' : 'Opening WhatsApp…'; showDone(o);
    });
    paint(false);
  }

  /* ---------- PARTY PLANNER ---------- */
  const ppList = $('#ppList');
  if (ppList) {
    const PLANS = {
      snacks: { n: '🥟 Small-chops party', items: [['meat-pie', g => g * .6], ['egg-roll', g => g * .5], ['puff-puff', g => g / 6], ['chin-chin', g => g / 8]] },
      feast: { n: '🌯 Full spread', items: [['chicken-shawarma', g => g * .4], ['meat-pie', g => g * .5], ['egg-roll', g => g * .3], ['puff-puff', g => g / 5], ['chin-chin', g => g / 8], ['bbq-fish', g => g / 12]] },
      sweet: { n: '🎂 Cake & sweet table', items: [['vanilla-cake', g => g / 12], ['donut-box', g => g / 5], ['cinnamon-rolls', g => g / 8], ['waffles', g => g * .25]] }
    };
    let plan = 'feast', guests = 30, rows = [];
    $('#ppStyle').innerHTML = Object.entries(PLANS).map(([k, v]) => `<label class="pk"><input type="radio" name="pps" value="${k}"${k === plan ? ' checked' : ''}><span>${v.n}</span></label>`).join('');
    const build = () => { rows = PLANS[plan].items.map(([id, fn]) => ({ id, q: Math.max(1, Math.ceil(fn(guests))) })); draw(); };
    const total = () => rows.reduce((a, r) => a + byId[r.id].p * r.q, 0);
    function draw() {
      $('#ppG').textContent = guests;
      ppList.innerHTML = rows.map((r, i) => {
        const p = byId[r.id];
        const sel = p.fam ? `<select data-v="${i}" aria-label="Choose type">${p.fam.v.map(v => `<option value="${v}"${v === r.id ? ' selected' : ''}>${esc(byId[v].n)}</option>`).join('')}</select>` : '';
        return `<li><span class="ph" data-e="${p.e}"><img loading="lazy" src="images/${p.id}.jpg" alt="" onerror="this.remove()"></span>
          <div><b>${esc(p.n)}</b>${sel}<small>${money(p.p)} each</small></div>
          <div class="qty"><button type="button" data-i="${i}" data-d="-1" aria-label="One less">−</button><span>${r.q}</span><button type="button" data-i="${i}" data-d="1" aria-label="One more">+</button></div>
          <strong>${money(p.p * r.q)}</strong></li>`;
      }).join('');
      okImgs(ppList);
      $('#ppTotal').textContent = money(total());
      $('#ppPer').textContent = `About ${money(Math.round(total() / guests / 10) * 10)} per guest. Ready-to-send amounts are a guide, so tweak freely.`;
    }
    $('#ppGuests').addEventListener('input', e => { guests = +e.target.value; build(); });
    $('#ppStyle').addEventListener('change', e => { plan = e.target.value; build(); });
    ppList.addEventListener('click', e => {
      const b = e.target.closest('[data-d]'); if (!b) return;
      const r = rows[+b.dataset.i]; r.q = Math.max(0, Math.min(99, r.q + +b.dataset.d));
      if (!r.q) rows.splice(+b.dataset.i, 1); draw();
    });
    ppList.addEventListener('change', e => { const s = e.target.closest('[data-v]'); if (s) { rows[+s.dataset.v].id = s.value; draw(); } });
    $('#ppAdd').addEventListener('click', () => {
      if (!rows.length) { toast('Add at least one item first'); return; }
      rows.forEach(r => cart.add(r.id, r.q));
      burst(innerWidth / 2, innerHeight / 2); toast(`🎉 ${rows.length} items for ${guests} guests added to your basket`);
      drawer(true, 'cart');
    });
    build();
  }

  /* ---------- FAQ search ---------- */
  const fq = $('#faqQ');
  if (fq) {
    const items = $$('.faq details');
    fq.addEventListener('input', () => {
      const t = fq.value.trim().toLowerCase(); let n = 0;
      items.forEach(d => { const hit = !t || d.textContent.toLowerCase().includes(t); d.hidden = !hit; if (hit) n++; if (t && hit) d.open = true; else if (!t) d.open = false; });
      $$('.faq-g').forEach(g => g.hidden = !$$('details', g).some(d => !d.hidden));
      $('#faqEmpty').hidden = n > 0;
    });
  }
};
window.ZEE ? start() : document.addEventListener('zee:ready', start, { once: true });
})();
