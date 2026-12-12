/* NIRMAZA brand theme: navy, teal and orange to match the logo. One theme only; there is no theme picker. */
(function () {
  'use strict';
  document.documentElement.setAttribute('data-theme', 'brand');
  try { localStorage.removeItem('nz_theme'); } catch (e) { }
  var T = 'html[data-theme="brand"]';
  var css = '' +
  T + '{--primary:#12a58e;--dark:#0b2a5b;--light:#f3f7f9;--accent:#f59a1f;--text:#0b2a5b;--muted:#5f6f86;--line:#e1ebf0;--success:#12a58e}' +
  T + ' header{background:#fff;border-bottom:0;box-shadow:0 4px 18px rgba(11,42,91,.07)}' +
  T + ' .logo{color:#0b2a5b}' + T + ' .logo span{color:#12a58e}' +
  T + ' .hero{background:linear-gradient(135deg,#0b2a5b,#12408a)!important;border-radius:28px;box-shadow:0 14px 34px rgba(11,42,91,.25)}' +
  T + ' .card,' + T + ' .tile,' + T + ' .biz,' + T + ' .pcard,' + T + ' .mtile,' + T + ' .stat,' + T + ' .req-item,' + T + ' .steps div{border:1px solid #e6eef2!important;border-radius:22px;box-shadow:0 8px 24px rgba(11,42,91,.07)}' +
  T + ' .btn:not(.ghost):not(.alt){background:#12a58e;color:#fff;border-radius:14px}' +
  T + ' .btn.ghost{background:#e3f5f2;color:#0e8a77}' +
  T + ' .cat{background:#fff!important;color:#0b2a5b!important;border:1px solid #e6eef2;border-radius:24px;box-shadow:0 8px 24px rgba(11,42,91,.08)}' +
  T + ' .cat::after{background:color-mix(in srgb,var(--c1) 14%,#fff)}' +
  T + ' .cat .ico{background:color-mix(in srgb,var(--c1) 16%,#fff)}' +
  T + ' .cat .go{background:#e3f5f2;color:#0e8a77}';
  css += '.logo .nzlogo{height:46px!important;width:auto}@media(max-width:560px){.logo .nzlogo{height:30px!important;max-width:38vw}.logo{min-width:0;flex-shrink:1}}';
  var st = document.createElement('style'); st.id = 'nzThemeCss'; st.textContent = css; document.head.appendChild(st);
})();
