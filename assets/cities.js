// world · Cities: the live world map (real day and night), and a section for every exchange city.
(() => {
  const { $, $$, esc } = M, NOW = () => Date.now();
  const ORDER = ['NYSE', 'TSX', 'B3', 'LSE', 'XETRA', 'JSE', 'NSE', 'SSE', 'HKEX', 'KRX', 'TSE', 'ASX'], EXO = ORDER.map(k => W.BYK[k]);
  const ST = {}; const restate = () => { const n = NOW(); W.EX.forEach(e => { ST[e.k] = W.state(e, n); }); }; restate(); setInterval(restate, 5000);
  const tag = s => s.open ? 'OPEN' : s.lunch ? 'LUNCH' : 'CLOSED', pc = s => s.open ? 'o' : s.lunch ? 'l' : '';
  const two = v => String(v).padStart(2, '0'), myT = t => { const d = new Date(t); return two(d.getHours()) + ':' + two(d.getMinutes()); };
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let ROWS = [], MID = {};
  // ---------------- the map
  const MP = (() => {
    const cv = $('#wm'), x = cv.getContext('2d'), L = window.LAND, dots = [], P = []; let w = 0, h = 0, dpr = 1, hits = [];
    L.rows.forEach((hx, r) => { const la = L.lat0 - r * L.step, n = L.n[r]; for (let c = 0; c < n; c++) if ((c >> 2) < hx.length && parseInt(hx[c >> 2], 16) & (8 >> (c & 3))) { const lo = -180 + (c + .5) * 360 / n; dots.push([la, lo, W.vec(la, lo)]); } });
    const sz = () => { w = cv.parentElement.clientWidth; h = Math.round(w / 2.35); dpr = Math.min(devicePixelRatio || 1, 2); cv.style.height = h + 'px'; cv.width = w * dpr; cv.height = h * dpr; };
    const sc = () => Math.max(w / 360, h / 132), pj = (la, lo) => { const s = sc(); return [(w - 360 * s) / 2 + (lo + 180) * s, h / 2 + (12 - la) * s]; };
    sz(); addEventListener('resize', sz);
    function draw(t) {
      requestAnimationFrame(draw); if (document.hidden) return;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); const T = NOW() + OFF * 60000, sv = W.sun(T), s = sc(), r0 = Math.max(1.1, s * .55);
      dots.forEach(([la, lo, v]) => { const d = v[0] * sv.v[0] + v[1] * sv.v[1] + v[2] * sv.v[2], [px, py] = pj(la, lo); if (py < -2 || py > h + 2) return;
        x.fillStyle = d > .06 ? `rgba(126,160,230,${.42 + .4 * Math.min(1, d)})` : d > -.1 ? 'rgba(226,140,110,.55)' : 'rgba(84,98,134,.36)'; x.fillRect(px - r0 / 2, py - r0 / 2, r0, r0); });
      // the terminator
      const dec = sv.lat * Math.PI / 180; x.strokeStyle = 'rgba(255,190,130,.55)'; x.lineWidth = 1.2; x.setLineDash([3, 4]); x.beginPath();
      for (let lo = -180; lo <= 180; lo += 2) { const la = Math.atan(-Math.cos((lo - sv.lon) * Math.PI / 180) / Math.tan(dec)) * 180 / Math.PI, [px, py] = pj(la, lo); lo === -180 ? x.moveTo(px, py) : x.lineTo(px, py); }
      x.stroke(); x.setLineDash([]);
      // the sun overhead
      const [sx, sy] = pj(sv.lat, sv.lon); x.fillStyle = '#ffd59a'; x.beginPath(); x.arc(sx, sy, 6, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,213,154,.35)'; x.lineWidth = 1; [11, 17].forEach(r => { x.beginPath(); x.arc(sx, sy, r, 0, 7); x.stroke(); });
      // cities
      hits = []; const bx = [];
      ['NYSE', 'LSE', 'TSE', 'HKEX', 'SSE', 'KRX', 'XETRA', 'NSE', 'ASX', 'TSX', 'B3', 'JSE'].map(k => W.BYK[k]).forEach(e => { const [px, py] = pj(e.lat, e.lon), st = OFF ? W.state(e, T) : ST[e.k], col = st.open ? '69,230,160' : st.lunch ? '255,176,102' : '199,208,224';
        if (st.open) { const k = ((t / 1800 + e.lon / 50) % 1 + 1) % 1; x.strokeStyle = `rgba(${col},${.6 * (1 - k)})`; x.lineWidth = 1.3; x.beginPath(); x.arc(px, py, 5 + k * 16, 0, 7); x.stroke(); }
        x.fillStyle = `rgb(${col})`; x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill(); hits.push([px, py, e]);
        if (w < 600) return; const p = W.parts(e.tz, T), l1 = e.city.toUpperCase(), l2 = `${W.hhmm(p)} ${tag(st)}`;
        x.font = '600 11px Inter, sans-serif'; const tw = Math.max(x.measureText(l1).width, 70), lf = px + 14 + tw > w, lx = lf ? px - 9 - tw : px + 9, b = [lx - 2, py - 13, lx + tw + 3, py + 14];
        if (bx.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) return; bx.push(b);
        x.fillStyle = 'rgba(238,242,246,.94)'; x.fillText(l1, lx, py - 2); x.font = '500 10px JBM, monospace'; x.fillStyle = `rgba(${col},.9)`; x.fillText(l2, lx, py + 11); });
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i], u = (t - p.t0) / 1500; if (u >= 1) { P.splice(i, 1); continue; } const [px, py] = pj(p.la, p.lo);
        x.strokeStyle = `rgba(${p.c},${(1 - u) * .9})`; x.lineWidth = 1.3; x.beginPath(); x.arc(px, py, 4 + u * (12 + 26 * p.k), 0, 7); x.stroke(); }
    }
    requestAnimationFrame(draw);
    cv.addEventListener('click', ev => { const r = cv.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top; const hit = hits.find(([px, py]) => Math.hypot(px - mx, py - my) < 16); if (hit) go(hit[2].k); });
    cv.addEventListener('mousemove', ev => { const r = cv.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top; cv.style.cursor = hits.some(([px, py]) => Math.hypot(px - mx, py - my) < 16) ? 'pointer' : 'default'; });
    return { ping(e, k, side) { if (M.RM || P.length > 50) return; P.push({ la: e.lat, lo: e.lon, k, c: side === 'B' ? '69,230,160' : '255,107,120', t0: performance.now() }); } };
  })();
  let OFF = 0; const scr = $('#scr'), scT = $('#scT');
  const scrubLabel = () => { if (!OFF) { scT.textContent = 'Now'; return; } const t = new Date(NOW() + OFF * 60000), d = Math.abs(OFF), s = (OFF > 0 ? '+' : '−') + (Math.floor(d / 60) ? Math.floor(d / 60) + 'h ' : '') + (d % 60 ? d % 60 + 'm' : '');
    scT.textContent = `${s.trim()} · ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][t.getDay()]} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')} your time`; };
  if (scr) { scr.addEventListener('input', () => { OFF = +scr.value; scrubLabel(); }); $('#scN').addEventListener('click', () => { OFF = 0; scr.value = 0; scrubLabel(); }); }
  function go(k) { const el = $('#' + k.toLowerCase()); if (el) el.scrollIntoView({ behavior: M.RM ? 'auto' : 'smooth' }); }
  // ---------------- chips and sections
  $('#chips').innerHTML = EXO.map(e => `<button class="chip" type="button" data-k="${e.k}"><i></i>${esc(e.city)}<small data-k="t"></small></button>`).join('');
  $$('#chips .chip').forEach(c => c.addEventListener('click', () => go(c.dataset.k)));
  const homeOf = e => ROWS.filter(r => { const h = W.home(r); return h.ex === e && h.kind === 'exchange'; }), hubOf = e => ROWS.filter(r => { const h = W.home(r); return h.ex === e && h.kind === 'hub'; });
  function dayGrad(e) {
    const p = W.parts(e.tz, NOW()), a = W.sessions(e, NOW(), 0, 0), base = Date.UTC(p.y, p.mo - 1, p.d) - (Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) - Math.floor(NOW() / 1000) * 1000), st = [];
    for (let i = 0; i <= 48; i++) { const t = base + i * 1800e3, d = W.daylight(e, W.sun(t)), c = d > .08 ? '#22345c' : d > -.06 ? '#3a2c35' : '#0a1020'; st.push(`${c} ${(i / 48 * 100).toFixed(2)}%`); }
    return { g: `linear-gradient(90deg, ${st.join(',')})`, base, bars: a };
  }
  function rowHTML(r, mode) {
    return `<div class="wr" data-c="${esc(r.coin)}"><div class="mn">${M.logo(r.coin, r.sym)}<div><b>${esc(W.nameOf(r))}</b><small>${esc(r.sym)} · ${esc(r.dexName)}</small></div></div>
      <div class="sb" data-k="sb">${mode === 'bell' ? '<small>since the bell</small>…' : '<small>24h</small>' + `<span class="${M.cls(r.ch)}">${M.pct(r.ch)}</span>`}</div>
      <div class="ch ${M.cls(r.ch)}" data-k="ch">${M.pct(r.ch)}</div><div class="px" data-k="px">${M.px(r.px)}</div><a class="go" href="/app?m=${encodeURIComponent(r.coin)}">Trade</a></div>`;
  }
  const TH = '<div class="wth"><span>Market</span><span>Move</span><span>24h</span><span>Price</span><span></span></div>';
  function sections() {
    $('#cities').innerHTML = EXO.map(e => { const ms = homeOf(e), hb = hubOf(e), s = ST[e.k], mode = !s.open && !s.lunch && s.bell ? 'bell' : 'day';
      const loc = e.S.map(([a, b]) => `${two(Math.floor(a / 60))}:${two(a % 60)}–${two(Math.floor(b / 60))}:${two(b % 60)}`).join(' and ');
      return `<section class="city" id="${e.k.toLowerCase()}" data-k="${e.k}"><div class="wrap g">
        <div class="cl"><div class="eyebrow rv"><b>${esc(e.k)}</b><i class="eln"></i>${esc(e.tz.replace('_', ' '))}</div><h2 class="rv d1">${esc(e.city)}</h2><div class="exn rv d1">${esc(e.name)}</div>
          <div class="clk rv d2" data-k="clk">--:--<small>:--</small></div><div class="dt" data-k="dt"></div>
          <div class="st"><span class="pill" data-k="pill"></span><span data-k="nx"></span></div>
          <div class="dayb"><i class="dl" data-k="dl"></i><span data-k="bars"></span><i class="nw" data-k="nw"></i></div><div class="dayx"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
          <div class="facts"><div><span>Regular hours, local</span><b>${loc}</b></div><div><span>Same hours, your time</span><b data-k="yours"></b></div><div><span>Last closing bell</span><b data-k="bell"></b></div><div><span>Sun</span><b data-k="sun"></b></div></div></div>
        <div class="cr">${ms.length ? `<div class="wt"><h4>Follows ${esc(e.k === 'NYSE' ? 'NYSE and Nasdaq' : e.name)} · ${ms.length}</h4>${TH}${ms.map(r => rowHTML(r, mode)).join('')}</div>` : `<div class="empty">No Hyperliquid market follows ${esc(e.name)} yet. When one lists, it shows up here.</div>`}
          ${hb.length ? `<div class="wt"><h4>Benchmarks priced in ${esc(e.city)} · ${hb.length}</h4>${TH}${hb.map(r => rowHTML(r, 'day')).join('')}</div>` : ''}</div>
      </div></section>`; }).join('');
    M.reveal($('#cities')); tick(); bells();
  }
  function tick() {
    const n = NOW(), sv = W.sun(n);
    $$('#chips .chip').forEach(c => { const e = W.BYK[c.dataset.k], s = ST[e.k]; c.querySelector('i').className = pc(s); c.querySelector('small').textContent = W.hhmm(W.parts(e.tz, n)); });
    const open = EXO.filter(e => ST[e.k].open); $('#cnow').textContent = `${open.length} of 12 open now`;
    $$('#cities .city').forEach(sec => { const e = W.BYK[sec.dataset.k], s = ST[e.k], p = W.parts(e.tz, n), q = k => sec.querySelector(`[data-k="${k}"]`);
      q('clk').innerHTML = `${two(p.h)}:${two(p.mi)}<small>:${two(p.s)}</small>`; q('dt').textContent = `${DAYS[p.wd]} ${p.d} ${MON[p.mo - 1]} · ${e.tz}`;
      const pl = q('pill'); pl.textContent = tag(s); pl.className = 'pill ' + pc(s);
      q('nx').textContent = s.until ? (s.open ? 'closes in ' : s.lunch ? 'reopens in ' : 'opens in ') + W.dur(s.until - n) : '';
      if (!sec.dataset.g || n - +sec.dataset.g > 60000) { const D = dayGrad(e); sec.dataset.g = n; q('dl').style.background = D.g;
        q('bars').innerHTML = D.bars.map(b => `<i class="ss" style="left:${((b.a - D.base) / 864e5 * 100).toFixed(2)}%;width:${((b.b - b.a) / 864e5 * 100).toFixed(2)}%"></i>`).join('');
        q('yours').textContent = D.bars.map(b => myT(b.a) + '–' + myT(b.b)).join(' and ') || 'Closed today'; q('nw').style.left = ((p.h * 60 + p.mi) / 1440 * 100).toFixed(2) + '%'; }
      q('bell').textContent = s.bell ? `${W.ago(n - s.bell)}` : '—'; const d = W.daylight(e, sv); q('sun').textContent = d > .06 ? 'Daytime' : d > -.1 ? 'Twilight' : 'Night';
      q('nw').style.left = ((p.h * 60 + p.mi) / 1440 * 100).toFixed(2) + '%'; });
  }
  setInterval(() => { if (!document.hidden) tick(); }, 1000);
  // since the bell for the closed cities' markets (only for sections you scroll to)
  const done = new Set();
  function bells() {
    const io = new IntersectionObserver(es => es.forEach(x => { if (!x.isIntersecting) return; const sec = x.target, e = W.BYK[sec.dataset.k], s = ST[e.k]; io.unobserve(sec);
      if (s.open || s.lunch || !s.bell) return;
      homeOf(e).slice(0, 14).forEach(async r => { if (done.has(r.coin)) return; done.add(r.coin);
        try { const v = await W.bellPath(r.coin, s.bell); if (!v) return; const el = sec.querySelector(`.wr[data-c="${CSS.escape(r.coin)}"] [data-k="sb"]`); if (!el) return;
          el.dataset.bell = v.px; paintBell(el, r.coin); } catch (err) { } }); }), { rootMargin: '200px' });
    $$('#cities .city').forEach(s => io.observe(s));
  }
  function paintBell(el, coin) { const b = +el.dataset.bell, now = MID[coin]; if (!(b > 0) || !(now > 0)) return; const mv = now / b - 1; el.innerHTML = `<small>since the bell</small><span class="${M.cls(mv)}">${M.pct(mv)}</span>`; }
  async function mids() { if (document.hidden) return; try { const m = await M.mids(); for (const k in m) { const v = +m[k]; if (!(v > 0)) continue; const old = MID[k]; MID[k] = v;
      $$(`.wr[data-c="${CSS.escape(k)}"]`).forEach(row => { const px = row.querySelector('[data-k="px"]'); if (px) { M.roll(px, M.px(v)); if (old && old !== v) M.flash(px, v - old); } const sb = row.querySelector('[data-k="sb"]'); if (sb && sb.dataset.bell) paintBell(sb, k); }); } } catch (e) { } }
  function others() {
    const cr = ROWS.filter(r => r.cat === 'Crypto').slice(0, 16), pre = ROWS.filter(r => W.home(r).kind === 'private');
    $('#crypto').innerHTML = cr.length ? `<h4>Most traded crypto · ${ROWS.filter(r => r.cat === 'Crypto').length} markets in all</h4>${TH}${cr.map(r => rowHTML(r, 'day')).join('')}` : '<div class="empty">No crypto markets loaded.</div>';
    $('#pre').innerHTML = pre.length ? `<h4>Pre-IPO · ${pre.length}</h4>${TH}${pre.map(r => rowHTML(r, 'day')).join('')}` : '<div class="empty">No pre-IPO markets are listed right now.</div>';
  }
  // live trades light up their city on the map
  function feed() { const pick = new Set(); EXO.forEach(e => homeOf(e).concat(hubOf(e)).slice(0, 3).forEach(r => pick.add(r.coin)));
    [...pick].slice(0, 24).forEach(coin => { let first = true; const r = ROWS.find(x => x.coin === coin), h = W.home(r);
      M.ws.sub({ type: 'trades', coin }, d => { if (first) { first = false; return; } (Array.isArray(d) ? d : []).forEach(t => { const n = (+t.px) * (+t.sz); if (n > 0 && h.ex) MP.ping(h.ex, Math.max(0, Math.min(1, Math.log10(n / 1000) / 3)), t.side); }); }); }); }
  async function boot() {
    try { ROWS = await M.markets(); ROWS.forEach(r => { MID[r.coin] = r.px; }); } catch (e) { $('#cities').innerHTML = '<div class="wrap"><div class="empty" style="margin:40px 0">Can\'t reach Hyperliquid right now. Trying again in a few seconds…</div></div>'; setTimeout(boot, 8000); return; }
    sections(); others(); feed(); setInterval(mids, 5000); mids();
    if (location.hash) setTimeout(() => go(location.hash.slice(1)), 300);
  }
  boot();
})();
