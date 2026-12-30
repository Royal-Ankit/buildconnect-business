/* NIRMAZA vendor panel: "My Building Materials Catalog". Needs nz-materials.js first.
   Saves to the database (table material_items). If that table is not set up yet, it keeps
   everything on this device (localStorage) so nothing is lost. */
(function () {
  'use strict';
  var D = window.NZMD = {}, M = window.NZM, esc = M.esc;
  var X, items = [], mode = 'db', fcat = '', sel = {}, host;
  function $(id) { return host.querySelector('#' + id); }
  function lsKey() { return 'nz_mat_' + X.biz.id; }
  function lsRead() { try { var a = JSON.parse(localStorage.getItem(lsKey()) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function lsWrite() { try { localStorage.setItem(lsKey(), JSON.stringify(items)); return true; } catch (e) { X.toast('This device is full. Remove a custom photo and try again.'); return false; } }
  function missingTable(err) { return /relation|schema cache|does not exist|PGRST20[0-9]|404/i.test(String(err && (err.message || err.code || err))); }
  function sb() { return X.getClient(); }
  function css() {
    if (document.getElementById('nzmdCss')) return; var s = document.createElement('style'); s.id = 'nzmdCss';
    s.textContent = '.mdbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}.mdbar .btn{min-height:44px}.mdchips{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.mdchips button{border:1px solid #cdd7e3;background:#fff;color:#0b2a5b;border-radius:999px;padding:8px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;min-height:40px}.mdchips button.on{background:#0b2a5b;color:#fff;border-color:#0b2a5b}' +
      '.mdrow{display:grid;grid-template-columns:auto 64px 1fr auto;gap:10px;align-items:center;padding:10px;border:1px solid #e3e9f0;border-radius:14px;margin:8px 0;background:#fff}.mdrow.noprice{border-color:#f0b445;background:#fffaf0}.mdrow.off{opacity:.65}.mdrow img{width:64px;height:48px;object-fit:cover;border-radius:8px;display:block}' +
      '.mdrow h4{margin:0;font-size:15px;color:#0b2a5b}.mdrow .mm{font-size:12.5px;color:#5b6b7e}.mdrow .gr{display:inline-block;background:#e4f6f2;color:#0b6b5b;border-radius:999px;padding:1px 8px;font-size:12px;font-weight:700;margin-right:4px}.mdrow .pc{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end}' +
      '.mdrow .pc input[type=number]{width:104px;padding:9px;border:1px solid #cdd7e3;border-radius:10px;font:inherit;min-height:44px;box-sizing:border-box}.mdrow .pc button{min-height:44px;padding:0 12px;border-radius:10px;border:1px solid #cdd7e3;background:#fff;color:#0b2a5b;font:inherit;font-weight:600;cursor:pointer}.mdrow .pc button.dl{color:#b3261e}.mdrow .pc button.st{background:#e4f6f2;color:#0b6b5b;border-color:#bfe6de}.mdrow .pc button.st.out{background:#fdecea;color:#b3261e;border-color:#f3c4bf}' +
      '@media(max-width:640px){.mdrow{grid-template-columns:auto 56px 1fr}.mdrow .pc{grid-column:1/-1;justify-content:flex-start}.mdrow img{width:56px;height:42px}}' +
      '.mdov{position:fixed;inset:0;background:rgba(11,42,91,.55);z-index:9999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:16px}.mdmo{background:#fff;border-radius:18px;max-width:560px;width:100%;padding:18px;margin:auto}.mdmo h3{margin:0 0 10px;color:#0b2a5b}.mdmo label{display:block;font-weight:600;font-size:13.5px;margin:10px 0 4px;color:#243b5a}' +
      '.mdmo input,.mdmo select{width:100%;padding:11px;border:1px solid #cdd7e3;border-radius:10px;font:inherit;min-height:44px;box-sizing:border-box}.mdmo .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mdmo .ph{display:flex;gap:12px;align-items:center;margin-top:6px}.mdmo .ph img{width:96px;height:72px;object-fit:cover;border-radius:10px}.mdmo .acts{display:flex;gap:8px;margin-top:16px;flex-wrap:wrap}' +
      '.mdnote{background:#fff4dc;border:1px solid #f3d9a0;border-radius:12px;padding:10px 12px;font-size:13.5px;color:#6b4a00;margin:8px 0}';
    document.head.appendChild(s);
  }
  async function load() {
    var r = await sb().from('material_items').select('*').eq('provider_id', X.biz.id).order('created_at', { ascending: false });
    if (r.error) { if (missingTable(r.error)) { mode = 'local'; items = lsRead(); return; } throw r.error; }
    mode = 'db'; items = r.data || [];
  }
  function clean(it) { var o = {}; ['category', 'name', 'brand', 'grade', 'unit', 'price', 'min_qty', 'gst', 'in_stock', 'photo_path', 'is_custom_photo', 'photo_data'].forEach(function (k) { if (it[k] !== undefined) o[k] = it[k]; }); return o; }
  async function addItems(list) {
    var now = new Date().toISOString();
    if (mode === 'local') { list.slice().reverse().forEach(function (it, i) { it.id = 'l' + Date.now().toString(36) + i; it.provider_id = X.biz.id; it.created_at = now; it.updated_at = now; items.unshift(it); }); lsWrite(); return; }
    var r = await sb().from('material_items').insert(list.map(function (it) { var o = clean(it); delete o.photo_data; o.provider_id = X.biz.id; return o; })).select('*');
    if (r.error) throw r.error; items = (r.data || []).concat(items);
  }
  async function patch(id, p) {
    var it = items.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    p.updated_at = new Date().toISOString();
    if (mode === 'local') { Object.assign(it, p); lsWrite(); return; }
    var q = Object.assign({}, p); delete q.photo_data;
    var r = await sb().from('material_items').update(q).eq('id', id).select('*').single(); if (r.error) throw r.error; Object.assign(it, r.data);
  }
  async function removeItem(id) {
    var it = items.filter(function (x) { return x.id === id; })[0];
    if (mode === 'db') { var r = await sb().from('material_items').delete().eq('id', id); if (r.error) throw r.error; if (it && it.photo_path) { try { await sb().storage.from('portfolio').remove([it.photo_path]); } catch (e) { } } }
    items = items.filter(function (x) { return x.id !== id; }); if (mode === 'local') lsWrite();
  }
  function blobToData(b) { return new Promise(function (res, rej) { var f = new FileReader(); f.onload = function () { res(f.result); }; f.onerror = rej; f.readAsDataURL(b); }); }
  function fail(e) { X.toast('Could not save: ' + ((e && e.message) || e)); }

  function shown() { return items.filter(function (it) { return !fcat || it.category === fcat; }); }
  function render() {
    var n = items.length, nop = items.filter(function (i) { return i.price == null; }).length;
    $('mdnote').innerHTML = mode === 'local' ? '<div class="mdnote"><b>Saved on this phone/computer only.</b> Customers cannot see these products yet. Ask the NIRMAZA site owner to switch on the shared catalog (materials.sql). Nothing you add here is lost.</div>' : '';
    $('mdchips').innerHTML = '<button type="button" data-c="" class="' + (fcat ? '' : 'on') + '">All (' + n + ')</button>' + M.CATS.map(function (c) { var k = items.filter(function (i) { return i.category === c.k; }).length; return '<button type="button" data-c="' + esc(c.k) + '" class="' + (fcat === c.k ? 'on' : '') + '">' + c.ic + ' ' + esc(c.k) + (k ? ' (' + k + ')' : '') + '</button>'; }).join('');
    var list = shown(), ids = list.map(function (i) { return i.id; }), nsel = ids.filter(function (i) { return sel[i]; }).length;
    $('mdsum').textContent = n ? n + ' product' + (n === 1 ? '' : 's') + (nop ? ' - ' + nop + ' still need a price (customers see a product only after you set its price)' : ' - all priced and live for customers') : '';
    $('mdbulkn').textContent = nsel + ' selected';
    $('mdlist').innerHTML = list.length ? list.map(function (it) {
      return '<div class="mdrow' + (it.price == null ? ' noprice' : '') + (it.in_stock ? '' : ' off') + '" data-id="' + esc(it.id) + '"><input type="checkbox" class="sl" aria-label="Select ' + esc(it.name) + '"' + (sel[it.id] ? ' checked' : '') + '><img alt="" src="' + esc(M.photo(it, X.cfg.SUPABASE_URL)) + '">' +
        '<div><h4>' + esc(it.name) + (it.brand ? ' <small style="font-weight:500;color:#5b6b7e">' + esc(it.brand) + '</small>' : '') + '</h4><div class="mm">' + (it.grade ? '<span class="gr">' + esc(it.grade) + '</span>' : '') + esc(it.category) + ' &middot; per ' + esc(it.unit) + ' &middot; GST ' + (it.gst === 'extra' ? 'extra' : 'included') + (it.min_qty ? ' &middot; min ' + it.min_qty : '') + '<br>' + (it.price == null ? '<b style="color:#b07400">Set your price</b>' : 'Last updated ' + esc(M.ago(it.updated_at))) + '</div></div>' +
        '<div class="pc"><span>&#8377;</span><input type="number" min="0" step="any" inputmode="decimal" class="pp" aria-label="Price of ' + esc(it.name) + '" placeholder="Price" value="' + (it.price == null ? '' : esc(it.price)) + '"><button type="button" class="st' + (it.in_stock ? '' : ' out') + '">' + (it.in_stock ? 'In stock' : 'Out of stock') + '</button><button type="button" class="ed">Edit</button><button type="button" class="dl">Delete</button></div></div>';
    }).join('') : '<div class="mdnote">' + (n ? 'No products in this category yet.' : 'No products yet. Tap <b>Quick-add starter items</b> to begin with common products, then just type your prices.') + '</div>';
  }
  function modal(it) {
    var edit = !!it, cur = edit ? Object.assign({}, it) : { category: fcat || 'Cement', unit: '', gst: 'included', in_stock: true }, pendBlob = null, pendData = null, resetP = false;
    var ov = document.createElement('div'); ov.className = 'mdov';
    function gradesFor(c) { var g = (M.cat(c) || { grades: [] }).grades; return g; }
    function draw() {
      var g = gradesFor(cur.category), customG = cur.grade && g.indexOf(cur.grade) === -1;
      var prev = pendData || (resetP ? M.defImg(cur.category, cur.grade) : M.photo(Object.assign({}, cur, { category: cur.category, grade: cur.grade }), X.cfg.SUPABASE_URL));
      ov.innerHTML = '<div class="mdmo" role="dialog" aria-modal="true"><h3>' + (edit ? 'Edit product' : 'Add product') + '</h3>' +
        '<label>Category</label><select id="mc">' + M.CATS.map(function (c) { return '<option' + (c.k === cur.category ? ' selected' : '') + '>' + esc(c.k) + '</option>'; }).join('') + '</select>' +
        '<div class="two"><div><label>Product name</label><input id="mn" maxlength="80" value="' + esc(cur.name || '') + '" placeholder="e.g. OPC 53 Cement"></div><div><label>Brand (optional)</label><input id="mb" maxlength="40" value="' + esc(cur.brand || '') + '"></div></div>' +
        '<div class="two"><div><label>Quality / grade</label><select id="mg"><option value="">Not stated</option>' + g.map(function (x) { return '<option' + (x === cur.grade ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '<option value="__c"' + (customG ? ' selected' : '') + '>Other (type my own)</option></select></div><div id="mgc" style="' + (customG ? '' : 'display:none') + '"><label>Your grade</label><input id="mgi" maxlength="30" value="' + (customG ? esc(cur.grade) : '') + '"></div></div>' +
        '<div class="two"><div><label>Unit</label><select id="mu">' + M.UNITS.map(function (u) { return '<option' + (u === (cur.unit || (M.cat(cur.category) || {}).unit) ? ' selected' : '') + '>' + u + '</option>'; }).join('') + '</select></div><div><label>Price (&#8377; per unit)</label><input id="mp" type="number" min="0" step="any" inputmode="decimal" value="' + (cur.price == null ? '' : esc(cur.price)) + '"></div></div>' +
        '<div class="two"><div><label>Minimum order quantity (optional)</label><input id="mq" type="number" min="1" step="1" inputmode="numeric" value="' + (cur.min_qty || '') + '"></div><div><label>GST</label><select id="mx"><option value="included"' + (cur.gst !== 'extra' ? ' selected' : '') + '>GST included</option><option value="extra"' + (cur.gst === 'extra' ? ' selected' : '') + '>GST extra</option></select></div></div>' +
        '<label style="display:flex;gap:8px;align-items:center"><input id="ms" type="checkbox" style="width:auto;min-height:0"' + (cur.in_stock ? ' checked' : '') + '> In stock</label>' +
        '<label>Photo</label><div class="ph"><img id="mi" alt="" src="' + esc(prev) + '"><div><input id="mf" type="file" accept="image/*" style="min-height:0;padding:6px"><button type="button" class="btn ghost" id="md" style="margin-top:6px">Use default photo</button><div class="mm" style="font-size:12px;color:#5b6b7e;margin-top:4px">' + (pendData ? 'Your photo (will be saved)' : (cur.photo_path || cur.photo_data) && !resetP ? 'Your own photo' : 'Default photo for this category and grade') + '</div></div></div>' +
        '<div class="err" id="me" style="color:#b3261e;font-size:13px;margin-top:8px"></div><div class="acts"><button type="button" class="btn" id="mok">' + (edit ? 'Save changes' : 'Add product') + '</button><button type="button" class="btn ghost" id="mno">Cancel</button></div></div>';
      var q = function (id) { return ov.querySelector('#' + id); };
      function grab() { cur.name = q('mn').value; cur.brand = q('mb').value; cur.unit = q('mu').value; cur.price = q('mp').value; cur.min_qty = q('mq').value; cur.gst = q('mx').value; cur.in_stock = q('ms').checked; var gv = q('mg').value; cur.grade = gv === '__c' ? q('mgi').value.trim() : gv; }
      q('mc').onchange = function () { grab(); cur.category = this.value; var u = (M.cat(cur.category) || {}).unit; if (u && !edit) cur.unit = u; if (gradesFor(cur.category).indexOf(cur.grade) === -1) cur.grade = ''; draw(); };
      q('mg').onchange = function () { if (this.value === '__c') { q('mgc').style.display = ''; q('mgi').focus(); return; } q('mgc').style.display = 'none'; grab(); if (!pendData) draw(); };
      q('mf').onchange = async function () { var f = this.files[0]; if (!f) return; try { grab(); pendBlob = await X.compress(f, 640); pendData = await blobToData(pendBlob); resetP = false; draw(); } catch (e) { q('me').textContent = 'Could not read this photo. Try a different one.'; } };
      q('md').onclick = function () { grab(); pendBlob = null; pendData = null; resetP = true; draw(); };
      q('mno').onclick = function () { ov.remove(); };
      q('mok').onclick = async function () {
        grab(); var name = (cur.name || '').trim(), price = cur.price === '' || cur.price == null ? null : Number(cur.price), mq = cur.min_qty ? Math.floor(Number(cur.min_qty)) : null;
        if (!name) { q('me').textContent = 'Please type the product name.'; return; }
        if (price != null && (!(price >= 0) || price > 1e8)) { q('me').textContent = 'Enter the price in rupees, for example 395.'; return; }
        if (mq != null && !(mq > 0)) { q('me').textContent = 'Minimum order must be 1 or more.'; return; }
        var rec = { category: cur.category, name: name.slice(0, 80), brand: (cur.brand || '').trim().slice(0, 40) || null, grade: cur.grade || null, unit: cur.unit || (M.cat(cur.category) || {}).unit || 'piece', price: price, min_qty: mq, gst: cur.gst === 'extra' ? 'extra' : 'included', in_stock: !!cur.in_stock };
        this.disabled = true;
        try {
          var oldPath = edit ? it.photo_path : null;
          if (pendBlob) {
            if (mode === 'db') { var pth = X.session.user.id + '/mat-' + Date.now() + '.jpg', up = await sb().storage.from('portfolio').upload(pth, pendBlob, { contentType: 'image/jpeg' }); if (up.error) throw up.error; rec.photo_path = pth; rec.photo_data = null; }
            else { rec.photo_data = pendData; rec.photo_path = null; }
            rec.is_custom_photo = true;
          } else if (resetP) { rec.photo_path = null; rec.photo_data = null; rec.is_custom_photo = false; }
          if (edit) { await patch(it.id, rec); if (mode === 'db' && oldPath && (pendBlob || resetP) && oldPath !== rec.photo_path) { try { await sb().storage.from('portfolio').remove([oldPath]); } catch (e) { } } }
          else await addItems([rec]);
          ov.remove(); X.toast(edit ? 'Saved' : 'Product added'); render();
        } catch (e) { this.disabled = false; q('me').textContent = 'Could not save: ' + ((e && e.message) || e); }
      };
    }
    draw(); document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
  }
  function bind() {
    $('mdchips').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; fcat = b.getAttribute('data-c'); render(); };
    $('mdadd').onclick = function () { modal(null); };
    $('mdstart').onclick = async function () {
      var c = $('mdsc').value, def = M.cat(c); if (!def) return; var have = {}; items.forEach(function (i) { if (i.category === c) have[i.name.toLowerCase()] = 1; });
      var add = def.starters.filter(function (s) { return !have[s[0].toLowerCase()]; }).map(function (s) { return { category: c, name: s[0], brand: null, grade: s[1], unit: s[2], price: null, min_qty: null, gst: 'included', in_stock: true, is_custom_photo: false }; });
      if (!add.length) { X.toast('Those starter items are already in your catalog.'); return; }
      this.disabled = true; try { await addItems(add); fcat = c; X.toast(add.length + ' items added. Now type your prices.'); render(); } catch (e) { fail(e); } this.disabled = false;
    };
    $('mdall').onchange = function () { var on = this.checked; shown().forEach(function (i) { sel[i.id] = on; }); render(); };
    $('mdapply').onclick = async function () {
      var ids = shown().filter(function (i) { return sel[i.id]; }), amt = Number($('mdamt').value), m = $('mdmode').value;
      if (!ids.length) { X.toast('Tick the products first.'); return; } if (!(amt > 0)) { X.toast('Type the amount to change by.'); return; }
      var priced = ids.filter(function (i) { return i.price != null; }); if (!priced.length) { X.toast('The ticked products have no price yet.'); return; }
      if (!confirm('Change the price of ' + priced.length + ' product' + (priced.length === 1 ? '' : 's') + ' by ' + (m.charAt(0) === 'p' ? '+' : '-') + (m.slice(1) === 'pct' ? amt + '%' : '\u20B9' + amt) + '?')) return;
      this.disabled = true;
      try { for (var i = 0; i < priced.length; i++) { var o = Number(priced[i].price), n = m.slice(1) === 'pct' ? o * (1 + (m.charAt(0) === 'p' ? 1 : -1) * amt / 100) : o + (m.charAt(0) === 'p' ? 1 : -1) * amt; await patch(priced[i].id, { price: Math.max(0, Math.round(n * 100) / 100) }); } X.toast('Prices updated'); sel = {}; $('mdall').checked = false; render(); } catch (e) { fail(e); }
      this.disabled = false;
    };
    $('mdlist').addEventListener('change', async function (e) {
      var row = e.target.closest('.mdrow'); if (!row) return; var id = row.getAttribute('data-id');
      if (e.target.classList.contains('sl')) { sel[id] = e.target.checked; $('mdbulkn').textContent = Object.keys(sel).filter(function (k) { return sel[k]; }).length + ' selected'; return; }
      if (e.target.classList.contains('pp')) {
        var v = e.target.value.trim(), p = v === '' ? null : Number(v); if (p != null && !(p >= 0 && p <= 1e8)) { X.toast('Enter the price in rupees.'); return; }
        try { await patch(id, { price: p }); X.toast('Price saved'); render(); } catch (er) { fail(er); }
      }
    });
    $('mdlist').addEventListener('click', async function (e) {
      var row = e.target.closest('.mdrow'); if (!row) return; var id = row.getAttribute('data-id'), it = items.filter(function (x) { return x.id === id; })[0]; if (!it) return;
      if (e.target.classList.contains('ed')) modal(it);
      else if (e.target.classList.contains('st')) { try { await patch(id, { in_stock: !it.in_stock }); render(); } catch (er) { fail(er); } }
      else if (e.target.classList.contains('dl')) { if (!confirm('Delete "' + it.name + '"? This cannot be undone.')) return; try { await removeItem(id); delete sel[id]; X.toast('Deleted'); render(); } catch (er) { fail(er); } }
    });
  }
  /* ctx: { host, biz, session, cfg, getClient, compress, toast } */
  D.init = async function (ctx) {
    X = ctx; host = ctx.host; css();
    host.innerHTML = '<div class="card"><h3 style="margin:0 0 4px">My Building Materials Catalog</h3><p class="sub" style="margin:0">Add your products, grades and prices. Change a price any time: customers searching in your district see the new price at once.</p><div id="mdnote"></div>' +
      '<div class="mdbar"><button type="button" class="btn" id="mdadd">+ Add product</button><select id="mdsc" aria-label="Starter category" style="min-height:44px;border-radius:10px;border:1px solid #cdd7e3;padding:0 8px">' + M.CATS.map(function (c) { return '<option>' + esc(c.k) + '</option>'; }).join('') + '</select><button type="button" class="btn ghost" id="mdstart">Quick-add starter items</button></div>' +
      '<div class="mdbar" style="background:#f4f8fd;border-radius:12px;padding:8px 10px"><b>Bulk rate adjust</b><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="mdall"> Select all shown</label><span id="mdbulkn" style="color:#5b6b7e;font-size:13px">0 selected</span>' +
      '<select id="mdmode" aria-label="Change type" style="min-height:44px;border-radius:10px;border:1px solid #cdd7e3;padding:0 8px"><option value="pamt">+ &#8377;</option><option value="mamt">- &#8377;</option><option value="ppct">+ %</option><option value="mpct">- %</option></select><input type="number" id="mdamt" min="0" step="any" inputmode="decimal" placeholder="Amount" style="width:100px;min-height:44px;border-radius:10px;border:1px solid #cdd7e3;padding:0 8px"><button type="button" class="btn" id="mdapply">Apply</button></div>' +
      '<div class="mdchips" id="mdchips"></div><p class="sub" id="mdsum" style="margin:4px 0"></p><div id="mdlist"><p class="sub">Loading...</p></div></div>';
    try { await load(); } catch (e) { host.innerHTML += '<div class="mdnote">Could not load your catalog: ' + esc(e.message || e) + '</div>'; return; }
    bind(); render();
  };
})();
