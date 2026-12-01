// world home: the live Earth, the follow-the-sun timeline, since the bell, the cities, the world's tape, the count.
(() => {
  const { $, $$, esc } = M, RM = M.RM, NOW = () => Date.now();
  const ORDER = ['NYSE', 'TSX', 'B3', 'LSE', 'XETRA', 'JSE', 'NSE', 'SSE', 'HKEX', 'KRX', 'TSE', 'ASX'];
  const EXO = ORDER.map(k => W.BYK[k]);
  const ST = {}; const restate = () => { const n = NOW(); W.EX.forEach(e => { ST[e.k] = W.state(e, n); }); }; restate(); setInterval(restate, 10000);
  const tag = s => s.open ? 'OPEN' : s.lunch ? 'LUNCH' : 'CLOSED', pcls = s => s.open ? 'o' : s.lunch ? 'l' : '';
  const stLine = s => s.open ? `closes in ${W.dur(s.until - NOW())}` : s.lunch ? `reopens in ${W.dur(s.until - NOW())}` : `opens in ${W.dur(s.until - NOW())}`;
  // ---------------- hero: the Earth
  const sun0 = W.sun();
  const heroFit = g => { const m = g.w < 760, R = m ? g.w * .74 : Math.min(g.w * .37, g.h * .62), top = m ? Math.max(g.h * .44, 340) : Math.max(g.h * .47, 400); return { cx: g.w / 2, cy: top + R, R }; };
  const tourFit = g => { const m = g.w < 860, R = m ? g.w * .56 : Math.min(g.w * .3, g.h * .41); return m ? { cx: g.w / 2, cy: g.h * .30, R } : { cx: g.w * .64, cy: g.h * .52, R }; };
  const E = Earth($('#earth'), $('#earthFx'), { lat: 28, lon: sun0.lon + 105, spin: 1.1, fit: heroFit });
  if (!E) $('#top').classList.add('nogl');
  // ---------------- data
  let ROWS = [], BY = {}, MID = {}, OK = false;
  async function load() {
    try { ROWS = await M.markets(); BY = Object.fromEntries(ROWS.map(r => [r.coin, r])); ROWS.forEach(r => { MID[r.coin] = r.px; }); OK = true; } catch (e) { OK = false; }
    return OK;
  }
  async function mids() { if (document.hidden) return; try { const m = await M.mids(); for (const k in m) { const v = +m[k]; if (v > 0) MID[k] = v; } bellTick(); } catch (e) { } }
  // ---------------- 01 follow the sun
  const SPAN = 24 * 3600e3;
  function sunGrad(e, a) {
    const st = []; for (let i = 0; i <= 48; i++) { const t = a + SPAN * i / 48, d = W.daylight(e, W.sun(t)), c = d > .08 ? '#22345c' : d > -.06 ? '#3a2c35' : '#0a1020'; st.push(`${c} ${(i / 48 * 100).toFixed(2)}%`); }
    return `linear-gradient(90deg, ${st.join(', ')})`;
  }
  function timeline() {
    const n = NOW(), a = n - SPAN / 2, ax = $('#tla'); if (!ax) return;
    const stp = (ax.offsetWidth || 900) < 560 ? 6 : 3, hrs = []; const d0 = new Date(a); d0.setMinutes(0, 0, 0); for (let t = d0.getTime() + 3600e3; t < a + SPAN; t += 3600e3) { const h = new Date(t).getHours(), f = (t - a) / SPAN; if (h % stp === 0 && Math.abs(f - .5) > (stp === 6 ? .16 : .07) && f > .04 && f < .96) hrs.push([t, h]); }
    ax.innerHTML = hrs.map(([t, h]) => `<span style="left:${((t - a) / SPAN * 100).toFixed(2)}%">${String(h).padStart(2, '0')}:00</span>`).join('');
    const offs = e => { const p = W.parts(e.tz, n); return Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi) - Math.floor(n / 60000) * 60000; };
    const rows = [...EXO].sort((x, y) => offs(y) - offs(x));
    $('#tlr').innerHTML = rows.map((e, i) => { const s = ST[e.k];
      const bars = W.sessions(e, n, 1, 1).filter(x => x.b > a && x.a < a + SPAN).map(x => { const l = Math.max(0, (x.a - a) / SPAN), r = Math.min(1, (x.b - a) / SPAN);
        return `<i class="ss${x.b < n ? ' past' : ''}" style="left:${(l * 100).toFixed(2)}%;width:${((r - l) * 100).toFixed(2)}%;transition-delay:${(.15 + i * .05).toFixed(2)}s"></i>`; }).join('');
      return `<div class="tr" style="transition-delay:${(i * .05).toFixed(2)}s"><div class="tn"><div class="nm"><b>${esc(e.city)}</b><small>${W.hhmm(s.local)} · ${esc(e.k === 'NYSE' ? 'NYSE · Nasdaq' : e.k)}</small></div><span class="pill ${pcls(s)}">${tag(s)}</span></div>
        <div class="tk"><i class="dl" style="background:${sunGrad(e, a)}"></i>${bars}</div></div>`; }).join('');
    const tk = $('#tlr .tk'); if (tk) { const nl = $('#tlnow'), x = tk.offsetLeft + tk.offsetWidth / 2; nl.style.left = x + 'px'; }
    const lt = new Date(n); $('#tlnowt').textContent = 'now · ' + String(lt.getHours()).padStart(2, '0') + ':' + String(lt.getMinutes()).padStart(2, '0');
    const open = EXO.filter(e => ST[e.k].open), next = EXO.filter(e => !ST[e.k].open && ST[e.k].until).sort((x, y) => ST[x.k].until - ST[y.k].until)[0];
    $('#sunLine').innerHTML = (open.length ? `Right now ${open.length === 1 ? 'one exchange is' : open.length + ' of 12 exchanges are'} open: ${open.map(e => esc(e.city)).join(', ')}. ` : 'Right now every exchange on the list is closed. ')
      + (next ? `Next bell: ${esc(next.city)} opens in ${W.dur(ST[next.k].until - n)}. ` : '') + 'Every market on world is trading.';
  }
  timeline(); addEventListener('resize', () => { const tk = $('#tlr .tk'); if (tk) $('#tlnow').style.left = (tk.offsetLeft + tk.offsetWidth / 2) + 'px'; });
  setInterval(() => { restate(); timeline(); }, 60000);
  const tlo = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { $('#tl').classList.add('in'); tlo.disconnect(); } }), { threshold: .2 }); tlo.observe($('#tl'));
  // ---------------- 02 since the bell
  const BELL = new Map();
  function closedMarkets() { return ROWS.filter(r => { const h = W.home(r); if (h.kind !== 'exchange') return false; const s = ST[h.ex.k]; return !s.open && !s.lunch && s.bell; }).slice(0, 10); }
  async function bells() {
    const list = closedMarkets(); if (!list.length) { $('#bb').innerHTML = '<div class="empty">Every home exchange is open right now, so nothing is trading after hours. Check back after the next bell.</div>'; return; }
    for (const r of list) { const h = W.home(r), s = ST[h.ex.k];
      try { const v = await W.bellPath(r.coin, s.bell, true); if (v && v.px > 0) { BELL.set(r.coin, { r, ex: h.ex, bell: s.bell, px: v.px, path: v.path }); bellTick(true); } } catch (e) { } }
    if (!BELL.size) $('#bb').innerHTML = '<div class="empty">Hyperliquid didn\'t return bell prices just now. Retrying in a minute.</div>';
  }
  let bellBuilt = '';
  function bellTick(rebuild) {
    if (!BELL.size) return;
    const L = [...BELL.values()].map(b => ({ ...b, now: MID[b.r.coin] || b.r.px })).map(b => ({ ...b, mv: b.now / b.px - 1 })).sort((x, y) => Math.abs(y.mv) - Math.abs(x.mv));
    const mx = Math.max(.01, ...L.map(b => Math.abs(b.mv))), key = L.map(b => b.r.coin).join();
    if (rebuild || key !== bellBuilt) { bellBuilt = key;
      $('#bb').innerHTML = L.map((b, i) => `<a class="br" href="/app?m=${encodeURIComponent(b.r.coin)}" data-c="${esc(b.r.coin)}" style="animation-delay:${(i * .05).toFixed(2)}s">
        <div class="bm">${M.logo(b.r.coin, b.r.sym)}<div><b>${esc(W.nameOf(b.r))}</b><small>${esc(b.ex.city)} · ${esc(b.ex.name)}</small></div></div>
        <div class="bc"><b data-k="ago"></b><span data-k="opn"></span></div>
        <div class="bp"><b>${M.px(b.px)}</b> → <b data-k="now"></b></div>
        <div class="bv"><div class="bar"><i data-k="bar"></i></div><span data-k="sp"></span><span class="mv" data-k="mv"></span></div></a>`).join(''); }
    L.forEach(b => { const el = $(`.br[data-c="${CSS.escape(b.r.coin)}"]`); if (!el) return; const q = k => el.querySelector(`[data-k="${k}"]`), s = ST[b.ex.k];
      q('ago').textContent = W.ago(NOW() - b.bell); q('opn').textContent = s.until ? 'opens in ' + W.dur(s.until - NOW()) : '';
      M.roll(q('now'), M.px(b.now)); const mv = q('mv'); mv.textContent = M.pct(b.mv); mv.className = 'mv ' + M.cls(b.mv);
      const bar = q('bar'); bar.className = b.mv >= 0 ? 'up' : 'dn'; requestAnimationFrame(() => { bar.style.width = (Math.abs(b.mv) / mx * 48).toFixed(2) + '%'; });
      q('sp').innerHTML = M.spark([...(b.path || []), b.now], 74, 26, b.mv >= 0); });
  }
  // ---------------- 03 cities
  function cityCards() {
    const homeOf = e => ROWS.filter(r => { const h = W.home(r); return h.ex === e && (h.kind === 'exchange' || h.kind === 'hub'); });
    $('#cg').innerHTML = EXO.map((e, i) => { const ms = homeOf(e);
      return `<a class="cc rv d${(i % 4) + 1}" href="/cities#${e.k.toLowerCase()}" data-k="${e.k}"><i class="sky"></i>
        <div class="top"><div><h3>${esc(e.city)}</h3><div class="exn2">${esc(e.name)}</div></div><i class="sun"></i></div>
        <div class="clk" data-k="clk">--:--<small>:--</small></div>
        <div class="st"><span class="pill" data-k="pill"></span><span data-k="nx"></span></div>
        <div class="lg">${ms.length ? ms.slice(0, 6).map(r => M.logo(r.coin, r.sym)).join('') + `<em>${ms.length} market${ms.length === 1 ? '' : 's'}</em>` : '<em style="margin-left:0">No markets listed here yet</em>'}</div></a>`; }).join('');
    M.reveal($('#cg')); clockTick();
  }
  function clockTick() {
    const n = NOW(), sv = W.sun(n);
    $$('#cg .cc').forEach(c => { const e = W.BYK[c.dataset.k], p = W.parts(e.tz, n), s = ST[e.k], d = W.daylight(e, sv);
      c.querySelector('[data-k="clk"]').innerHTML = `${String(p.h).padStart(2, '0')}:${String(p.mi).padStart(2, '0')}<small>:${String(p.s).padStart(2, '0')}</small>`;
      const pl = c.querySelector('[data-k="pill"]'); pl.textContent = tag(s); pl.className = 'pill ' + pcls(s); c.querySelector('[data-k="nx"]').textContent = s.until ? stLine(s) : '';
      const sn = c.querySelector('.sun'); sn.className = 'sun ' + (d > -.03 ? 'd' : 'n');
      c.querySelector('.sky').style.background = d > .08 ? 'linear-gradient(165deg, rgba(70,110,200,.32), rgba(70,110,200,0) 60%)' : d > -.06 ? 'linear-gradient(165deg, rgba(255,150,90,.26), rgba(255,150,90,0) 60%)' : 'none'; });
  }
  setInterval(() => { if (!document.hidden) clockTick(); }, 1000);
  // ---------------- 04 the world's tape + 05 counts, fed by the websocket
  const TP = $('#tp'), WIN = [], CITYT = {}; let tpFirst = true, lastRow = 0;
  function tapeRow(r, t, n) {
    const h = W.home(r), city = h.ex ? h.ex.city : r.cat === 'Crypto' ? 'Everywhere' : 'Always on', d = new Date(t.time || NOW());
    if (tpFirst) { TP.innerHTML = ''; tpFirst = false; }
    const el = document.createElement('div'); el.className = 'tq' + (n >= 100000 ? ' big' : '') + (t.side === 'A' ? ' s' : '');
    el.innerHTML = `<span class="tm">${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}</span><span class="ci">${esc(city.toUpperCase())}</span>
      <span class="mk">${M.logo(r.coin, r.sym)}<span>${esc(W.nameOf(r))}</span></span><span class="sd ${t.side === 'B' ? 'up' : 'dn'}">${t.side === 'B' ? 'BUY' : 'SELL'}</span><span class="nt ${t.side === 'B' ? 'up' : 'dn'}">${M.usd(n)}</span>`;
    TP.prepend(el); while (TP.children.length > 14) TP.lastChild.remove();
  }
  function stats() {
    const n = NOW(); while (WIN.length && n - WIN[0].t > 60000) WIN.shift();
    const v = WIN.reduce((a, x) => a + x.n, 0), b = WIN.reduce((a, x) => a + (x.b ? x.n : 0), 0);
    $('#tsN').textContent = WIN.length ? WIN.length.toLocaleString('en-US') : '—'; $('#tsV').textContent = WIN.length ? M.usd(v) : '—'; $('#tsB').textContent = v ? Math.round(b / v * 100) + '%' : '—';
  }
  setInterval(stats, 1000);
  function onTrade(coin, list, snap) {
    const r = BY[coin]; if (!r || !Array.isArray(list)) return;
    list.forEach(t => { const n = (+t.px) * (+t.sz); if (!(n > 0)) return;
      if (snap) return; WIN.push({ t: NOW(), n, b: t.side === 'B' }); const hx = W.home(r).ex; if (hx) (CITYT[hx.k] = CITYT[hx.k] || []).push(NOW());
      const h = W.home(r), k = Math.max(0, Math.min(1, Math.log10(n / 1000) / 3));
      if (E) { if (h.ex) E.pulse(h.ex.v, k, t.side, n >= 50000 ? `${r.sym} ${M.usd(n)}` : ''); else if (n >= 5000) E.meteor(k, t.side); }
      MS.ping(h.ex, k, t.side);
      if (n >= 300 && NOW() - lastRow > 140) { lastRow = NOW(); tapeRow(r, t, n); } });
  }
  function feed() {
    const pick = new Set(['BTC', 'ETH', 'SOL', 'HYPE', 'XRP', 'DOGE']);
    EXO.forEach(e => ROWS.filter(r => { const h = W.home(r); return h.ex === e; }).slice(0, 3).forEach(r => pick.add(r.coin)));
    ROWS.filter(r => r.cat !== 'Crypto').slice(0, 10).forEach(r => pick.add(r.coin));
    [...pick].filter(c => BY[c]).slice(0, 34).forEach(coin => { let first = true; M.ws.sub({ type: 'trades', coin }, d => { onTrade(coin, Array.isArray(d) ? d : d && d.data, first); first = false; }); });
  }
  // the flat map under the tape: dotted land with the real day/night, the exchange cities, and a ping for every print
  const MS = (() => {
    const cv = $('#ms'); if (!cv) return { ping() { } }; const x = cv.getContext('2d'), P = [], L = window.LAND; let w = 0, h = 0, dpr = 1, dots = [], vis = false;
    if (L) L.rows.forEach((hx, r) => { const la = L.lat0 - r * L.step; if (r % 2) return; const n = L.n[r];
      for (let c = 0; c < n; c += 2) if ((c >> 2) < hx.length && parseInt(hx[c >> 2], 16) & (8 >> (c & 3))) { const lo = -180 + (c + .5) * 360 / n; dots.push([la, lo, W.vec(la, lo)]); } });
    const sz = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; fitm(); }; addEventListener('resize', sz);
    let sc = 1, ox0 = 0, latC = 14; const fitm = () => { sc = Math.max(w / 360, h / 136); ox0 = (w - 360 * sc) / 2; latC = h / sc >= 136 ? 10 : 14; };
    const pj = (la, lo) => [ox0 + (lo + 180) * sc, h / 2 + (latC - la) * sc];
    sz();
    new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(cv);
    function draw(t) { requestAnimationFrame(draw); if (!vis || document.hidden) return;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); const sv = W.sun(), r0 = Math.max(1.1, sc * .62);
      dots.forEach(([la, lo, v]) => { const d = v[0] * sv.v[0] + v[1] * sv.v[1] + v[2] * sv.v[2], [px, py] = pj(la, lo); x.fillStyle = d > .05 ? 'rgba(120,150,210,.55)' : d > -.08 ? 'rgba(200,130,110,.45)' : 'rgba(90,104,140,.32)'; x.fillRect(px - r0 / 2, py - r0 / 2, r0, r0); });
      const bx = []; ['NYSE', 'LSE', 'TSE', 'HKEX', 'SSE', 'KRX', 'XETRA', 'NSE', 'ASX', 'TSX', 'B3', 'JSE'].map(k => W.BYK[k]).forEach(e => { const [px, py] = pj(e.lat, e.lon), s = ST[e.k]; x.fillStyle = s.open ? '#45e6a0' : s.lunch ? '#ffb066' : 'rgba(233,238,246,.7)'; x.beginPath(); x.arc(px, py, 3, 0, 7); x.fill();
        if (w > 640) { x.font = '600 10px Inter, sans-serif'; const tw = x.measureText(e.city.toUpperCase()).width, b = [px + 5, py - 7, px + 9 + tw, py + 7]; if (bx.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) return; bx.push(b); x.fillStyle = 'rgba(233,238,246,.78)'; x.fillText(e.city.toUpperCase(), px + 7, py + 3.5); } });
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i], u = (t - p.t0) / 1400; if (u >= 1) { P.splice(i, 1); continue; } const [px, py] = pj(p.la, p.lo);
        x.strokeStyle = `rgba(${p.c},${(1 - u) * .9})`; x.lineWidth = 1.3; x.beginPath(); x.arc(px, py, 3 + u * (10 + 24 * p.k), 0, 7); x.stroke(); }
    }
    requestAnimationFrame(draw);
    return { ping(ex, k, side) { if (RM || P.length > 60) return; let la, lo; if (ex) { la = ex.lat; lo = ex.lon; } else { const d = dots[Math.floor(Math.random() * dots.length)]; if (!d) return; [la, lo] = d; }
      P.push({ la, lo, k, c: side === 'B' ? '69,230,160' : '255,107,120', t0: performance.now() }); } };
  })();
  // ---------------- 05 counts and the marquee
  function counts() {
    const c = k => ROWS.filter(r => r.cat === k).length;
    const C = [['All markets', ROWS.length], ['Crypto', c('Crypto')], ['Stocks', c('Stocks')], ['Indices and ETFs', c('Indices')], ['Commodities', c('Commodities')], ['Currencies', c('FX')]];
    $('#ct').innerHTML = C.map(([l, n], i) => `<div class="rv d${Math.min(4, i + 1)}"><b data-n="${n}">0</b><span>${l}</span></div>`).join(''); M.reveal($('#ct'));
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { $$('#ct b').forEach(b => M.countTo(b, +b.dataset.n, v => Math.round(v).toLocaleString('en-US'), 1400)); io.disconnect(); } }), { threshold: .3 }); io.observe($('#ct'));
    const top = ROWS.slice(0, 48), item = r => `<span class="mqi">${M.logo(r.coin, r.sym)}${esc(r.sym)}<em class="${M.cls(r.ch)}">${M.pct(r.ch)}</em></span>`;
    const row = (a, cl) => `<div class="mqr ${cl}">${a.map(item).join('')}${a.map(item).join('')}</div>`;
    $('#mq').innerHTML = row(top.filter((_, i) => i % 2 === 0), '') + row(top.filter((_, i) => i % 2 === 1), 'r');
  }

  // ---------------- next bells (under the timeline)
  function nextBells() {
    const n = NOW(), E = [];
    EXO.forEach(e => W.sessions(e, n, 0, 3).forEach((s, i, arr) => { const prev = arr[i - 1], lu = prev && !prev.last && s.a - prev.b < 4 * 3600e3;
      if (s.a > n) E.push({ t: s.a, e, c: lu ? 'lu' : 'op', w: lu ? 'back from lunch' : 'opens' }); if (s.b > n) E.push({ t: s.b, e, c: s.last ? 'cl' : 'lu', w: s.last ? 'closes' : 'lunch break' }); }));
    E.sort((x, y) => x.t - y.t);
    $('#nbs').innerHTML = E.slice(0, 4).map(x => `<div class="nbc ${x.c}"><span>${x.c === 'op' ? 'Opening bell' : x.c === 'cl' ? 'Closing bell' : 'Lunch'}</span><b data-t="${x.t}">${W.dur(x.t - n)}</b><small>${esc(x.e.city)} ${x.w}</small></div>`).join('');
  }
  nextBells(); setInterval(() => { if (document.hidden) return; const n = NOW(); $$('#nbs b').forEach(b => { const t = +b.dataset.t; b.textContent = t > n ? W.dur(t - n) : 'now'; }); }, 1000); setInterval(nextBells, 60000);
  // ---------------- the world in one picture (mini heatmap)
  function squarify(items, x, y, w, h) { const out = []; let rest = items;
    while (rest.length && w > 0 && h > 0) { const short2 = Math.min(w, h), total = rest.reduce((a, b) => a + b.v, 0), sc = w * h / total; let row = [], best = Infinity, sum = 0, i = 0;
      while (i < rest.length) { const a = rest[i].v * sc, s2 = sum + a, mxv = Math.max(a, ...row.map(q => q.v * sc)), mnv = Math.min(a, ...row.map(q => q.v * sc)), ratio = Math.max(short2 * short2 * mxv / (s2 * s2), s2 * s2 / (short2 * short2 * mnv));
        if (ratio > best) break; best = ratio; row.push(rest[i]); sum = s2; i++; }
      const side = sum / short2; let off = 0;
      for (const it of row) { const len = it.v * sc / side; out.push(w >= h ? { it, x, y: y + off, w: side, h: len } : { it, x: x + off, y, w: len, h: side }); off += len; }
      if (w >= h) { x += side; w -= side; } else { y += side; h -= side; } rest = rest.slice(row.length); }
    return out; }
  function miniHeat() {
    const box = $('#mhm'); if (!box || !ROWS.length) return; const Wd = box.clientWidth, Ht = box.clientHeight; box.innerHTML = '';
    const REG = [['Americas', ['NYSE', 'TSX', 'B3']], ['Europe and Africa', ['LSE', 'XETRA', 'JSE']], ['Asia and Pacific', ['NSE', 'SSE', 'HKEX', 'KRX', 'TSE', 'ASX']]];
    const reg = r => { const h = W.home(r); if (h.kind === 'crypto') return 'Everywhere'; if (h.kind === 'private') return 'Pre-IPO'; if (h.kind === 'always') return 'Always on'; const g = REG.find(([, k]) => k.includes(h.ex.k)); return g ? g[0] : 'Elsewhere'; };
    const val = r => Math.pow(Math.max(1, r.vol), .55), G = new Map(); ROWS.filter(r => r.vol > 0).forEach(r => { const g = reg(r); if (!G.has(g)) G.set(g, []); G.get(g).push(r); });
    const groups = [...G.entries()].map(([g, rs]) => ({ g, rs: rs.slice(0, 30), v: rs.reduce((a, r) => a + val(r), 0) })).sort((a, b) => b.v - a.v);
    const tint = ch => { const k = Math.min(1, Math.abs(ch) / .06), a = (.16 + .66 * Math.sqrt(k)).toFixed(3); return ch >= 0 ? `rgba(28,170,112,${a})` : `rgba(218,70,88,${a})`; };
    let i = 0;
    squarify(groups.map(g => ({ g, v: g.v })), 0, 0, Wd, Ht).forEach(({ it, x, y, w, h }) => { const g = it.g, el = document.createElement('div'); el.className = 'rg'; Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
      el.innerHTML = `<div class="rh">${esc(g.g)} <small>${G.get(g.g).length}</small></div>`; box.append(el);
      squarify(g.rs.map(r => ({ r, v: val(r) })), 0, 26, w, Math.max(0, h - 26)).forEach(({ it, x: tx, y: ty, w: tw, h: th }) => { const r = it.r, t = document.createElement('a'); t.href = '/app?m=' + encodeURIComponent(r.coin);
        t.className = 't' + (tw < 56 || th < 40 ? ' s' : '') + (tw < 30 || th < 22 ? ' xs' : ''); Object.assign(t.style, { left: tx + 'px', top: ty + 'px', width: tw + 'px', height: th + 'px', background: tint(r.ch), transitionDelay: Math.min(i++, 60) * 12 + 'ms' });
        t.innerHTML = `<b>${esc(r.sym)}</b><em>${M.pct(r.ch)}</em>`; el.append(t); }); });
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { box.classList.add('in'); io.disconnect(); } }), { threshold: .2 }); io.observe(box);
  }
  let mhr; addEventListener('resize', () => { clearTimeout(mhr); mhr = setTimeout(miniHeat, 200); });
  // ---------------- funding, every hour
  function funding() {
    const L = ROWS.filter(r => r.fund && r.vol > 1e5), yr = f => f * 24 * 365;
    const row = r => { const h = W.home(r); return `<a class="fr" href="/app?m=${encodeURIComponent(r.coin)}"><span class="mn">${M.logo(r.coin, r.sym)}<span>${esc(r.sym)}</span></span><small>${h.ex ? esc(h.ex.city) : h.kind === 'crypto' ? 'Everywhere' : 'Pre-IPO'}</small><em class="${r.fund >= 0 ? 'up' : 'dn'}">${(yr(r.fund) * 100).toFixed(1)}%/yr</em></a>`; };
    const P = L.filter(r => r.fund > 0).sort((a, b) => b.fund - a.fund).slice(0, 6), N = L.filter(r => r.fund < 0).sort((a, b) => a.fund - b.fund).slice(0, 6);
    $('#fdP').innerHTML = P.length ? P.map(row).join('') : '<div class="empty" style="margin:12px">No market charges longs right now.</div>';
    $('#fdN').innerHTML = N.length ? N.map(row).join('') : '<div class="empty" style="margin:12px">No market charges shorts right now.</div>';
  }
  setInterval(() => { if (document.hidden) return; const n = NOW(), nx = Math.ceil((n + 1) / 3600e3) * 3600e3, s = Math.floor((nx - n) / 1000); $('#fdT').textContent = two2(Math.floor(s / 60)) + ':' + two2(s % 60); }, 1000);
  const two2 = v => String(v).padStart(2, '0');

  // ---------------- 01 around the world in twelve bells: a pinned scroll journey round the live Earth
  const TOUR = ['ASX', 'TSE', 'KRX', 'SSE', 'HKEX', 'NSE', 'JSE', 'XETRA', 'LSE', 'B3', 'TSX', 'NYSE'].map(k => W.BYK[k]);
  const clampLat = v => Math.max(-18, Math.min(48, v));
  const TE = E; let TI = -1;
  $('#tdots').innerHTML = TOUR.map((e, i) => `<button type="button" data-i="${i}"><span>${esc(e.city.toUpperCase())}</span><i></i></button>`).join('');
  $$('#tdots button').forEach(b => b.addEventListener('click', () => { const t = $('#top'), i = +b.dataset.i, H = innerHeight, span = t.offsetHeight - H, a = 1.3 * H; scrollTo({ top: t.offsetTop + a + (span - a) * (i / (TOUR.length - 1)), behavior: RM ? 'auto' : 'smooth' }); }));
  function tourCard(i) {
    const e = TOUR[i], s = ST[e.k], ms = ROWS.filter(r => { const h = W.home(r); return h.ex === e && (h.kind === 'exchange' || h.kind === 'hub'); }).slice(0, 5);
    $('#tcard').innerHTML = `<div class="tcc"><div class="no">${String(i + 1).padStart(2, '0')} / 12 · ${esc(e.k)}</div><h3>${esc(e.city)}</h3><div class="xn">${esc(e.name)}</div>
      <div class="tk2" id="tclk"></div><div class="tsl"><span class="pill ${pcls(s)}" id="tpl">${tag(s)}</span><span id="tnx"></span></div><div class="tlv mono" id="tlv"></div>
      <div class="tml">${ms.length ? ms.map(r => `<a class="tmr" href="/app?m=${encodeURIComponent(r.coin)}" data-c="${esc(r.coin)}"><span class="mn">${M.logo(r.coin, r.sym)}<span>${esc(W.nameOf(r))}</span></span><span class="p">${M.px(MID[r.coin] || r.px)}</span><span class="c ${M.cls(r.ch)}">${M.pct(r.ch)}</span></a>`).join('') : `<div class="tnm">${ROWS.length ? 'No Hyperliquid market follows ' + esc(e.name) + ' yet. Its doors still open and close on this clock.' : 'Loading its markets…'}</div>`}</div></div>`;
    if (!s.open && !s.lunch && s.bell) ms.forEach(r => { if (W.home(r).kind !== 'exchange') return; W.bellPath(r.coin, s.bell).then(v => { const el = $(`#tcard .tmr[data-c="${CSS.escape(r.coin)}"]`); if (v && el) { el.dataset.bell = v.px; tourTick(); } }).catch(() => { }); });
    tourTick();
  }
  function tourTick() { if (TI < 0) return; const e = TOUR[TI], p = W.parts(e.tz, NOW()), s = ST[e.k], c = $('#tclk'); if (!c) return;
    c.innerHTML = `${two2(p.h)}:${two2(p.mi)}<small>:${two2(p.s)}</small>`; const pl = $('#tpl'); pl.textContent = tag(s); pl.className = 'pill ' + pcls(s); $('#tnx').textContent = s.until ? stLine(s) : '';
    $$('#tcard .tmr').forEach(r => { const v = MID[r.dataset.c]; if (v) M.roll(r.querySelector('.p'), M.px(v)); const b = +r.dataset.bell; if (b > 0 && v) { const mv = v / b - 1, c = r.querySelector('.c'); c.className = 'c ' + M.cls(mv); c.innerHTML = `${M.pct(mv)}<small>since bell</small>`; } });
    const ct = (CITYT[e.k] || []).filter(x => NOW() - x < 60000); CITYT[e.k] = ct; const lv = $('#tlv'); if (lv) lv.innerHTML = ROWS.some(r => W.home(r).ex === e) ? `<i></i>${ct.length} trade${ct.length === 1 ? '' : 's'} in ${esc(e.city)}'s markets in the last minute` : '';
    $$('#tdots button').forEach((b, j) => b.classList.toggle('o', ST[TOUR[j].k].open)); }
  const ease = u => u * u * (3 - 2 * u), lerp = (a, b, u) => a + (b - a) * u;
  let PH = -1, PX = 0, PY = 0;
  if (!RM && matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { if (scrollY > innerHeight) return; PX = e.clientX / innerWidth - .5; PY = e.clientY / innerHeight - .5; onScroll(); }, { passive: true });
  function tourScroll() {
    const t = $('#top'), H = innerHeight, Wd = innerWidth, span = t.offsetHeight - H, y = Math.max(0, -t.getBoundingClientRect().top), a = 1.3 * H;
    // phase one: the hero holds, then hands its globe over to the tour
    const u = ease(Math.max(0, Math.min(1, (y - .3 * H) / (a - .3 * H)))), g = { w: Wd, h: H }, f0 = heroFit(g), f1 = tourFit(g), st = $('.jst');
    const pk = 1 - u; if (E) E.place(lerp(f0.cx, f1.cx, u) + PX * 16 * pk, lerp(f0.cy, f1.cy, u) + PY * 10 * pk, lerp(f0.R, f1.R, u));
    const hc = $('#hc'); hc.style.opacity = Math.max(0, 1 - u * 1.8).toFixed(3); hc.style.transform = `translate(${(-PX * 10 * pk).toFixed(1)}px, ${(-70 * u - PY * 6 * pk).toFixed(1)}px)`; hc.style.visibility = u > .6 ? 'hidden' : 'visible';
    const tu = Math.max(0, Math.min(1, (u - .55) / .45)); ['#tcw', '#tdots', '#tpr'].forEach(q => { $(q).style.opacity = tu.toFixed(3); }); st.classList.toggle('tour', tu > .5);
    if (u <= 0) { if (PH !== 0) { PH = 0; if (E) { E.free(); E.spin(1.1); E.focus(null); } TI = -1; } return; }
    if (PH !== 1) { PH = 1; if (E) E.spin(0); }
    const p = Math.max(0, Math.min(1, (y - a) / (span - a))); $('#tbar').style.transform = `scaleX(${p})`;
    const f = p * (TOUR.length - 1), i0 = Math.min(TOUR.length - 2, Math.floor(f)), fu = f - i0, k = fu < .3 ? 0 : fu > .7 ? 1 : (fu - .3) / .4, sm = k * k * (3 - 2 * k), e0 = TOUR[i0], e1 = TOUR[i0 + 1];
    const dl = ((e1.lon - e0.lon + 540) % 360) - 180; if (TE) TE.aim(clampLat(e0.lat + (e1.lat - e0.lat) * sm), e0.lon + dl * sm);
    const ci = y < a ? 0 : sm < .5 ? i0 : i0 + 1; if (ci !== TI) { TI = ci; tourCard(TI); if (TE) TE.focus(TOUR[TI].k); $$('#tdots button').forEach((b, j) => b.classList.toggle('on', j === TI)); }
  }
  setInterval(() => { if (!document.hidden) tourTick(); }, 1000);
  // ---------------- 03 twenty-four hours: a pinned sideways scroll through your day
  const LD = window.LAND, MINI = []; if (LD) LD.rows.forEach((hx, r) => { if (r % 2) return; const la = LD.lat0 - r * LD.step, n = LD.n[r]; for (let c = 0; c < n; c += 2) if ((c >> 2) < hx.length && parseInt(hx[c >> 2], 16) & (8 >> (c & 3))) { const lo = -180 + (c + .5) * 360 / n; MINI.push([la, lo, W.vec(la, lo)]); } });
  function drawMini(cv, t) {
    const dpr = Math.min(devicePixelRatio || 1, 1.5), w = cv.clientWidth || 268, h = cv.clientHeight || 120; cv.width = w * dpr; cv.height = h * dpr; const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sv = W.sun(t), sc = Math.max(w / 360, h / 136), pj = (la, lo) => [(w - 360 * sc) / 2 + (lo + 180) * sc, h / 2 + (10 - la) * sc];
    MINI.forEach(([la, lo, v]) => { const d = v[0] * sv.v[0] + v[1] * sv.v[1] + v[2] * sv.v[2], [px, py] = pj(la, lo); x.fillStyle = d > .05 ? 'rgba(126,160,230,.75)' : d > -.08 ? 'rgba(226,140,110,.6)' : 'rgba(84,98,134,.42)'; x.fillRect(px, py, 1.4, 1.4); });
    EXO.forEach(e => { const [px, py] = pj(e.lat, e.lon), on = W.sessions(e, t, 1, 1).some(s => s.a <= t && t < s.b); x.fillStyle = on ? '#45e6a0' : 'rgba(233,238,246,.45)'; x.beginPath(); x.arc(px, py, on ? 2.8 : 1.8, 0, 7); x.fill(); });
    const [sx, sy] = pj(sv.lat, sv.lon); x.fillStyle = '#ffd59a'; x.beginPath(); x.arc(sx, sy, 3.2, 0, 7); x.fill();
  }
  function hours24() {
    const n = NOW(), d0 = new Date(n); d0.setHours(0, 0, 0, 0); const base = d0.getTime(), nowH = new Date(n).getHours(), C = [];
    for (let h = 0; h < 24; h++) { const t = base + h * 3600e3 + 30 * 60e3, open = EXO.filter(e => W.sessions(e, t, 1, 1).some(s => s.a <= t && t < s.b));
      const nm = ROWS.filter(r => { const hh = W.home(r); return hh.kind === 'exchange' && open.includes(hh.ex); }).length;
      C.push(`<div class="hc3${h === nowH ? ' now' : ''}" data-t="${t}"><div class="hh"><b>${two2(h)}:00</b><span>${h === nowH ? 'NOW' : 'YOUR TIME'}</span></div><canvas></canvas>
        <div class="ho"><b>${open.length}</b> of 12 exchanges open${ROWS.length ? ` · <b>${nm}</b> markets at home` : ''}</div><div class="hcs">${open.length ? open.map(e => `<i>${esc(e.city)}</i>`).join('') : '<em>Every exchange closed. Every market still trading.</em>'}</div></div>`); }
    $('#htr').innerHTML = C.join(''); $$('#htr canvas').forEach(cv => drawMini(cv, +cv.parentElement.dataset.t));
  }
  function h24Scroll() { const s = $('#h24'), span = s.offsetHeight - innerHeight, p = Math.max(0, Math.min(1, -s.getBoundingClientRect().top / span)), tr = $('#htr'), max = Math.max(0, tr.scrollWidth - innerWidth);
    tr.style.transform = `translate3d(${(-p * max).toFixed(1)}px,0,0)`; $('#hbar').style.transform = `scaleX(${p})`; }
  // ---------------- the kinetic lines
  function kinScroll() { const s = $('#kin'), span = s.offsetHeight - innerHeight, p = Math.max(0, Math.min(1, -s.getBoundingClientRect().top / span)), k = Math.min(4, Math.floor(p * 5.4));
    $$('#kin .kl').forEach((l, i) => { l.classList.toggle('on', i === k); l.classList.toggle('past', i < k); }); }
  let sq2 = false; const onScroll = () => { if (sq2) return; sq2 = true; requestAnimationFrame(() => { sq2 = false; tourScroll(); h24Scroll(); kinScroll(); }); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); hours24(); onScroll();
  // ---------------- boot
  async function boot() {
    if (!(await load())) { const msg = '<div class="empty">Can\'t reach Hyperliquid right now. Trying again in a few seconds…</div>'; $('#bb').innerHTML = msg; $('#tp').innerHTML = msg; cityCards(); setTimeout(boot, 8000); return; }
    cityCards(); counts(); miniHeat(); funding(); hours24(); if (TI >= 0) tourCard(TI); feed(); bells(); mids(); setInterval(mids, 5000); setInterval(() => { bells(); }, 10 * 60e3); setInterval(async () => { if (document.hidden) return; if (await load()) { funding(); } }, 60000);
  }
  boot();
})();
