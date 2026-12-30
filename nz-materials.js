/* NIRMAZA building materials: shared data (10 categories, grades, units, starter items, default photos)
   and the customer storefront "Products and live prices". */
(function () {
  'use strict';
  var M = window.NZM = {};
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  M.esc = esc;
  var STD = ['Economy', 'Standard', 'Premium'];
  M.CATS = [
    { k: 'Cement', ic: '\uD83C\uDFED', c1: '#8d99a6', c2: '#5b6773', units: ['Bag (50 kg)', 'Bag (25 kg)', 'Kg', 'Ton'], grades: ['OPC 43', 'OPC 53', 'PPC', 'PSC'], starters: [['OPC 43 Cement', 'OPC 43', 'Bag (50 kg)'], ['OPC 53 Cement', 'OPC 53', 'Bag (50 kg)'], ['PPC Cement', 'PPC', 'Bag (50 kg)']] },
    { k: 'Steel / TMT', ic: '\u2699\uFE0F', c1: '#b0562f', c2: '#6e2f14', units: ['Kg', 'Quintal', 'Ton', 'Piece / Rod'], grades: ['Fe-415', 'Fe-500', 'Fe-500D', 'Fe-550', 'Fe-550D'], starters: [['TMT Bar 8 mm', 'Fe-500D', 'Kg'], ['TMT Bar 12 mm', 'Fe-500D', 'Kg'], ['TMT Bar 16 mm', 'Fe-500D', 'Kg'], ['Binding wire', 'Standard', 'Kg']] },
    { k: 'Bricks', ic: '\uD83E\uDDF1', c1: '#d2754a', c2: '#8d3f1d', units: ['Piece', '1000 Pieces', 'Trolley / Tractor'], grades: ['Class 1', 'Class 2', 'Fly ash', 'AAC block'], starters: [['Red clay brick', 'Class 1', 'Piece'], ['Fly ash brick', 'Fly ash', 'Piece'], ['AAC block', 'AAC block', 'Piece']] },
    { k: 'Sand', ic: '\uD83C\uDFD6\uFE0F', c1: '#e3c27a', c2: '#b0893b', units: ['Cubic ft (CFT)', 'Ton', 'Trolley', 'Bag'], grades: ['River Sand', 'M-Sand', 'Plaster Sand', 'Filling Sand'], starters: [['River sand', 'River Sand', 'Cubic ft (CFT)'], ['M-Sand', 'M-Sand', 'Cubic ft (CFT)'], ['Plaster sand', 'Plaster Sand', 'Cubic ft (CFT)']] },
    { k: 'Stone & aggregate', ic: '\u26F0\uFE0F', c1: '#8a8f98', c2: '#4f545c', units: ['Cubic ft (CFT)', 'Ton', 'Trolley', 'Bag'], grades: ['10 mm', '20 mm', '40 mm', 'GSB'], starters: [['Aggregate 20 mm', '20 mm', 'Cubic ft (CFT)'], ['Aggregate 10 mm', '10 mm', 'Cubic ft (CFT)'], ['Stone dust', 'Standard', 'Cubic ft (CFT)']] },
    { k: 'Tiles', ic: '\u25A6', c1: '#6fb7c9', c2: '#2b7a8f', units: ['Sq. ft.', 'Box', 'Piece'], grades: STD.concat(['Vitrified', 'Ceramic']), starters: [['Vitrified floor tile 2x2', 'Vitrified', 'Sq. ft.'], ['Ceramic wall tile', 'Ceramic', 'Sq. ft.'], ['Parking tile', 'Standard', 'Sq. ft.']] },
    { k: 'Paint', ic: '\uD83C\uDFA8', c1: '#e58aa6', c2: '#b04a6b', units: ['Litre (L)', 'Bucket (4 L)', 'Bucket (10 L)', 'Bucket (20 L)', 'Kg'], grades: ['Distemper', 'Emulsion', 'Premium Emulsion', 'Primer'], starters: [['Wall primer', 'Primer', 'Bucket (20 L)'], ['Interior emulsion', 'Emulsion', 'Bucket (20 L)'], ['Exterior emulsion', 'Premium Emulsion', 'Bucket (20 L)']] },
    { k: 'Electrical', ic: '\uD83D\uDCA1', c1: '#f2b84b', c2: '#c0831a', units: ['Piece', 'Meter', 'Coil (90 m)', 'Box'], grades: STD, starters: [['Copper wire 1.5 sqmm', 'Standard', 'Coil (90 m)'], ['Modular switch', 'Standard', 'Piece'], ['MCB 32 A', 'Standard', 'Piece']] },
    { k: 'Plumbing', ic: '\uD83D\uDEB0', c1: '#4f9fd6', c2: '#1f5f94', units: ['Piece', 'Length / Pipe (10 ft)', 'Meter', 'Kg'], grades: STD.concat(['CPVC', 'UPVC', 'PPR']), starters: [['CPVC pipe 1 inch', 'CPVC', 'Length / Pipe (10 ft)'], ['UPVC pipe 4 inch', 'UPVC', 'Length / Pipe (10 ft)'], ['Water tank 1000 L', 'Standard', 'Piece']] },
    { k: 'Hardware', ic: '\uD83D\uDD29', c1: '#7d8793', c2: '#3f4852', units: ['Piece', 'Kg', 'Box', 'Set'], grades: STD, starters: [['Door hinge', 'Standard', 'Set'], ['Mortise lock', 'Standard', 'Piece'], ['Nails 2 inch', 'Economy', 'Kg']] }
  ];
  M.CATS.forEach(function (c) { c.unit = c.units[0]; });
  M.cat = function (k) { return M.CATS.filter(function (c) { return c.k === k; })[0] || null; };
  /* default photo: a drawn tile, in the category colour, with the grade written on it */
  M.defImg = function (cat, grade) {
    var c = M.cat(cat) || { ic: '\uD83D\uDCE6', c1: '#8d99a6', c2: '#5b6773', k: 'Material' };
    var g = String(grade || '').slice(0, 18).replace(/[<&>"]/g, '');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c.c1 + '"/><stop offset="1" stop-color="' + c.c2 + '"/></linearGradient></defs><rect width="240" height="180" fill="url(#g)"/><circle cx="120" cy="78" r="46" fill="#fff" fill-opacity=".18"/><text x="120" y="96" font-size="54" text-anchor="middle">' + c.ic + '</text>' +
      (g ? '<rect x="40" y="128" width="160" height="30" rx="15" fill="#fff" fill-opacity=".92"/><text x="120" y="149" font-size="15" font-weight="700" font-family="Arial,sans-serif" text-anchor="middle" fill="#0b2a5b">' + g + '</text>' : '') + '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };
  M.photo = function (it, base) {
    if (it.photo_data) return it.photo_data;
    if (it.photo_path && base) return String(base).replace(/\/$/, '') + '/storage/v1/object/public/portfolio/' + encodeURI(it.photo_path);
    return M.defImg(it.category, it.grade);
  };
  M.ago = function (d) {
    var t = new Date(d).getTime(); if (!t) return ''; var m = Math.round((Date.now() - t) / 60000);
    if (m < 2) return 'just now'; if (m < 60) return m + ' min ago'; var h = Math.round(m / 60); if (h < 24) return h + ' hour' + (h === 1 ? '' : 's') + ' ago';
    var dd = Math.round(h / 24); return dd < 31 ? dd + ' day' + (dd === 1 ? '' : 's') + ' ago' : new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };
  M.inr = function (n) { return '\u20B9' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 }); };

  /* ---------------- customer storefront ---------------- */
  function cfg() { var c = window.BUILDCONNECT_CONFIG || {}; return c.SUPABASE_URL && c.SUPABASE_ANON_KEY && String(c.SUPABASE_ANON_KEY).indexOf('PASTE') !== 0 ? c : null; }
  M.shop = function (host) {
    var c = cfg(); if (!host || !c || !window.supabase) return; var sb = window.supabase.createClient(c.SUPABASE_URL, c.SUPABASE_ANON_KEY);
    var items = null, districts = [], cat = (new URLSearchParams(location.search).get('item')) || '', grade = '', st = document.createElement('style');
    st.textContent = '#matShop{margin:0 0 22px}#matShop h2{margin:0 0 4px;color:#0b2a5b;font-size:22px}#matShop .sub{color:#4b5b73;margin:0 0 10px;font-size:14px}.mch{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}' +
      '.mch button{border:1px solid #cdd7e3;background:#fff;color:#0b2a5b;border-radius:999px;padding:9px 14px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;min-height:40px}.mch button.on{background:#0b2a5b;color:#fff;border-color:#0b2a5b}.mch.g button.on{background:#12a58e;border-color:#12a58e}' +
      '.mgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;margin-top:10px}.mcard{background:#fff;border:1px solid #e3e9f0;border-radius:16px;overflow:hidden;display:flex;flex-direction:column}.mcard img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:#eef3fa}' +
      '.mcard .b{padding:12px;display:flex;flex-direction:column;gap:4px;flex:1}.mcard h4{margin:0;font-size:16px;color:#0b2a5b}.mcard .gr{display:inline-block;background:#e4f6f2;color:#0b6b5b;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700;align-self:flex-start}' +
      '.mcard .pr{font-size:22px;font-weight:800;color:#0b2a5b}.mcard .pr small{font-size:13px;font-weight:600;color:#4b5b73}.mcard .mt{font-size:12.5px;color:#5b6b7e}.mcard a.go{margin-top:auto;display:block;text-align:center;background:linear-gradient(135deg,#ffb12a,#f59e0b);color:#2a1a00;font-weight:800;border-radius:12px;padding:11px;text-decoration:none;min-height:44px;box-sizing:border-box}';
    document.head.appendChild(st);
    host.innerHTML = '<h2>Building materials: products and live prices</h2><p class="sub" id="mwhere"></p><div class="mch" id="mcats"></div><div class="mch g" id="mgr"></div><div class="mgrid" id="mgrid"><p class="sub">Loading prices...</p></div>';
    function $(id) { return host.querySelector('#' + id); }
    function distId() {
      var sel = document.getElementById('fd'), v = sel && Number(sel.value);
      if (v) return v;
      try { if (window.NZL && NZL.get()) { var m = NZL.matchDistrict(districts, NZL.get()); if (m) return m.id; } } catch (e) { }
      return 0;
    }
    function dName(id) { var d = districts.filter(function (x) { return x.id === id; })[0]; return d ? d.name : ''; }
    function draw() {
      var d = distId(); $('mwhere').textContent = d ? 'Showing suppliers that serve ' + dName(d) + '. Prices are set by each supplier and can change.' : 'Showing all suppliers. Choose your district above to see only the ones that deliver to you.';
      $('mcats').innerHTML = M.CATS.map(function (x) { return '<button type="button" data-c="' + esc(x.k) + '" class="' + (x.k === cat ? 'on' : '') + '">' + x.ic + ' ' + esc(x.k) + '</button>'; }).join('');
      var rows = (items || []).filter(function (it) {
        var p = it.provider_profiles || {}; if (cat && it.category !== cat) return false;
        if (d && !(p.district_id === d || (p.service_district_ids || []).indexOf(d) !== -1)) return false; return true;
      });
      var gs = {}; rows.forEach(function (it) { if (it.grade) gs[it.grade] = 1; });
      $('mgr').innerHTML = cat && Object.keys(gs).length > 1 ? ['All grades'].concat(Object.keys(gs)).map(function (g) { return '<button type="button" data-g="' + esc(g === 'All grades' ? '' : g) + '" class="' + ((g === 'All grades' ? '' : g) === grade ? 'on' : '') + '">' + esc(g) + '</button>'; }).join('') : '';
      if (grade) rows = rows.filter(function (it) { return it.grade === grade; });
      rows.sort(function (a, b) { return Number(a.price) - Number(b.price); });
      $('mgrid').innerHTML = rows.length ? rows.map(function (it) {
        var p = it.provider_profiles || {};
        return '<div class="mcard"><img loading="lazy" alt="' + esc(it.name) + '" src="' + esc(M.photo(it, c.SUPABASE_URL)) + '"><div class="b"><h4>' + esc(it.name) + (it.brand ? ' <small style="color:#5b6b7e;font-weight:500">' + esc(it.brand) + '</small>' : '') + '</h4>' + (it.grade ? '<span class="gr">' + esc(it.grade) + '</span>' : '') +
          '<div class="pr">' + M.inr(it.price) + ' <small>per ' + esc(it.unit) + ' &middot; GST ' + (it.gst === 'extra' ? 'extra' : 'included') + '</small></div>' +
          '<div class="mt">' + esc(p.business_name || 'Supplier') + (it.min_qty ? ' &middot; Min order ' + it.min_qty + ' ' + esc(it.unit) : '') + '<br>Price updated ' + esc(M.ago(it.updated_at)) + '</div>' +
          '<a class="go" href="requirement.html?vendor=' + encodeURIComponent(it.provider_id) + '">Ask this supplier</a></div></div>';
      }).join('') : '<p class="sub" style="grid-column:1/-1">' + (items && items.length ? 'No products with prices for this choice yet. Try another category or district.' : 'Suppliers are adding their products and prices. Meanwhile you can send a requirement to any supplier below.') + '</p>';
    }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-c')) { cat = cat === b.getAttribute('data-c') ? '' : b.getAttribute('data-c'); grade = ''; draw(); }
      else if (b.hasAttribute('data-g')) { grade = b.getAttribute('data-g'); draw(); }
    });
    var fd = document.getElementById('fd'); if (fd) fd.addEventListener('change', draw);
    document.addEventListener('nzl:change', draw);
    Promise.all([
      Promise.resolve(sb.from('material_items').select('id,provider_id,category,name,brand,grade,unit,price,min_qty,gst,photo_path,in_stock,updated_at,provider_profiles(id,business_name,district_id,service_district_ids)').eq('in_stock', true).not('price', 'is', null).limit(500)),
      Promise.resolve(sb.from('districts').select('id,name'))
    ]).then(function (r) { items = (r[0] && !r[0].error && r[0].data) || []; districts = (r[1] && r[1].data) || []; if (r[0] && r[0].error) { host.style.display = 'none'; return; } draw(); }).catch(function () { host.style.display = 'none'; });
    draw();
  };
})();
