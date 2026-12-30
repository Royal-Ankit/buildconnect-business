/* NIRMAZA vendor panel: "My Building Materials Catalog". Needs nz-materials.js first.
   Saves to the database (table material_items). If that table is not set up yet, it keeps
   everything on this device (localStorage) so nothing is lost. */
(function () {
  'use strict';
  var D = window.NZMD = {}, M = window.NZM, esc = M.esc;
  var X, items = [], mode = 'db', fcat = '', sel = {}, host, q = '', curId = null, cur = null, pend = { blob: null, data: null, reset: false }, isNew = false;
  function $(id) { return host.querySelector('#' + id); }
  function lsKey() { return 'nz_mat_' + X.biz.id; }
  function lsRead() { try { var a = JSON.parse(localStorage.getItem(lsKey()) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function lsWrite() { try { localStorage.setItem(lsKey(), JSON.stringify(items)); return true; } catch (e) { X.toast('This device is full. Remove a custom photo and try again.'); return false; } }
  function missingTable(err) { return /relation|schema cache|does not exist|PGRST20[0-9]|404/i.test(String(err && (err.message || err.code || err))); }
  function sb() { return X.getClient(); }
  function css() {
    if (document.getElementById('nzmdCss')) return; var s = document.createElement('style'); s.id = 'nzmdCss';
    s.textContent = '.mdsplit{display:grid;grid-template-columns:55fr 45fr;gap:16px;align-items:start;margin-top:10px}.mdL,.mdR{min-width:0}.mdR{position:sticky;top:12px;background:#fff;border:1px solid #e3e9f0;border-radius:16px;padding:16px;box-shadow:0 6px 20px rgba(11,42,91,.06)}' +
      '.mdbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}.mdbar .btn,.mdR .btn{min-height:44px}.mdsrch{flex:1 1 180px;min-height:44px;border:1px solid #cdd7e3;border-radius:12px;padding:0 12px;font:inherit;box-sizing:border-box}' +
      '.mdchips{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.mdchips button{border:1px solid #cdd7e3;background:#fff;color:#0b2a5b;border-radius:999px;padding:7px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;min-height:38px}.mdchips button.on{background:#0b2a5b;color:#fff;border-color:#0b2a5b}' +
      '.mdlist{max-height:68vh;overflow:auto;padding-right:2px}.mdrow{display:grid;grid-template-columns:auto 52px 1fr auto;gap:10px;align-items:center;padding:8px 10px;border:1px solid #e3e9f0;border-radius:12px;margin:6px 0;background:#fff;cursor:pointer}.mdrow:hover{background:#f7fafd}.mdrow.sel{border:2px solid #12a58e;background:#f0faf8;padding:7px 9px}.mdrow.noprice{border-color:#f0b445;background:#fffaf0}.mdrow.sel.noprice{border-color:#12a58e}.mdrow.off .th{opacity:.5}' +
      '.mdrow .th{width:52px;height:40px;object-fit:cover;border-radius:8px;display:block}.mdrow h4{margin:0;font-size:14.5px;color:#0b2a5b;line-height:1.25}.mdrow .mm{font-size:12px;color:#5b6b7e;margin-top:2px}.gr{display:inline-block;background:#e4f6f2;color:#0b6b5b;border-radius:999px;padding:1px 8px;font-size:11.5px;font-weight:700;margin-right:4px}' +
      '.mdrow .rt{text-align:right;font-size:13px}.mdrow .rt b{display:block;color:#0b2a5b;font-size:14.5px}.bd{display:inline-block;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:700;margin-top:3px}.bd.in{background:#e4f6f2;color:#0b6b5b}.bd.out{background:#fdecea;color:#b3261e}.bd.np{background:#fff4dc;color:#8a5a00}' +
      '.mdR h3{margin:0 0 8px;color:#0b2a5b;font-size:18px}.mdR label.l{display:block;font-weight:600;font-size:13.5px;margin:10px 0 4px;color:#243b5a}.mdR input[type=text],.mdR input[type=number],.mdR select{width:100%;padding:10px;border:1px solid #cdd7e3;border-radius:10px;font:inherit;min-height:44px;box-sizing:border-box;background:#fff}.mdR .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
      '.mdpr{display:flex;align-items:center;gap:8px;margin-top:2px}.mdpr .rs{font-size:20px;font-weight:700;color:#0b2a5b}.mdpr input{flex:0 1 150px;font-size:18px!important;font-weight:700}.mdpr .per{font-weight:700;color:#0b6b5b;font-size:14.5px}.mdR .ph{display:flex;gap:12px;align-items:center}.mdR .ph img{width:112px;height:84px;object-fit:cover;border-radius:10px;border:1px solid #e3e9f0}' +
      '.mdsw{display:flex;align-items:center;gap:10px;margin-top:12px;font-weight:600}.mdsw input{width:22px;height:22px}.mdacts{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}.mdacts .save{background:#12a58e;color:#fff;border:0;border-radius:12px;padding:0 22px;font-weight:800;min-height:46px;cursor:pointer;font-size:15px;flex:1 1 150px}.mdacts button.o{background:#fff;border:1px solid #cdd7e3;color:#0b2a5b;border-radius:12px;padding:0 16px;min-height:46px;font-weight:700;cursor:pointer}.mdacts button.dl{color:#b3261e;border-color:#f3c4bf}' +
      '.mdback{display:none;background:none;border:0;color:#0b2a5b;font-weight:700;font-size:15px;padding:8px 0;min-height:44px;cursor:pointer}.mdempty{text-align:center;color:#5b6b7e;padding:34px 10px}.mdnote{background:#fff4dc;border:1px solid #f3d9a0;border-radius:12px;padding:10px 12px;font-size:13.5px;color:#6b4a00;margin:8px 0}.mderr{color:#b3261e;font-size:13px;margin-top:8px;min-height:16px}' +
      '.mdbulk{background:#f4f8fd;border-radius:12px;padding:8px 10px;margin:8px 0}.mdbulk summary{font-weight:700;cursor:pointer;min-height:36px;display:flex;align-items:center;color:#0b2a5b}.mdbulk .mdbar{margin:6px 0 2px}' +
      '@media(max-width:800px){.mdsplit{grid-template-columns:1fr}.mdR{position:static;display:none}.mdsplit.edit .mdL{display:none}.mdsplit.edit .mdR{display:block}.mdback{display:block}.mdlist{max-height:none}.mdrow{grid-template-columns:auto 48px 1fr}.mdrow .rt{grid-column:2/-1;text-align:left;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.mdrow .rt b{display:inline}}';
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


  function unitsFor(cat) { return (M.cat(cat) || { units: ['Piece'] }).units; }
  function priceText(it) { return it.price == null ? 'No price' : M.inr(it.price) + ' / ' + it.unit; }
  function shown() {
    var t = q.trim().toLowerCase();
    return items.filter(function (it) { return (!fcat || it.category === fcat) && (!t || (it.name + ' ' + (it.brand || '') + ' ' + (it.grade || '')).toLowerCase().indexOf(t) !== -1); });
  }
  function render() {
    var n = items.length, nop = items.filter(function (i) { return i.price == null; }).length;
    $('mdnote').innerHTML = mode === 'local' ? '<div class="mdnote"><b>Saved on this phone/computer only.</b> Customers cannot see these products yet. Ask the NIRMAZA site owner to switch on the shared catalog (materials.sql). Nothing you add here is lost.</div>' : '';
    $('mdchips').innerHTML = '<button type="button" data-c="" class="' + (fcat ? '' : 'on') + '">All</button>' + M.CATS.map(function (c) { return '<button type="button" data-c="' + esc(c.k) + '" class="' + (fcat === c.k ? 'on' : '') + '">' + esc(c.k) + '</button>'; }).join('');
    var list = shown(), nsel = list.filter(function (i) { return sel[i.id]; }).length;
    $('mdsum').textContent = n ? n + ' product' + (n === 1 ? '' : 's') + (nop ? ' - ' + nop + ' need a price (customers see a product only after its price is set)' : ' - all priced and live') : '';
    $('mdbulkn').textContent = nsel + ' selected';
    $('mdlist').innerHTML = list.length ? list.map(function (it) {
      return '<div class="mdrow' + (it.id === curId ? ' sel' : '') + (it.price == null ? ' noprice' : '') + (it.in_stock ? '' : ' off') + '" data-id="' + esc(it.id) + '"><input type="checkbox" class="sl" aria-label="Select for bulk change"' + (sel[it.id] ? ' checked' : '') + '><img class="th" alt="" src="' + esc(M.photo(it, X.cfg.SUPABASE_URL)) + '">' +
        '<div><h4>' + esc(it.name) + '</h4><div class="mm">' + (it.grade ? '<span class="gr">' + esc(it.grade) + '</span>' : '') + (it.brand ? esc(it.brand) : esc(it.category)) + '</div></div>' +
        '<div class="rt">' + (it.price == null ? '<span class="bd np">Set price</span>' : '<b>' + esc(M.inr(it.price)) + '</b><span style="color:#5b6b7e">/ ' + esc(it.unit) + '</span>') + ' <span class="bd ' + (it.in_stock ? 'in' : 'out') + '">' + (it.in_stock ? 'In Stock' : 'Out of Stock') + '</span></div></div>';
    }).join('') : '<div class="mdnote">' + (n ? 'No products match.' : 'No products yet. Tap <b>Quick-add starter items</b> to begin with common products, then set their prices.') + '</div>';
  }
  function split() { return host.querySelector('.mdsplit'); }
  function openEditor(it) {
    isNew = !it || !it.id; curId = isNew ? 'new' : it.id;
    cur = Object.assign({ category: fcat || 'Cement', gst: 'included', in_stock: true }, it || {});
    if (!cur.unit) cur.unit = M.cat(cur.category).unit;
    pend = { blob: null, data: null, reset: false }; split().classList.add('edit'); drawEditor(); render();
    if (window.matchMedia && matchMedia('(max-width:800px)').matches) host.scrollIntoView({ block: 'start' });
  }
  function closeEditor() { curId = null; cur = null; split().classList.remove('edit'); drawEditor(); render(); }
  function drawEditor() {
    var R = $('mded');
    if (!cur) { R.innerHTML = '<div class="mdempty"><div style="font-size:34px">&#128203;</div><p>Select a product on the left to edit it,<br>or tap <b>+ Add Product</b>.</p></div>'; return; }
    var g = (M.cat(cur.category) || { grades: [] }).grades, customG = cur.grade && g.indexOf(cur.grade) === -1, us = unitsFor(cur.category), customU = cur.unit && us.indexOf(cur.unit) === -1;
    var prev = pend.data || (pend.reset ? M.defImg(cur.category, cur.grade) : M.photo(cur, X.cfg.SUPABASE_URL));
    var hasOwn = !!pend.data || (!pend.reset && (cur.photo_path || cur.photo_data));
    R.innerHTML = '<button type="button" class="mdback" id="mdbk">&larr; Back to list</button><h3>' + (isNew ? 'Add product' : 'Edit product') + '</h3>' +
      '<label class="l" for="mc">Category</label><select id="mc">' + M.CATS.map(function (c) { return '<option' + (c.k === cur.category ? ' selected' : '') + '>' + esc(c.k) + '</option>'; }).join('') + '</select>' +
      '<div class="two"><div><label class="l" for="mn">Product name</label><input type="text" id="mn" maxlength="80" value="' + esc(cur.name || '') + '" placeholder="e.g. UltraTech Cement"></div><div><label class="l" for="mb">Brand (optional)</label><input type="text" id="mb" maxlength="40" value="' + esc(cur.brand || '') + '" placeholder="e.g. UltraTech"></div></div>' +
      '<label class="l" for="mg">Quality / grade</label><select id="mg"><option value="">Not stated</option>' + g.map(function (x) { return '<option' + (x === cur.grade ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '<option value="__c"' + (customG ? ' selected' : '') + '>Other (type my own)</option></select><input type="text" id="mgi" maxlength="30" placeholder="Type the grade" style="margin-top:6px;' + (customG ? '' : 'display:none') + '" value="' + (customG ? esc(cur.grade) : '') + '">' +
      '<label class="l" for="mu">Unit</label><select id="mu">' + us.map(function (u) { return '<option' + (u === cur.unit ? ' selected' : '') + '>' + esc(u) + '</option>'; }).join('') + '<option value="__c"' + (customU ? ' selected' : '') + '>Custom unit</option></select><input type="text" id="mui" maxlength="30" placeholder="Type the unit, e.g. Bundle (6 pcs)" style="margin-top:6px;' + (customU ? '' : 'display:none') + '" value="' + (customU ? esc(cur.unit) : '') + '">' +
      '<label class="l" for="mp">Price</label><div class="mdpr"><span class="rs">&#8377;</span><input type="number" id="mp" min="0" step="any" inputmode="decimal" placeholder="0" value="' + (cur.price == null ? '' : esc(cur.price)) + '"><span class="per" id="mper">per ' + esc(cur.unit) + '</span></div>' +
      '<div class="two"><div><label class="l" for="mq">Min order qty (optional)</label><input type="number" id="mq" min="1" step="1" inputmode="numeric" value="' + (cur.min_qty || '') + '"></div><div><label class="l" for="mx">GST</label><select id="mx"><option value="included"' + (cur.gst !== 'extra' ? ' selected' : '') + '>GST included</option><option value="extra"' + (cur.gst === 'extra' ? ' selected' : '') + '>GST extra</option></select></div></div>' +
      '<label class="mdsw"><input type="checkbox" id="ms"' + (cur.in_stock ? ' checked' : '') + '><span id="mst">' + (cur.in_stock ? 'In Stock' : 'Out of Stock') + '</span></label>' +
      '<label class="l">Photo</label><div class="ph"><img id="mi" alt="" src="' + esc(prev) + '"><div><input type="file" id="mf" accept="image/*" style="max-width:190px"><br><button type="button" class="btn ghost" id="mrd" style="margin-top:6px;min-height:40px">Reset to default</button><div style="font-size:12px;color:#5b6b7e;margin-top:4px">' + (pend.data ? 'Your new photo (saved when you press Save)' : hasOwn ? 'Your own photo' : 'Default photo for this category and grade') + '</div></div></div>' +
      (isNew ? '' : '<div style="font-size:12.5px;color:#5b6b7e;margin-top:10px">Last updated ' + esc(M.ago(cur.updated_at)) + '</div>') +
      '<div class="mderr" id="me"></div><div class="mdacts"><button type="button" class="save" id="mok">' + (isNew ? 'Add Product' : 'Save Changes') + '</button>' + (isNew ? '' : '<button type="button" class="o" id="mdup">Duplicate</button><button type="button" class="o dl" id="mdel">Delete</button>') + '</div>';
    wireEditor();
  }
  function wireEditor() {
    var R = $('mded'), e = function (id) { return R.querySelector('#' + id); };
    function unitNow() { return e('mu').value === '__c' ? e('mui').value.trim() : e('mu').value; }
    function grab() { cur.name = e('mn').value; cur.brand = e('mb').value; cur.price = e('mp').value; cur.min_qty = e('mq').value; cur.gst = e('mx').value; cur.in_stock = e('ms').checked; cur.grade = e('mg').value === '__c' ? e('mgi').value.trim() : e('mg').value; cur.unit = unitNow() || cur.unit; }
    e('mdbk') ; var bk = e('mdbk'); if (bk) bk.onclick = closeEditor;
    e('mc').onchange = function () { grab(); cur.category = this.value; cur.unit = M.cat(cur.category).unit; if (M.cat(cur.category).grades.indexOf(cur.grade) === -1) cur.grade = ''; drawEditor(); };
    e('mg').onchange = function () { if (this.value === '__c') { e('mgi').style.display = ''; e('mgi').focus(); return; } e('mgi').style.display = 'none'; grab(); if (!pend.data) drawEditor(); };
    e('mu').onchange = function () { if (this.value === '__c') { e('mui').style.display = ''; e('mui').focus(); e('mper').textContent = 'per unit'; return; } e('mui').style.display = 'none'; e('mper').textContent = 'per ' + this.value; };
    e('mui').oninput = function () { e('mper').textContent = 'per ' + (this.value.trim() || 'unit'); };
    e('ms').onchange = function () { e('mst').textContent = this.checked ? 'In Stock' : 'Out of Stock'; };
    e('mf').onchange = async function () { var f = this.files[0]; if (!f) return; try { grab(); pend.blob = await X.compress(f, 640); pend.data = await blobToData(pend.blob); pend.reset = false; drawEditor(); } catch (er) { e('me').textContent = 'Could not read this photo. Try a different one.'; } };
    e('mrd').onclick = function () { grab(); pend.blob = null; pend.data = null; pend.reset = true; drawEditor(); };
    var dup = e('mdup'); if (dup) dup.onclick = function () { grab(); var c = Object.assign({}, cur); delete c.id; delete c.updated_at; delete c.created_at; delete c.photo_path; delete c.photo_data; c.is_custom_photo = false; openEditor(c); X.toast('Copy ready. Change the grade or size, then press Add Product.'); };
    var del = e('mdel'); if (del) del.onclick = async function () { if (!confirm('Delete "' + cur.name + '"? This cannot be undone.')) return; try { var id = cur.id; await removeItem(id); delete sel[id]; X.toast('Deleted'); closeEditor(); } catch (er) { fail(er); } };
    e('mok').onclick = async function () {
      grab(); var name = (cur.name || '').trim(), price = cur.price === '' || cur.price == null ? null : Number(cur.price), mq = cur.min_qty ? Math.floor(Number(cur.min_qty)) : null;
      if (!name) { e('me').textContent = 'Please type the product name.'; return; }
      if (!cur.unit) { e('me').textContent = 'Please choose or type the unit.'; return; }
      if (price != null && (!(price >= 0) || price > 1e8)) { e('me').textContent = 'Enter the price in rupees, for example 395.'; return; }
      if (mq != null && !(mq > 0)) { e('me').textContent = 'Minimum order must be 1 or more.'; return; }
      var rec = { category: cur.category, name: name.slice(0, 80), brand: (cur.brand || '').trim().slice(0, 40) || null, grade: cur.grade || null, unit: String(cur.unit).slice(0, 30), price: price, min_qty: mq, gst: cur.gst === 'extra' ? 'extra' : 'included', in_stock: !!cur.in_stock };
      this.disabled = true;
      try {
        var old = isNew ? null : cur.photo_path;
        if (pend.blob) {
          if (mode === 'db') { var pth = X.session.user.id + '/mat-' + Date.now() + '.jpg', up = await sb().storage.from('portfolio').upload(pth, pend.blob, { contentType: 'image/jpeg' }); if (up.error) throw up.error; rec.photo_path = pth; rec.photo_data = null; }
          else { rec.photo_data = pend.data; rec.photo_path = null; }
          rec.is_custom_photo = true;
        } else if (pend.reset) { rec.photo_path = null; rec.photo_data = null; rec.is_custom_photo = false; }
        if (isNew) { rec.is_custom_photo = rec.is_custom_photo || false; await addItems([rec]); curId = items[0].id; cur = Object.assign({}, items[0]); isNew = false; }
        else { await patch(cur.id, rec); cur = Object.assign({}, items.filter(function (x) { return x.id === cur.id; })[0]); if (mode === 'db' && old && (pend.blob || pend.reset) && old !== rec.photo_path) { try { await sb().storage.from('portfolio').remove([old]); } catch (er) { } } }
        pend = { blob: null, data: null, reset: false }; if (fcat && fcat !== rec.category) fcat = rec.category; q = ''; $('mdq').value = ''; X.toast('Saved'); drawEditor(); render();
      } catch (er) { this.disabled = false; e('me').textContent = 'Could not save: ' + ((er && er.message) || er); }
    };
  }
  function bind() {
    $('mdchips').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; fcat = b.getAttribute('data-c'); render(); };
    $('mdq').oninput = function () { q = this.value; render(); };
    $('mdadd').onclick = function () { openEditor(null); };
    $('mdstart').onclick = async function () {
      var c = $('mdsc').value, def = M.cat(c); if (!def) return; var have = {}; items.forEach(function (i) { if (i.category === c) have[i.name.toLowerCase()] = 1; });
      var add = def.starters.filter(function (s) { return !have[s[0].toLowerCase()]; }).map(function (s) { return { category: c, name: s[0], brand: null, grade: s[1], unit: s[2], price: null, min_qty: null, gst: 'included', in_stock: true, is_custom_photo: false }; });
      if (!add.length) { X.toast('Those starter items are already in your catalog.'); return; }
      this.disabled = true; try { await addItems(add); fcat = c; X.toast(add.length + ' items added. Open each one and set its price.'); render(); } catch (e) { fail(e); } this.disabled = false;
    };
    $('mdall').onchange = function () { var on = this.checked; shown().forEach(function (i) { sel[i.id] = on; }); render(); };
    $('mdapply').onclick = async function () {
      var ids = shown().filter(function (i) { return sel[i.id]; }), amt = Number($('mdamt').value), m = $('mdmode').value;
      if (!ids.length) { X.toast('Tick the products first.'); return; } if (!(amt > 0)) { X.toast('Type the amount to change by.'); return; }
      var priced = ids.filter(function (i) { return i.price != null; }); if (!priced.length) { X.toast('The ticked products have no price yet.'); return; }
      if (!confirm('Change the price of ' + priced.length + ' product' + (priced.length === 1 ? '' : 's') + ' by ' + (m.charAt(0) === 'p' ? '+' : '-') + (m.slice(1) === 'pct' ? amt + '%' : '\u20B9' + amt) + '?')) return;
      this.disabled = true;
      try { for (var i = 0; i < priced.length; i++) { var o = Number(priced[i].price), n = m.slice(1) === 'pct' ? o * (1 + (m.charAt(0) === 'p' ? 1 : -1) * amt / 100) : o + (m.charAt(0) === 'p' ? 1 : -1) * amt; await patch(priced[i].id, { price: Math.max(0, Math.round(n * 100) / 100) }); } X.toast('Prices updated'); sel = {}; $('mdall').checked = false; if (curId && curId !== 'new') { var f = items.filter(function (x) { return x.id === curId; })[0]; if (f) { cur = Object.assign({}, f); drawEditor(); } } render(); } catch (e) { fail(e); }
      this.disabled = false;
    };
    $('mdlist').addEventListener('click', function (e) {
      var row = e.target.closest('.mdrow'); if (!row) return;
      if (e.target.classList.contains('sl')) { sel[row.getAttribute('data-id')] = e.target.checked; $('mdbulkn').textContent = Object.keys(sel).filter(function (k) { return sel[k]; }).length + ' selected'; return; }
      var it = items.filter(function (x) { return x.id === row.getAttribute('data-id'); })[0]; if (it) openEditor(it);
    });
  }
  /* ctx: { host, biz, session, cfg, getClient, compress, toast } */
  D.init = async function (ctx) {
    X = ctx; host = ctx.host; css();
    host.innerHTML = '<div class="card"><h3 style="margin:0 0 4px">My Building Materials Catalog</h3><p class="sub" style="margin:0">Add your products, grades and prices. Change a price any time: customers searching in your district see the new price at once.</p><div id="mdnote"></div>' +
      '<div class="mdsplit"><div class="mdL"><div class="mdbar"><input type="search" class="mdsrch" id="mdq" placeholder="Search products, brands, grades" aria-label="Search products"><button type="button" class="btn" id="mdadd">+ Add Product</button></div>' +
      '<div class="mdchips" id="mdchips"></div>' +
      '<div class="mdbar"><select id="mdsc" aria-label="Starter category" style="min-height:44px;border-radius:10px;border:1px solid #cdd7e3;padding:0 8px">' + M.CATS.map(function (c) { return '<option>' + esc(c.k) + '</option>'; }).join('') + '</select><button type="button" class="btn ghost" id="mdstart">Quick-add starter items</button></div>' +
      '<details class="mdbulk"><summary>Bulk rate adjust</summary><div class="mdbar"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="mdall"> Select all shown</label><span id="mdbulkn" style="color:#5b6b7e;font-size:13px">0 selected</span>' +
      '<select id="mdmode" aria-label="Change type" style="min-height:44px;border-radius:10px;border:1px solid #cdd7e3;padding:0 8px"><option value="pamt">+ &#8377;</option><option value="mamt">- &#8377;</option><option value="ppct">+ %</option><option value="mpct">- %</option></select><input type="number" id="mdamt" min="0" step="any" inputmode="decimal" placeholder="Amount" style="width:100px;min-height:44px;border-radius:10px;border:1px solid #cdd7e3;padding:0 8px"><button type="button" class="btn" id="mdapply">Apply</button></div></details>' +
      '<p class="sub" id="mdsum" style="margin:4px 0"></p><div class="mdlist" id="mdlist"><p class="sub">Loading...</p></div></div><div class="mdR" id="mded"></div></div></div>';
    try { await load(); } catch (e) { host.innerHTML += '<div class="mdnote">Could not load your catalog: ' + esc(e.message || e) + '</div>'; return; }
    bind(); drawEditor(); render();
  };
})();
