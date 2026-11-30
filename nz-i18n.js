/* NIRMAZA language switch. English is the default. Hindi text comes from nz-hi.js (English text -> Hindi).
   No page was changed: this script swaps matching text on the page, including text that appears later. */
(function () {
  var KEY = 'nz_lang', LANGS = { en: 'English', hi: 'हिन्दी' };
  function get() { try { var l = localStorage.getItem(KEY); return LANGS[l] ? l : 'en'; } catch (e) { return 'en'; } }
  var lang = get();
  window.NZ_I18N = {
    lang: lang, langs: LANGS,
    set: function (l) { if (!LANGS[l]) return; try { localStorage.setItem(KEY, l); } catch (e) { } location.reload(); }
  };
  if (lang === 'en') return;
  document.documentElement.lang = lang;
  var DICT = window.NZ_HI || {}, ATTRS = ['placeholder', 'title', 'aria-label', 'alt'], busy = false;
  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function tr(s) { var k = norm(s); return k && Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null; }
  function skip(n) { for (var e = n.nodeType === 1 ? n : n.parentNode; e && e.nodeType === 1; e = e.parentNode) { var t = e.tagName; if (t === 'SCRIPT' || t === 'STYLE' || t === 'TEXTAREA' || t === 'CODE' || t === 'NOSCRIPT' || e.hasAttribute('data-noi18n')) return true; } return false; }
  function text(n) {
    if (skip(n)) return; var v = n.nodeValue; if (!v || !/[A-Za-z]{2}/.test(v)) return;
    var h = tr(v); if (h === null) return;
    var m = v.match(/^(\s*)[\s\S]*?(\s*)$/); n.nodeValue = m[1] + h + m[2];
  }
  function attrs(el) {
    if (skip(el)) return;
    ATTRS.forEach(function (a) { if (el.hasAttribute(a)) { var h = tr(el.getAttribute(a)); if (h !== null) el.setAttribute(a, h); } });
    if (el.tagName === 'INPUT' && /^(submit|button)$/i.test(el.type)) { var h2 = tr(el.value); if (h2 !== null) el.value = h2; }
  }
  function walk(root) {
    if (root.nodeType === 3) { text(root); return; }
    if (root.nodeType !== 1 || skip(root)) return;
    attrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) text(n); else attrs(n); }
  }
  function title() { var h = tr(document.title); if (h !== null) document.title = h; }
  function run(root) { busy = true; try { walk(root); } catch (e) { } busy = false; }
  function start() {
    run(document.body); title();
    new MutationObserver(function (list) {
      if (busy) return; busy = true;
      try { list.forEach(function (m) { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') attrs(m.target); }); } catch (e) { }
      busy = false;
    }).observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATTRS.concat(['value']) });
    var t = document.querySelector('title'); if (t) new MutationObserver(title).observe(t, { childList: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
