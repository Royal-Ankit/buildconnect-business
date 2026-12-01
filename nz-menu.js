/* NIRMAZA shade-card menu: three lines in the header open a fan of colour cards, one per service. Works in both apps. */
(function () {
  'use strict';
  var APP = window.NZ_APP === 'business' ? 'business' : 'customer';
  var CARDS = APP === 'business' ? [
    ['Studio', 'studio.html', '#ffd6a5'], ['Dashboard', 'dashboard.html', '#f4e3c1'], ['My business', 'business.html', '#f0b27a'], ['Interior designer', 'interior-register.html', '#e8a0b4'],
    ['Elevator products', 'elevator-products.html', '#f2c94c'], ['Architect', 'business.html?category=architect', '#8fd19e'], ['Contractor', 'business.html?category=contractor', '#7fc7d9'],
    ['Solar & Wind', 'business.html?category=solar', '#a58fe0']
  ] : [
    ['Studio', 'studio.html', '#ffd6a5'], ['Architect', 'architects.html', '#f4e3c1'], ['Contractor', 'contractors.html', '#f0b27a'], ['Interior', 'interiors.html', '#e8a0b4'], ['Paint & Walls', 'paint-visualizer.html', '#f2c94c'],
    ['Solar & Wind', 'solar.html', '#8fd19e'], ['Carpenter', 'carpenters.html', '#7fc7d9'], ['Materials', 'materials.html', '#a58fe0'], ['Elevator', 'elevators.html', '#f7b7a3']
  ];
  var css = '' +
    '#nzMb{all:unset;box-sizing:border-box;cursor:pointer;width:40px;height:40px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;flex:none;margin-right:6px}' +
    '#nzTheme>button{display:none!important}header .bar>a{white-space:nowrap}@media(max-width:380px){header .bar>a:not(.logo){font-size:13px}header .logo{font-size:20px!important}}' +
    '#nzMb:hover{background:rgba(0,0,0,.06)}#nzMb:focus-visible{outline:3px solid #16a34a}' +
    '#nzMb i{display:block;height:2.3px;background:#0f1b3d;border-radius:2px;width:20px}#nzMb span{display:flex;flex-direction:column;gap:4.5px}#nzMb i:nth-child(2){width:13px}' +
    '#nzMb.fl{position:fixed;left:10px;top:10px;z-index:900;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.18)}' +
    '#nzM{position:fixed;inset:0;z-index:100000;background:#f7f2ea;visibility:hidden;opacity:0;transition:opacity .3s,visibility 0s .3s;overflow:hidden;font-family:inherit;color:#0f1b3d}' +
    '#nzM.open{visibility:visible;opacity:1;transition:opacity .3s}' +
    '#nzM .hd{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;padding:14px 16px;gap:10px}' +
    '#nzM .hd h3{margin:0;font-size:19px}#nzM .hd small{display:block;font-size:12px;color:#6b7686;font-weight:600}' +
    '#nzM .x{all:unset;cursor:pointer;margin-left:auto;width:38px;height:38px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 2px 8px rgba(0,0,0,.12)}' +
    '#nzM .x:focus-visible,#nzM .cd:focus-visible,#nzM .bt button:focus-visible,#nzM .st button:focus-visible,#nzM .st a:focus-visible{outline:3px solid #16a34a}' +
    '#nzM .dk{position:absolute;left:0;right:0;top:70px;bottom:92px;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab;overflow:hidden;z-index:1}#nzM .dk.dg{cursor:grabbing}' +
    '#nzM .cd{all:unset;box-sizing:border-box;cursor:pointer;position:absolute;left:50%;top:calc(50% - 26px);border-radius:20px;transform-origin:50% 100%;background:#fff;box-shadow:0 10px 26px rgba(0,0,0,.26);border:1px solid #eee;display:block;overflow:hidden;color:#0f1b3d;will-change:transform;-webkit-user-drag:none;-webkit-tap-highlight-color:transparent}' +
    '#nzM .cd u{position:absolute;left:0;right:0;top:0;height:66%;display:block}' +
    '#nzM .cd small{position:absolute;left:16px;top:14px;font-size:11px;font-weight:800;letter-spacing:1.6px;color:rgba(15,27,61,.55)}' +
    '#nzM .cd b{position:absolute;left:16px;right:12px;top:calc(66% - 62px);font-size:25px;font-weight:800;line-height:1.1;color:#0f1b3d}' +
    '#nzM .cd em{position:absolute;left:16px;bottom:20px;font-style:normal;font-size:10px;letter-spacing:2px;color:#8a8a8a}' +
    '#nzM .cd i{position:absolute;right:12px;bottom:12px;font-style:normal;font-size:13px;font-weight:800;color:#fff;background:#16a34a;padding:9px 15px;border-radius:999px;opacity:0;transform:scale(.8);transition:opacity .2s,transform .2s}' +
    '#nzM .cd.ac i{opacity:1;transform:none}' +
    '#nzM .ar{all:unset;box-sizing:border-box;position:absolute;top:calc(50% - 46px);width:40px;height:40px;border-radius:50%;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.2);display:none;align-items:center;justify-content:center;font-size:24px;line-height:1;cursor:pointer;z-index:3000}' +
    '#nzM .ar.l{left:12px}#nzM .ar.r{right:12px}#nzM .ar:focus-visible{outline:3px solid #16a34a}@media(hover:hover) and (min-width:700px){#nzM .ar{display:flex}}' +
    '#nzM .hint{position:absolute;left:0;right:0;bottom:30px;text-align:center;font-size:12px;color:#6b7686;font-weight:600;padding:0 16px;pointer-events:none}' +
    '#nzM .dots{position:absolute;left:0;right:0;bottom:2px;display:flex;justify-content:center;gap:2px}' +
    '#nzM .dots button{all:unset;cursor:pointer;padding:9px 4px}#nzM .dots button:after{content:"";display:block;width:7px;height:7px;border-radius:7px;background:#cfc6b6;transition:width .25s,background .25s}#nzM .dots button.on:after{width:20px;background:#16a34a}#nzM .dots button:focus-visible{outline:2px solid #16a34a}' +
    '#nzM .bt{position:absolute;left:0;right:0;bottom:0;padding:12px 14px calc(14px + env(safe-area-inset-bottom,0px));display:flex;gap:8px;z-index:70;max-width:520px;margin:0 auto}' +
    '#nzM .bt button{all:unset;box-sizing:border-box;cursor:pointer;flex:1;padding:13px 4px;border-radius:14px;text-align:center;font-weight:800;font-size:13.5px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.1)}' +
    '#nzM .bt button:last-child{background:#16a34a;color:#fff}' +
    '#nzM .st{position:absolute;left:14px;right:14px;bottom:70px;z-index:80;max-width:492px;margin:0 auto;background:#fff;border-radius:18px;padding:12px;box-shadow:0 12px 30px rgba(0,0,0,.25);display:none}' +
    '#nzM .st.on{display:block}#nzM .st h4{margin:0 0 8px;font-size:14px}' +
    '#nzM .st .row{display:flex;gap:8px;margin-bottom:8px}#nzM .st button,#nzM .st a{all:unset;box-sizing:border-box;cursor:pointer;flex:1;text-align:center;padding:10px 6px;border-radius:12px;border:2px solid #e5e7eb;font-weight:700;font-size:13px;color:#0f1b3d}' +
    '#nzM .st button.on{border-color:#16a34a;background:#e8f7ee}' +
    '@media (prefers-reduced-motion:reduce){#nzM,#nzM .cd{transition-duration:.01s}}';
  var st = document.createElement('style'); st.id = 'nzMenuCss'; st.textContent = css; document.head.appendChild(st);

  var menu = null;
  function loggedIn() { try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^sb-.*-auth-token$/.test(k) && localStorage.getItem(k)) return true; } } catch (e) { } return false; }
  function setTheme(t) { var o = document.querySelector('#nzTheme .opt[data-t="' + t + '"]'); if (o) o.click(); else { try { localStorage.setItem('nz_theme', t); } catch (e) { } location.reload(); } }
  function curTheme() { try { return localStorage.getItem('nz_theme') || 'fresh'; } catch (e) { return 'fresh'; } }
  function chatUrl() { var w = (window.NZ && NZ.CONTACT && NZ.CONTACT.whatsapp || '').replace(/\D/g, ''); return w ? 'https://wa.me/' + w : 'contact.html'; }
  /* ---- swipe deck: pos is a decimal card index; cards are positioned from it on every frame ---- */
  var D = { pos: 0, idx: 0, W: 200, H: 300, spread: 1, raf: 0, drag: null, moved: false, lock: false, wl: false }, cards = [], dots = [];
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function sizes() {
    var w = window.innerWidth, vh = window.innerHeight;
    D.W = Math.round(clamp(w * 0.58, 150, 230)); D.H = Math.round(clamp((vh - 70 - 92 - 64) * 0.96, 250, 430));
    cards.forEach(function (c) { c.style.width = D.W + 'px'; c.style.height = D.H + 'px'; c.style.marginLeft = (-D.W / 2) + 'px'; c.style.marginTop = (-D.H / 2) + 'px'; });
  }
  function render() {
    var W = D.W, sp = D.spread, w = window.innerWidth;
    cards.forEach(function (c, i) {
      var d = i - D.pos, ad = Math.abs(d), sg = d < 0 ? -1 : 1;
      var x = sg * (Math.min(ad, 1) * W * 0.62 + Math.max(ad - 1, 0) * W * 0.2);
      var rot = clamp(d * 8, -24, 24), sc = 1 - Math.min(ad, 3) * 0.07, y = Math.min(ad, 3) * 10;
            c.style.transform = 'translate3d(' + (x * sp + (1 - sp) * w * 0.55).toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + (rot * sp).toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
      c.style.opacity = (ad > 3.2 ? 0 : Math.min(1, sp * 1.6)).toFixed(2);
      c.style.zIndex = 1000 - Math.round(ad * 10);
      var act = ad < 0.5; c.classList.toggle('ac', act); c.tabIndex = act ? 0 : -1;
    });
    var cur = clamp(Math.round(D.pos), 0, cards.length - 1);
    dots.forEach(function (b, i) { b.classList.toggle('on', i === cur); });
  }
  function stop() { if (D.raf) cancelAnimationFrame(D.raf); D.raf = 0; }
  function go(to, dur) {
    to = clamp(Math.round(to), 0, cards.length - 1); stop(); D.idx = to;
    var from = D.pos, t0 = performance.now(); dur = reduce ? 0 : (dur || 460);
    if (!dur) { D.pos = to; render(); return; }
    (function f(t) {
      var k = Math.min(1, (t - t0) / dur), c1 = 1.1, c3 = c1 + 1, e = 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
      D.pos = from + (to - from) * e; render();
      if (k < 1) D.raf = requestAnimationFrame(f); else { D.pos = to; render(); try { if (navigator.vibrate) navigator.vibrate(6); } catch (er) { } }
    })(t0);
  }
  function intro() {
    stop(); D.pos = 0; D.idx = 0; D.spread = reduce ? 1 : 0; render(); if (reduce) return;
    var t0 = performance.now();
    D.raf = requestAnimationFrame(function f(t) { var k = Math.min(1, (t - t0) / 560); D.spread = 1 - Math.pow(1 - k, 3); render(); if (k < 1) D.raf = requestAnimationFrame(f); else D.raf = 0; });
  }
  function soft(p) { var n = cards.length - 1; return p < 0 ? p * 0.35 : (p > n ? n + (p - n) * 0.35 : p); }
  function wireDeck(dk) {
    dk.addEventListener('pointerdown', function (e) {
      if ((e.pointerType === 'mouse' && e.button > 0) || e.target.closest('.ar,.dots')) return;
      stop(); D.spread = 1; D.drag = { x: e.clientX, pos: D.pos, s: [[e.clientX, performance.now()]] }; D.moved = false;
    });
    window.addEventListener('pointermove', function (e) {
      var g = D.drag; if (!g) return; var dx = e.clientX - g.x;
      if (!D.moved && Math.abs(dx) > 7) { D.moved = true; dk.classList.add('dg'); }
      if (!D.moved) return;
      D.pos = soft(g.pos - dx / (D.W * 0.62)); render();
      var now = performance.now(); g.s.push([e.clientX, now]); while (g.s.length > 2 && now - g.s[0][1] > 100) g.s.shift();
    });
    function end() {
      var g = D.drag; if (!g) return; D.drag = null; dk.classList.remove('dg');
      if (!D.moved) return;
      D.lock = true; setTimeout(function () { D.lock = false; }, 60);
      var a = g.s[0], b = g.s[g.s.length - 1], dt = Math.max(1, b[1] - a[1]), v = (b[0] - a[0]) / dt; // px per ms, + = moving right
      var target = D.pos - (v / (D.W * 0.62)) * 240, base = Math.round(D.pos);
      go(clamp(target, base - 3, base + 3));
    }
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    dk.addEventListener('dragstart', function (e) { e.preventDefault(); });
    dk.addEventListener('wheel', function (e) {
      var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(dx) < 4) return;
      e.preventDefault(); if (D.wl) return; D.wl = true; setTimeout(function () { D.wl = false; }, 260); go(D.idx + (dx > 0 ? 1 : -1));
    }, { passive: false });
  }
  function build() {
    menu = document.createElement('div'); menu.id = 'nzM'; menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-label', 'Menu');
    var h = '<div class="hd"><div><h3>' + (APP === 'business' ? 'Business menu' : 'Choose a service') + '</h3><small>NIRMAZA &middot; Building Better Living</small></div><button class="x" type="button" aria-label="Close menu" data-x>&times;</button></div>';
    h += '<div class="dk">';
    CARDS.forEach(function (c, k) { h += '<a class="cd" draggable="false" href="' + c[1] + '"><u style="background:' + c[2] + '"></u><small>' + ('0' + (k + 1)).slice(-2) + ' / ' + ('0' + CARDS.length).slice(-2) + '</small><b>' + c[0] + '</b><em>NIRMAZA</em><i>Open &rarr;</i></a>'; });
    h += '<button type="button" class="ar l" data-ar="-1" aria-label="Previous service">&lsaquo;</button><button type="button" class="ar r" data-ar="1" aria-label="Next service">&rsaquo;</button>';
    h += '<div class="hint">Swipe to browse &middot; tap the centre card to open</div><div class="dots">' + CARDS.map(function (c, k) { return '<button type="button" data-dot="' + k + '" aria-label="' + c[0] + '"></button>'; }).join('') + '</div></div>';
    h += '<div class="st" id="nzSt"></div><div class="bt"><button type="button" data-s>Settings</button><button type="button" data-c>Contact</button><button type="button" data-chat>Chat with us</button></div>';
    menu.innerHTML = h; document.body.appendChild(menu);
    cards = Array.prototype.slice.call(menu.querySelectorAll('.cd')); dots = Array.prototype.slice.call(menu.querySelectorAll('[data-dot]')); wireDeck(menu.querySelector('.dk'));
    menu.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest('.st') && !t.closest('.bt')) document.getElementById('nzSt').classList.remove('on');
      var cd = t.closest('.cd');
      if (cd) { if (D.lock) { e.preventDefault(); return; } var i = cards.indexOf(cd); if (i === D.idx && Math.abs(D.pos - i) < 0.5) return; e.preventDefault(); go(i); return; }
      var ar = t.closest('[data-ar]'); if (ar) { go(D.idx + parseInt(ar.getAttribute('data-ar'), 10)); return; }
      var dt = t.closest('[data-dot]'); if (dt) { go(parseInt(dt.getAttribute('data-dot'), 10)); return; }
      if (t.closest('[data-x]')) return close();
      if (t.closest('[data-s]')) return settings();
      if (t.closest('[data-c]')) { location.href = 'contact.html'; return; }
      if (t.closest('[data-chat]')) { var u = chatUrl(); if (u.indexOf('http') === 0) window.open(u, '_blank', 'noopener'); else location.href = u; return; }
      var lg = t.closest('[data-lg]'); if (lg && window.NZ_I18N) { NZ_I18N.set(lg.getAttribute('data-lg')); return; }
      var th = t.closest('[data-th]'); if (th) { setTheme(th.getAttribute('data-th')); close(); return; }
      if (t.closest('[data-out]')) { var b = document.getElementById('logoutBtn') || document.getElementById('logoutLink'); if (b) { b.click(); close(); } else { try { Object.keys(localStorage).forEach(function (k) { if (/^sb-/.test(k)) localStorage.removeItem(k); }); } catch (er) { } location.href = 'index.html'; } return; }
    });
    document.addEventListener('keydown', function (e) { if (!menu.classList.contains('open')) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') go(D.idx - 1); else if (e.key === 'ArrowRight') go(D.idx + 1); else if (e.key === 'Home') go(0); else if (e.key === 'End') go(cards.length - 1); });
    window.addEventListener('resize', function () { if (menu) { sizes(); render(); } });
  }
  function settings() {
    var s = document.getElementById('nzSt'), th = curTheme();
    if (s.classList.contains('on')) { s.classList.remove('on'); return; }
    s.innerHTML = '<h4>Settings</h4><div class="row"><button type="button" data-th="fresh" class="' + (th === 'fresh' ? 'on' : '') + '">Fresh Light</button><button type="button" data-th="sand" class="' + (th === 'sand' ? 'on' : '') + '">Warm Sand</button></div>' +
      '<h4>Language</h4><div class="row" data-noi18n>' + Object.keys((window.NZ_I18N && NZ_I18N.langs) || { en: 'English' }).map(function (k) { return '<button type="button" data-lg="' + k + '" class="' + (((window.NZ_I18N && NZ_I18N.lang) || 'en') === k ? 'on' : '') + '">' + NZ_I18N.langs[k] + '</button>'; }).join('') + '</div>' +
      '<div class="row">' + (loggedIn() ? '<button type="button" data-out>Logout</button>' : '<a href="login.html">Login</a><a href="signup.html">Sign up</a>') + '</div>';
    s.classList.add('on');
  }
  var lastFocus = null;
  function open() { if (!menu) build(); sizes(); intro(); lastFocus = document.activeElement; document.getElementById('nzSt').classList.remove('on'); document.body.style.overflow = 'hidden'; requestAnimationFrame(function () { menu.classList.add('open'); var x = menu.querySelector('.x'); if (x) x.focus(); }); }
  function close() { if (!menu) return; stop(); menu.classList.remove('open'); document.body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function mount() {
    if (document.getElementById('nzMb')) return;
    var b = document.createElement('button'); b.id = 'nzMb'; b.type = 'button'; b.setAttribute('aria-label', 'Open menu'); b.innerHTML = '<span><i></i><i></i><i></i></span>'; b.onclick = open;
    var host = document.querySelector('header .bar') || document.querySelector('header');
    if (host) host.insertBefore(b, host.firstChild); else { b.className = 'fl'; document.body.appendChild(b); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
