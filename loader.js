/* Shawarma drawing loader — outlines are drawn first, then colours fill in.
   Shows once per visit (browser session). To show it on every page,
   delete the two sessionStorage lines below. */
(function () {
  try {
    if (sessionStorage.getItem('gc_seen')) return;
    sessionStorage.setItem('gc_seen', '1');
  } catch (e) {}
  var d = document.createElement('div');
  d.id = 'loader';
  d.setAttribute('aria-hidden', 'true');
  var P = function (path, c, t, nf) {
    return '<path class="d' + (nf ? ' nf' : '') + '" pathLength="1" style="--c:' + c + ';--t:' + t + 's" d="' + path + '"/>';
  };
  d.innerHTML =
    '<svg viewBox="0 0 240 240" fill="none">' +
    P('M78 154L162 154L146 214Q120 224 94 214Z', '#ffffff', 0) +
    P('M100 160L104 216M120 160L120 220M140 160L136 216', '#ffd1a3', 0.25, 1) +
    P('M64 96L176 96L160 158L80 158Z', '#ffe0b0', 0.4) +
    P('M64 96Q120 74 176 96Q120 118 64 96Z', '#f2b96b', 0.65) +
    P('M70 94Q78 74 90 86Q96 66 108 82Q118 62 128 82Q140 64 150 84Q160 72 170 94Q120 104 70 94Z', '#7ec850', 0.85) +
    P('M84 92Q92 66 112 80Q118 90 112 100Q96 102 84 92Z', '#8d4b27', 1.0) +
    P('M124 98Q128 70 150 76Q164 84 158 98Q142 104 124 98Z', '#a05a2c', 1.1) +
    P('M100 88a9 9 0 1 0 18 0a9 9 0 1 0-18 0', '#e63b2e', 1.25) +
    P('M136 86a8 8 0 1 0 16 0a8 8 0 1 0-16 0', '#e63b2e', 1.35) +
    P('M84 90Q96 78 106 92T128 90T152 92T168 90', '#fff7e6', 1.5, 1) +
    P('M90 114L106 142M118 112L130 148M146 114L152 142', '#b8651b', 1.7, 1) +
    '</svg><p>Wrapping up something tasty…</p>';
  document.body.insertBefore(d, document.body.firstChild);
  var t0 = Date.now(), MIN = 2600;
  function hide() {
    setTimeout(function () {
      d.classList.add('hide');
      setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 700);
    }, Math.max(0, MIN - (Date.now() - t0)));
  }
  if (document.readyState === 'complete') hide(); else addEventListener('load', hide);
  setTimeout(function () { d.classList.add('hide'); }, 6000);
})();
