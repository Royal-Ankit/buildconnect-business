/* NIRMAZA location helper (customers and vendors).
   Tier 1: browser GPS (only when the person taps a button).  Tier 2: approximate city from IP address.
   Coordinates -> area / city / state / pincode with OpenStreetMap Nominatim (cached, 1 request a second).
   The customer's position stays in this browser. A vendor's position is saved rounded to 2 decimals (about 1 km),
   never the exact street point. */
(function () {
  var KEY = 'nz_loc_v1', RC = 'nz_loc_rev_v1', NEAR = 'nz_loc_near', SERVE = 'nz_loc_serve', NOBAN = 'nz_loc_noban';
  var N = window.NZL = {};
  var $ = function (id) { return document.getElementById(id); };
  var MSG = {
    denied: 'Location blocked. Please select your city or pincode manually.',
    unavailable: 'We could not find your location. Please select your city or pincode manually.',
    timeout: 'Location is taking too long. Please select your city or pincode manually.',
    unsupported: 'This browser cannot share its location. Please select your city or pincode manually.',
    failed: 'We could not detect your location. Please select your city or pincode manually.'
  };
  var CITIES = [
    ['Lucknow', 'Lucknow', 26.8467, 80.9462], ['Kanpur', 'Kanpur Nagar', 26.4499, 80.3319], ['Noida', 'Gautam Buddha Nagar', 28.5355, 77.3910],
    ['Ghaziabad', 'Ghaziabad', 28.6692, 77.4538], ['Varanasi', 'Varanasi', 25.3176, 82.9739], ['Prayagraj', 'Prayagraj', 25.4358, 81.8463],
    ['Agra', 'Agra', 27.1767, 78.0081], ['Ayodhya', 'Ayodhya', 26.7922, 82.1998], ['Sitapur', 'Sitapur', 27.5620, 80.6830],
    ['Gorakhpur', 'Gorakhpur', 26.7606, 83.3732], ['Meerut', 'Meerut', 28.9845, 77.7064], ['Bareilly', 'Bareilly', 28.3670, 79.4304],
    ['Aligarh', 'Aligarh', 27.8974, 78.0880], ['Moradabad', 'Moradabad', 28.8386, 78.7733], ['Jhansi', 'Jhansi', 25.4484, 78.5685],
    ['Mathura', 'Mathura', 27.4924, 77.6737]
  ].map(function (c) { return { city: c[0], district: c[1], lat: c[2], lng: c[3], state: 'Uttar Pradesh' }; });
  N.CITIES = CITIES;
  function rd(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function norm(s) { return String(s || '').toLowerCase().replace(/\b(nagar|dehat|district|city|division)\b/g, '').replace(/[^a-z0-9]/g, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fire() { try { document.dispatchEvent(new CustomEvent('nzl:change', { detail: N.get() })); } catch (e) { } }

  /* ---- stored location ---- */
  N.get = function () { return rd(KEY); };
  N.set = function (loc, source) {
    loc = loc || {}; var o = {
      lat: isFinite(loc.lat) && loc.lat !== null ? +loc.lat : null, lng: isFinite(loc.lng) && loc.lng !== null ? +loc.lng : null, accuracy: loc.accuracy || null,
      area: loc.area || '', city: loc.city || '', district: loc.district || '', state: loc.state || '', pincode: loc.pincode || '', source: source || loc.source || 'manual', t: Date.now()
    };
    wr(KEY, o); fire(); return o;
  };
  N.clear = function () { try { localStorage.removeItem(KEY); } catch (e) { } fire(); };
  N.label = function (l) { l = l || N.get(); if (!l) return ''; return [l.city || l.district, l.state].filter(Boolean).join(', '); };
  N.pub = function (n) { return Math.round(n * 100) / 100; };         /* about 1 km: the only precision ever stored for a vendor */
  N.km = function (a, b, c, d) {
    var R = 6371, r = Math.PI / 180, dl = (c - a) * r, dg = (d - b) * r;
    var x = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dg / 2) * Math.sin(dg / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(x)));
  };
  N.kmText = function (k) { return k < 1 ? 'Less than 1 km away' : (k < 10 ? (Math.round(k * 10) / 10) + ' km away' : Math.round(k) + ' km away'); };
  N.nearestCity = function (lat, lng) {
    var best = null, bd = 1e9; CITIES.forEach(function (c) { var d = N.km(lat, lng, c.lat, c.lng); if (d < bd) { bd = d; best = c; } }); return bd < 120 ? best : null;
  };
  N.matchDistrict = function (districts, loc) {
    loc = loc || N.get(); if (!loc || !districts) return null; var keys = [loc.district, loc.city].map(norm).filter(Boolean);
    for (var i = 0; i < keys.length; i++) { var m = districts.filter(function (d) { return norm(d.name) === keys[i]; })[0]; if (m) return m; }
    for (i = 0; i < keys.length; i++) { m = districts.filter(function (d) { var n = norm(d.name); return n && (n.indexOf(keys[i]) !== -1 || keys[i].indexOf(n) !== -1); })[0]; if (m) return m; }
    return null;
  };

  /* ---- network helpers ---- */
  function jget(url, ms) {
    var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, ms || 8000) : null;
    return fetch(url, { headers: { Accept: 'application/json' }, signal: ctl ? ctl.signal : undefined }).then(function (r) { if (t) clearTimeout(t); if (!r.ok) throw new Error('http ' + r.status); return r.json(); }, function (e) { if (t) clearTimeout(t); throw e; });
  }
  var lastNom = 0, chain = Promise.resolve();
  function nominatim(url) {            /* one request a second, as the service asks */
    var p = chain.then(function () { var wait = Math.max(0, lastNom + 1100 - Date.now()); return new Promise(function (r) { setTimeout(r, wait); }); }).then(function () { lastNom = Date.now(); return jget(url, 9000); });
    chain = p.catch(function () { }); return p;
  }
  function fromAddress(a, lat, lng) {
    a = a || {}; var state = a.state || '', city = a.city || a.town || a.municipality || a.village || a.county || a.state_district || '';
    return { lat: lat, lng: lng, area: a.suburb || a.neighbourhood || a.city_district || a.quarter || a.residential || a.hamlet || '', city: city, district: a.state_district || a.county || city, state: state, pincode: String(a.postcode || '').replace(/\s/g, '') };
  }
  N.reverse = function (lat, lng) {
    var key = lat.toFixed(3) + ',' + lng.toFixed(3), cache = rd(RC) || {};
    if (cache[key]) return Promise.resolve(cache[key]);
    return nominatim('https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&zoom=16&accept-language=en&lat=' + lat + '&lon=' + lng).then(function (j) {
      var o = fromAddress(j && j.address, lat, lng); var keys = Object.keys(cache); if (keys.length > 40) delete cache[keys[0]]; cache[key] = o; wr(RC, cache); return o;
    });
  };
  N.ip = function () {
    return jget('https://ipwho.is/', 6000).then(function (j) {
      if (!j || j.success === false || !j.city) throw new Error('ip1'); if (j.country_code && j.country_code !== 'IN') throw new Error('outside');
      return { lat: j.latitude, lng: j.longitude, city: j.city, district: j.city, state: j.region || '', pincode: j.postal || '', area: '' };
    }).catch(function (e) {
      if (e && e.message === 'outside') throw e;
      return jget('https://ipapi.co/json/', 6000).then(function (j) {
        if (!j || j.error || !j.city) throw new Error('ip2'); if (j.country_code && j.country_code !== 'IN') throw new Error('outside');
        return { lat: j.latitude, lng: j.longitude, city: j.city, district: j.city, state: j.region || '', pincode: j.postal || '', area: '' };
      });
    });
  };
  function gps() {
    return new Promise(function (res, rej) {
      if (!navigator.geolocation) return rej({ code: 'unsupported' });
      navigator.geolocation.getCurrentPosition(function (p) { res({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: Math.round(p.coords.accuracy || 0) }); },
        function (e) { rej({ code: e && e.code === 1 ? 'denied' : e && e.code === 3 ? 'timeout' : 'unavailable' }); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 300000 });
    });
  }
  /* Detect with GPS (needs a tap), fall back to IP. Never rejects. opts.save=false keeps the result out of storage. */
  N.detect = function (opts) {
    opts = opts || {}; var reason = null;
    return gps().then(function (g) {
      return N.reverse(g.lat, g.lng).catch(function () { var c = N.nearestCity(g.lat, g.lng); return { lat: g.lat, lng: g.lng, city: c ? c.city : '', district: c ? c.district : '', state: c ? c.state : '', area: '', pincode: '' }; })
        .then(function (a) { a.lat = g.lat; a.lng = g.lng; a.accuracy = g.accuracy; return { ok: true, source: 'gps', loc: a }; });
    }).catch(function (e) {
      reason = (e && e.code) || 'failed';
      if (opts.noIp) return { ok: false, reason: reason, message: MSG[reason] || MSG.failed };
      return N.ip().then(function (a) { return { ok: true, source: 'ip', loc: a, reason: reason }; }, function () { return { ok: false, reason: reason, message: MSG[reason] || MSG.failed }; });
    }).then(function (r) { if (r.ok && opts.save !== false) N.set(r.loc, r.source); return r; });
  };
  /* Type a city or a 6-digit pincode */
  N.search = function (text) {
    text = String(text || '').trim(); if (!text) return Promise.resolve({ ok: false, message: 'Type a city or a 6-digit pincode.' });
    if (/^[1-9]\d{5}$/.test(text)) {
      return jget('https://api.postalpincode.in/pincode/' + text, 8000).then(function (j) {
        var po = j && j[0] && j[0].PostOffice && j[0].PostOffice[0]; if (!po) throw new Error('nopin');
        var base = { pincode: text, area: po.Name || '', city: po.District || po.Block || '', district: po.District || '', state: po.State || '' };
        return nominatim('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&postalcode=' + text).then(function (r) { if (r && r[0]) { base.lat = +r[0].lat; base.lng = +r[0].lon; } return base; }, function () { return base; });
      }).then(function (b) {
        if (b.lat == null) { var c = CITIES.filter(function (x) { return norm(x.district) === norm(b.district) || norm(x.city) === norm(b.city); })[0]; if (c) { b.lat = c.lat; b.lng = c.lng; } }
        return { ok: true, loc: N.set(b, 'manual') };
      }).catch(function () { return { ok: false, message: 'We could not find that pincode. Please check it or type your city.' }; });
    }
    var q = norm(text), c = CITIES.filter(function (x) { return norm(x.city) === q || norm(x.district) === q; })[0] || CITIES.filter(function (x) { return norm(x.city).indexOf(q) === 0 && q.length > 2; })[0];
    if (c) return Promise.resolve({ ok: true, loc: N.set(c, 'manual') });
    return nominatim('https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&accept-language=en&countrycodes=in&q=' + encodeURIComponent(text + ', India')).then(function (r) {
      if (!r || !r[0]) throw new Error('none'); var o = fromAddress(r[0].address, +r[0].lat, +r[0].lon); if (!o.city) o.city = text; return { ok: true, loc: N.set(o, 'manual') };
    }).catch(function () { return { ok: false, message: 'We could not find that place. Try a nearby city or a pincode.' }; });
  };
  N.pick = function (c) { return N.set(c, 'manual'); };

  /* ---- small shared styles ---- */
  function css() {
    if ($('nzlCss')) return; var s = document.createElement('style'); s.id = 'nzlCss';
    s.textContent = '.nzl-wrap{position:relative}.nzl-pill{display:flex;align-items:center;gap:6px;font:inherit;font-weight:700;font-size:15px;color:#0b2a5b;background:none;border:0;padding:2px 0;cursor:pointer;max-width:230px;text-align:left}' +
      '.nzl-pill span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nzl-pill i{font-style:normal;font-size:11px;color:#667085;font-weight:600;white-space:nowrap}' +
      '.nzl-pop{position:absolute;z-index:60;top:calc(100% + 10px);left:0;width:min(340px,92vw);background:#fff;border:1px solid #dbe3ef;border-radius:16px;box-shadow:0 18px 40px rgba(11,42,91,.2);padding:14px}' +
      '.nzl-pop[hidden]{display:none}.nzl-use{width:100%;font:inherit;font-weight:700;background:#12a58e;color:#fff;border:0;border-radius:12px;padding:12px;cursor:pointer;min-height:44px}' +
      '.nzl-use[disabled]{opacity:.7;cursor:wait}.nzl-sp{display:inline-block;width:14px;height:14px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;vertical-align:-2px;margin-right:8px;animation:nzlr .8s linear infinite}@keyframes nzlr{to{transform:rotate(360deg)}}' +
      '.nzl-row{display:flex;gap:8px;margin-top:10px}.nzl-row input{flex:1;min-width:0;font:inherit;font-size:15px;padding:10px 12px;border:1px solid #dbe3ef;border-radius:10px}.nzl-row button{font:inherit;font-weight:700;background:#0d3b7d;color:#fff;border:0;border-radius:10px;padding:0 14px;cursor:pointer}' +
      '.nzl-ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.nzl-ch button{font:inherit;font-size:13px;padding:7px 11px;border-radius:999px;border:1px solid #dbe3ef;background:#f6f8fb;color:#0b2a5b;cursor:pointer;min-height:34px}' +
      '.nzl-st{margin:10px 2px 0;font-size:13px;color:#667085;min-height:18px}.nzl-st.err{color:#b42318}.nzl-st.ok{color:#0b7f6c}' +
      '.nzl-ban{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;background:#e9f6f3;color:#0b5d4f;font-size:14px;padding:8px 14px}.nzl-ban button{font:inherit;font-size:13px;font-weight:700;border-radius:999px;padding:6px 14px;border:1px solid #12a58e;background:#12a58e;color:#fff;cursor:pointer}.nzl-ban button.g{background:none;color:#0b5d4f}' +
      '.nzl-bar{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin:0 0 12px;padding:10px 14px;background:#fff;border:1px solid #dbe3ef;border-radius:12px;font-size:14px;color:#0b2a5b}.nzl-bar label{display:flex;gap:6px;align-items:center;cursor:pointer}.nzl-bar .lk{font:inherit;background:none;border:0;color:#1677d2;text-decoration:underline;cursor:pointer;padding:2px}' +
      '.nzl-dist{display:inline-block;font-size:12.5px;font-weight:700;color:#0b7f6c;background:#e4f6f2;border-radius:999px;padding:3px 10px;margin:0 8px 6px 0}' +
      '.nzl-vd{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:10px 0 4px}.nzl-vd .nzl-use{width:auto;padding:10px 16px}.nzl-vd .nzl-st{margin:0}';
    document.head.appendChild(s);
  }
  N.css = css;

  /* ---- customer header: replaces the old fixed district list ---- */
  N.mountHeader = function (sel) {
    if (!sel || sel.dataset.nzl) return; css(); sel.dataset.nzl = '1';
    var wrap = document.createElement('div'); wrap.className = 'nzl-wrap';
    wrap.innerHTML = '<button type="button" class="nzl-pill" id="nzlBtn" aria-haspopup="dialog" aria-expanded="false" aria-label="Choose your service location"><span id="nzlTxt"></span><i id="nzlTag"></i> <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0b2a5b" stroke-width="3" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button>' +
      '<div class="nzl-pop" id="nzlPop" role="dialog" aria-label="Service location" hidden>' +
      '<button type="button" class="nzl-use" id="nzlUse">📍 Use my current location</button>' +
      '<div class="nzl-row"><input id="nzlIn" type="text" inputmode="text" autocomplete="off" placeholder="Type a city or 6-digit pincode" aria-label="City or pincode"><button type="button" id="nzlGo">Go</button></div>' +
      '<div class="nzl-ch" id="nzlCh"></div><p class="nzl-st" id="nzlSt" role="status"></p></div>';
    sel.parentNode.replaceChild(wrap, sel);
    var btn = $('nzlBtn'), pop = $('nzlPop'), st = $('nzlSt');
    CITIES.slice(0, 9).forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.textContent = c.city; b.addEventListener('click', function () { N.pick(c); say('Showing ' + c.city + '.', 'ok'); close(); }); $('nzlCh').appendChild(b); });
    function say(t, k) { st.textContent = t || ''; st.className = 'nzl-st' + (k ? ' ' + k : ''); }
    function paint() {
      var l = N.get(); $('nzlTxt').textContent = l ? N.label(l) : 'Choose location';
      $('nzlTag').textContent = l && l.source === 'ip' ? '(approx.)' : '';
    }
    function open() { pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); }
    function close() { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); pop.hidden ? open() : close(); });
    document.addEventListener('click', function (e) { if (!pop.hidden && !wrap.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { close(); btn.focus(); } });
    $('nzlUse').addEventListener('click', function () {
      var b = $('nzlUse'); b.disabled = true; b.innerHTML = '<span class="nzl-sp"></span>Finding you...'; say('');
      N.detect().then(function (r) {
        b.disabled = false; b.textContent = '📍 Use my current location';
        if (!r.ok) return say(r.message, 'err');
        say(r.source === 'gps' ? 'Location found: ' + N.label(r.loc) : (MSG[r.reason] ? MSG[r.reason].replace('Please select', 'Showing an approximate place. You can select') : 'Showing an approximate place.') , r.source === 'gps' ? 'ok' : '');
        if (r.source === 'gps') setTimeout(close, 900);
      });
    });
    function go() { var v = $('nzlIn').value; say('Searching...'); N.search(v).then(function (r) { if (!r.ok) return say(r.message, 'err'); say('Showing ' + N.label(r.loc) + '.', 'ok'); $('nzlIn').value = ''; setTimeout(close, 700); }); }
    $('nzlGo').addEventListener('click', go); $('nzlIn').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    document.addEventListener('nzl:change', paint);
    var cur = N.get();
    if (!cur) {
      paint(); $('nzlTxt').textContent = 'Lucknow, Uttar Pradesh';
      N.ip().then(function (a) { if (!N.get()) N.set(a, 'ip'); }, function () { });   /* quiet, no permission popup */
    } else paint();
    /* a small, non-blocking offer, once */
    if ((!cur || cur.source === 'ip') && !rd(NOBAN) && navigator.geolocation && document.querySelector('header')) {
      var ban = document.createElement('div'); ban.className = 'nzl-ban'; ban.innerHTML = '<span>📍 Show businesses near you?</span><button type="button" id="nzlYes">Use my location</button><button type="button" class="g" id="nzlNo">Not now</button>';
      document.querySelector('header').insertAdjacentElement('afterend', ban);
      $('nzlNo').addEventListener('click', function () { wr(NOBAN, 1); ban.remove(); });
      $('nzlYes').addEventListener('click', function () { wr(NOBAN, 1); ban.remove(); open(); $('nzlUse').click(); });
    }
  };

  /* ---- vendor form helper: fills fields from a tap ---- */
  N.vendorButton = function (host, onFound) {
    css(); var d = document.createElement('div'); d.className = 'nzl-vd';
    d.innerHTML = '<button type="button" class="nzl-use" id="nzlVBtn">📍 Auto-detect my business location</button><span class="nzl-st" id="nzlVSt" role="status"></span>';
    host.insertBefore(d, host.firstChild); var b = d.querySelector('button'), st = d.querySelector('.nzl-st');
    b.addEventListener('click', function () {
      b.disabled = true; b.innerHTML = '<span class="nzl-sp"></span>Detecting...'; st.textContent = ''; st.className = 'nzl-st';
      N.detect({ save: false }).then(function (r) {
        b.disabled = false; b.textContent = '📍 Auto-detect my business location';
        if (!r.ok) { st.textContent = r.message.replace('select your city or pincode manually', 'fill in the fields manually'); st.className = 'nzl-st err'; return; }
        st.textContent = (r.source === 'gps' ? 'Found: ' : 'Approximate place only (GPS was not available): ') + [r.loc.area, r.loc.city, r.loc.state].filter(Boolean).join(', ') + '. Please check the fields below.'; st.className = 'nzl-st ' + (r.source === 'gps' ? 'ok' : '');
        onFound(r.loc, r.source);
      });
    });
    return d;
  };

  /* ---- vendor lists: distance badges, nearest first, "serves my area" (works on every listing page) ---- */
  N.enhanceList = function () {
    var list = $('list'), count = $('count'); if (!list || !count || list.dataset.nzl) return; list.dataset.nzl = '1'; css();
    var vm = null, districts = null, busy = false, obs = null;
    var bar = document.createElement('div'); bar.className = 'nzl-bar'; bar.id = 'nzlBar';
    bar.innerHTML = '<span id="nzlWhere"></span><button type="button" class="lk" id="nzlChg">Change</button><label><input type="checkbox" id="nzlNear"> Nearest first</label><label><input type="checkbox" id="nzlServe"> Only vendors serving my area</label>';
    count.parentNode.insertBefore(bar, count);
    var near = $('nzlNear'), serve = $('nzlServe'); near.checked = rd(NEAR) !== false && rd(NEAR) !== 0; serve.checked = rd(SERVE) === 1;
    function client() {
      try { var cfg = window.BUILDCONNECT_CONFIG || {}; if (!window.supabase || !cfg.SUPABASE_URL) return null; return window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY); } catch (e) { return null; }
    }
    function load() {
      var sb = client(); if (!sb) return Promise.resolve();
      var q = function (cols) { return sb.from('provider_profiles').select(cols).eq('status', 'approved'); };
      return Promise.all([q('id,district_id,service_district_ids,lat,lng,service_radius_km').then(function (r) { return r.error ? q('id,district_id,service_district_ids') : r; }), sb.from('districts').select('id,name')]).then(function (a) {
        vm = {}; (a[0].data || []).forEach(function (p) { vm[p.id] = p; }); districts = a[1].data || []; apply();
      }).catch(function () { });
    }
    function idOf(card) { var a = card.querySelector('a[href*="vendor.html?id="]'); var m = a && /[?&]id=([^&"#]+)/.exec(a.getAttribute('href')); return m ? decodeURIComponent(m[1]) : null; }
    function apply() {
      if (busy) return; busy = true; if (obs) obs.disconnect();
      var l = N.get(), hasXY = l && l.lat != null, d = l && districts ? N.matchDistrict(districts, l) : null;
      $('nzlWhere').textContent = l ? '📍 Near ' + N.label(l) + (l.source === 'ip' ? ' (approx.)' : '') : '📍 Set your location to see distance';
      var cards = [].slice.call(list.children).filter(function (c) { return c.classList && c.classList.contains('biz'); }), shown = 0;
      cards.forEach(function (c) {
        var id = idOf(c), p = vm && id ? vm[id] : null, dist = null, serves = true;
        if (p && hasXY && p.lat != null && p.lng != null) dist = N.km(l.lat, l.lng, +p.lat, +p.lng);
        if (p && l) {
          var r = p.service_radius_km; serves = false;
          if (r && r >= 9999) serves = true;
          else if (dist != null && r && dist <= r) serves = true;
          else if (d && (p.district_id === d.id || (p.service_district_ids || []).indexOf(d.id) !== -1)) serves = true;
          else if (!d && dist != null && dist <= 25) serves = true;
        }
        c._d = dist; var b = c.querySelector('.nzl-dist');
        if (dist != null) { if (!b) { b = document.createElement('span'); b.className = 'nzl-dist'; var m = c.querySelector('.meta'); (m ? m.parentNode : c).insertBefore(b, m || c.firstChild); } b.textContent = '📍 ' + N.kmText(dist); }
        else if (b) b.remove();
        c.style.display = (serve.checked && l && !serves) ? 'none' : ''; if (c.style.display === '') shown++;
      });
      if (near.checked && hasXY) {
        cards.map(function (c, i) { return { c: c, i: i }; }).sort(function (x, y) { var a = x.c._d, b = y.c._d; if (a == null && b == null) return x.i - y.i; if (a == null) return 1; if (b == null) return -1; return a - b || x.i - y.i; })
          .forEach(function (o) { list.appendChild(o.c); });
      }
      if (serve.checked && l && /^\d+/.test(count.textContent)) count.textContent = count.textContent.replace(/^\d+/, shown);
      busy = false; watch();
    }
    function watch() { if (!window.MutationObserver) return; if (!obs) obs = new MutationObserver(function () { apply(); }); obs.observe(list, { childList: true }); }
    near.addEventListener('change', function () { wr(NEAR, near.checked ? 1 : 0); apply(); });
    serve.addEventListener('change', function () { wr(SERVE, serve.checked ? 1 : 0); apply(); });
    $('nzlChg').addEventListener('click', function () {
      var pill = $('nzlBtn'); if (pill) { pill.click(); return; }
      var t = prompt('Type your city or 6-digit pincode'); if (t) N.search(t).then(function (r) { if (!r.ok) alert(r.message); });
    });
    document.addEventListener('nzl:change', apply);
    apply(); load();
    if (!N.get()) N.ip().then(function (a) { if (!N.get()) N.set(a, 'ip'); }, function () { });
  };

  /* ---- forms: fill district and pincode if empty ---- */
  N.prefillForm = function (districts) {
    var l = N.get(); if (!l) return; var dsel = $('district'), pin = $('pincode');
    var m = N.matchDistrict(districts, l); if (m && dsel && !dsel.value) { dsel.value = String(m.id); dsel.dispatchEvent(new Event('change', { bubbles: true })); }
    if (pin && !pin.value && /^[1-9]\d{5}$/.test(l.pincode || '') && l.source !== 'ip') pin.value = l.pincode;
  };

  document.addEventListener('DOMContentLoaded', function () {
    if ($('list') && $('count')) N.enhanceList();
  });
})();
