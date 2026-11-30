/* NIRMAZA shade-card menu: three lines in the header open a fan of colour cards, one per service. Works in both apps. */
(function () {
  'use strict';
  var APP = window.NZ_APP === 'business' ? 'business' : 'customer';
  var CARDS = APP === 'business' ? [
    ['Dashboard', 'dashboard.html', '#f4e3c1'], ['My business', 'business.html', '#f0b27a'], ['Interior designer', 'interior-register.html', '#e8a0b4'],
    ['Elevator products', 'elevator-products.html', '#f2c94c'], ['Architect', 'business.html?category=architect', '#8fd19e'], ['Contractor', 'business.html?category=contractor', '#7fc7d9'],
    ['Solar & Wind', 'business.html?category=solar', '#a58fe0']
  ] : [
    ['Architect', 'architects.html', '#f4e3c1'], ['Contractor', 'contractors.html', '#f0b27a'], ['Interior', 'interiors.html', '#e8a0b4'], ['Paint & Walls', 'paint-visualizer.html', '#f2c94c'],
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
    '#nzM .cd{all:unset;box-sizing:border-box;cursor:pointer;position:absolute;left:50%;bottom:110px;border-radius:14px;transform-origin:50% 92%;background:#fff;box-shadow:0 6px 16px rgba(0,0,0,.24);border:1px solid #eee;transform:rotate(0);transition:transform .55s cubic-bezier(.2,1.2,.4,1);display:block;overflow:hidden;color:#0f1b3d}' +
    '#nzM.open .cd{transform:rotate(var(--a))}#nzM .cd:hover{filter:brightness(1.05)}' +
    '#nzM .cd u{position:absolute;left:0;top:0;bottom:0;width:48px;display:block}' +
    '#nzM .cd b{position:absolute;left:14px;top:14px;writing-mode:vertical-rl;font-size:14px;font-weight:800;line-height:1;white-space:nowrap;color:#0f1b3d;letter-spacing:.3px}' +
    '#nzM .cd small{position:absolute;left:60px;top:14px;font-size:9px;color:#8a8a8a;letter-spacing:1.5px}' +
    '#nzM .cd i{position:absolute;right:12px;bottom:14px;font-style:normal;font-size:12px;font-weight:800;color:#16a34a}' +
    '#nzM .pv{position:absolute;left:50%;bottom:116px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#2b2b2b;box-shadow:0 0 0 3px #d8cfc0;z-index:60;pointer-events:none}' +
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
  function layout() {
    var w = window.innerWidth, vh = window.innerHeight, n = CARDS.length, H = Math.round(Math.min(380, Math.max(240, vh * 0.5))), W = Math.round(Math.min(150, Math.max(112, w * 0.34))), span = 44, rad = Math.PI / 180;
    while (span > 14 && (H * 0.92 * Math.sin(span * rad) + (W / 2) * Math.cos(span * rad)) > w / 2 - 6) span -= 1;
    var bottom = Math.round(112 + Math.max(0, (vh - 112 - 80 - H * 1.02) / 3));
    Array.prototype.forEach.call(menu.querySelectorAll('.cd'), function (c, k) {
      var a = -span + k * (2 * span / (n - 1));
      c.style.width = W + 'px'; c.style.height = H + 'px'; c.style.marginLeft = (-W / 2) + 'px'; c.style.bottom = bottom + 'px'; c.style.setProperty('--a', a.toFixed(1) + 'deg');
    });
    menu.querySelector('.pv').style.bottom = (bottom + H * 0.08 - 7) + 'px';
  }
  function build() {
    menu = document.createElement('div'); menu.id = 'nzM'; menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-label', 'Menu');
    var h = '<div class="hd"><div><h3>' + (APP === 'business' ? 'Business menu' : 'Choose a service') + '</h3><small>NIRMAZA &middot; Building Better Living</small></div><button class="x" type="button" aria-label="Close menu" data-x>&times;</button></div>';
    CARDS.forEach(function (c, k) { h += '<a class="cd" href="' + c[1] + '" style="z-index:' + (k + 1) + '"><u style="background:' + c[2] + '"></u><b>' + c[0] + '</b><small>NIRMAZA</small><i>Open &rarr;</i></a>'; });
    h += '<div class="pv"></div><div class="st" id="nzSt"></div><div class="bt"><button type="button" data-s>Settings</button><button type="button" data-c>Contact</button><button type="button" data-chat>Chat with us</button></div>';
    menu.innerHTML = h; document.body.appendChild(menu);
    menu.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('[data-x]')) return close();
      if (t.closest('[data-s]')) return settings();
      if (t.closest('[data-c]')) { location.href = 'contact.html'; return; }
      if (t.closest('[data-chat]')) { var u = chatUrl(); if (u.indexOf('http') === 0) window.open(u, '_blank', 'noopener'); else location.href = u; return; }
      var lg = t.closest('[data-lg]'); if (lg && window.NZ_I18N) { NZ_I18N.set(lg.getAttribute('data-lg')); return; }
      var th = t.closest('[data-th]'); if (th) { setTheme(th.getAttribute('data-th')); close(); return; }
      if (t.closest('[data-out]')) { var b = document.getElementById('logoutBtn') || document.getElementById('logoutLink'); if (b) { b.click(); close(); } else { try { Object.keys(localStorage).forEach(function (k) { if (/^sb-/.test(k)) localStorage.removeItem(k); }); } catch (er) { } location.href = 'index.html'; } return; }
      if (!t.closest('.st') && !t.closest('.bt')) document.getElementById('nzSt').classList.remove('on');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) close(); });
    window.addEventListener('resize', function () { if (menu) layout(); });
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
  function open() { if (!menu) build(); layout(); lastFocus = document.activeElement; document.getElementById('nzSt').classList.remove('on'); document.body.style.overflow = 'hidden'; requestAnimationFrame(function () { menu.classList.add('open'); var x = menu.querySelector('.x'); if (x) x.focus(); }); }
  function close() { if (!menu) return; menu.classList.remove('open'); document.body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function mount() {
    if (document.getElementById('nzMb')) return;
    var b = document.createElement('button'); b.id = 'nzMb'; b.type = 'button'; b.setAttribute('aria-label', 'Open menu'); b.innerHTML = '<span><i></i><i></i><i></i></span>'; b.onclick = open;
    var host = document.querySelector('header .bar') || document.querySelector('header');
    if (host) host.insertBefore(b, host.firstChild); else { b.className = 'fl'; document.body.appendChild(b); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
