/* =========================================================
   Zee Signature Bakes — motion (v8)
   Animations inspired by the "20 high-craft transitions" video:
   3D tilt + glare · like-button particles · input clear with dissolve ·
   skeleton loader + reveal · "learn more" arrow · plus CSS-only ones in style.css
   (number pop-in, text swap, gooey chat button, icon swap, success check,
   avatar-group + card-stack hover, error shake, shimmer text, edge glow,
   dropdown morph, toast, checkbox draw).
   Everything respects "reduce motion" and is skipped on touch where it needs a pointer.
   ========================================================= */
(() => {
'use strict';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* 1. 3D tilt with a glare that follows the pointer */
function tilt() {
  if (reduce || !fine) return;
  const sel = '[data-tilt], .pimg, .cake-stage';
  let cur = null, raf = 0, ev = null;
  const apply = () => {
    raf = 0; if (!cur || !ev) return;
    const r = cur.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
    cur.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg');
    cur.style.setProperty('--rx', ((.5 - y) * 8).toFixed(2) + 'deg');
    cur.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); cur.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
  };
  document.addEventListener('pointermove', e => {
    const t = e.target.closest && e.target.closest(sel);
    if (cur && cur !== t) { cur.classList.remove('tilting'); cur.style.removeProperty('--rx'); cur.style.removeProperty('--ry'); cur = null; }
    if (!t) return;
    if (!t.querySelector(':scope > .glare')) { const g = document.createElement('i'); g.className = 'glare'; g.setAttribute('aria-hidden', 'true'); t.append(g); }
    cur = t; t.classList.add('tilting'); ev = e; if (!raf) raf = requestAnimationFrame(apply);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { if (cur) { cur.classList.remove('tilting'); cur.style.removeProperty('--rx'); cur.style.removeProperty('--ry'); cur = null; } }, true);
}

/* 18. like button: little hearts scatter */
function likes() {
  if (reduce) return;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-fav]'); if (!b) return;
    setTimeout(() => {
      if (!b.classList.contains('on')) return;
      const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      for (let i = 0; i < 9; i++) {
        const p = document.createElement('i'); p.className = 'heartp'; p.textContent = i % 3 ? '♥' : '✦';
        p.style.cssText = `left:${cx}px;top:${cy}px;color:${['#ff7a1a', '#ff4d6d', '#ffb703', '#d24a05'][i % 4]};font-size:${10 + Math.random() * 10}px`;
        document.body.append(p);
        const a = (i / 9) * Math.PI * 2 + Math.random() * .6, d = 26 + Math.random() * 30;
        p.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 8}px)) scale(1)`, opacity: 1, offset: .55 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.25}px), calc(-50% + ${Math.sin(a) * d * 1.25 + 10}px)) scale(.4)`, opacity: 0 }], { duration: 700 + Math.random() * 200, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => p.remove();
      }
    }, 0);
  });
}

/* 11. clearing a search box: the letters dissolve away */
function dissolveClear() {
  $$('input#q, input#faqQ').forEach(inp => {
    if (inp.parentElement.classList.contains('sbox')) return;
    const box = document.createElement('span'); box.className = 'sbox'; inp.replaceWith(box); box.append(inp);
    const x = document.createElement('button'); x.type = 'button'; x.className = 'sclr'; x.setAttribute('aria-label', 'Clear search'); x.innerHTML = '×'; x.hidden = true; box.append(x);
    const upd = () => { x.hidden = !inp.value; };
    inp.addEventListener('input', upd);
    x.addEventListener('click', () => {
      const v = inp.value; if (!v) return;
      if (!reduce) {
        const cs = getComputedStyle(inp), ov = document.createElement('span'); ov.className = 'dis'; ov.setAttribute('aria-hidden', 'true');
        ov.style.cssText = `font:${cs.font};padding:${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft};letter-spacing:${cs.letterSpacing}`;
        ov.innerHTML = [...v].map((c, i) => `<b style="--d:${i * 22}ms">${c === ' ' ? '&nbsp;' : c.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]))}</b>`).join('');
        box.append(ov); setTimeout(() => ov.remove(), 650 + v.length * 22);
      }
      inp.value = ''; x.hidden = true; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus({ preventScroll: true });
    });
    upd();
  });
}

/* 12. skeleton cards shimmer for a moment, then the real cards fade in */
function skeletons() {
  if (reduce) return;
  $$('#menu-grid, [data-grid]').forEach(g => {
    const n = g.children.length; if (!n || g.dataset.skel) return; g.dataset.skel = '1';
    const kids = [...g.children]; kids.forEach(k => k.style.visibility = 'hidden');
    const sk = document.createElement('div'); sk.className = g.className + ' skel'; sk.setAttribute('aria-hidden', 'true');
    sk.innerHTML = Array.from({ length: Math.min(n, 8) }, () => '<div class="card sk"><div class="ph"></div><div class="cb"><i class="l1"></i><i class="l2"></i><i class="l3"></i></div></div>').join('');
    g.before(sk); g.classList.add('hold');
    setTimeout(() => {
      sk.remove(); g.classList.remove('hold');
      kids.forEach((k, i) => { k.style.visibility = ''; k.style.animation = `skin .55s ${Math.min(i, 8) * 40}ms both cubic-bezier(.2,.8,.2,1)`; });
    }, 420);
  });
}

/* 19. "Learn more →": the arrow opens up on hover (or press) */
function arrows(root = document) {
  $$('.go, .btn, a.lnk, .cta a', root).forEach(el => {
    if (el.dataset.arr) return;
    const last = el.lastChild;
    if (!last || last.nodeType !== 3 || !/\s*(→|->)\s*$/.test(last.textContent)) return;
    el.dataset.arr = '1'; last.textContent = last.textContent.replace(/\s*(→|->)\s*$/, '');
    const i = document.createElement('i'); i.className = 'arr'; i.setAttribute('aria-hidden', 'true'); el.append(i);
  });
}
function watchArrows() {
  arrows(); let t = 0;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(arrows, 120); }).observe(document.body, { childList: true, subtree: true });
}

const start = () => { tilt(); likes(); dissolveClear(); skeletons(); watchArrows(); };
window.ZEE ? start() : document.addEventListener('zee:ready', start, { once: true });
})();
