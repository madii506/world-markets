// world · Night shift: every stock and index ranked by its move since its home exchange closed (and since the open for
// the cities that are open), with the path since the bell from Hyperliquid's 30-minute candles.
(() => {
  const { $, $$, esc } = M, NOW = () => Date.now();
  let ROWS = [], MID = {}, NIGHT = new Map(), DAY = new Map(), FILTER = 'all', SORT = 'abs';
  const ST = {}; const restate = () => { const n = NOW(); W.EX.forEach(e => { ST[e.k] = W.state(e, n); }); }; restate(); setInterval(restate, 10000);
  const wk = () => { const d = new Date().getUTCDay(); return d === 0 || d === 6; };
  $('#nwhen').textContent = wk() ? 'Weekend · since Friday\'s close' : 'Live';
  if (wk()) $('#nlede').textContent = 'It\'s the weekend. Every stock exchange on the list is shut until Monday, and every one of their markets is still trading on Hyperliquid. This is each move since Friday\'s closing bell.';
  function openStart(e, n) { const s = W.sessions(e, n, 1, 0).find(x => x.a <= n && n < x.b); return s ? s.a : null; }
  function card(b, i, kind) {
    return `<a class="nr" href="/app?m=${encodeURIComponent(b.r.coin)}" data-c="${esc(b.r.coin)}" style="animation-delay:${Math.min(i, 14) * .04}s">
      <div class="mn">${M.logo(b.r.coin, b.r.sym)}<div><b>${esc(W.nameOf(b.r))}</b><small>${esc(b.ex.city)} · ${esc(b.r.sym)}</small></div></div>
      <div class="tm"><b data-k="a"></b><span data-k="b"></span></div>
      <div class="pp"><b>${M.px(b.px)}</b> → <b data-k="now"></b></div>
      <div class="mvw"><div class="bar"><i data-k="bar"></i></div><span class="mv" data-k="mv"></span></div><span data-k="sp"></span></a>`;
  }
  function render(box, map, kind) {
    const el = $(box); if (!map.size) return;
    let L = [...map.values()].map(b => ({ ...b, now: MID[b.r.coin] || b.r.px })).map(b => ({ ...b, mv: b.now / b.px - 1 }));
    if (kind === 'night' && FILTER !== 'all') L = L.filter(b => b.ex.k === FILTER);
    L.sort(kind === 'day' ? (x, y) => Math.abs(y.mv) - Math.abs(x.mv) : SORT === 'up' ? (x, y) => y.mv - x.mv : SORT === 'dn' ? (x, y) => x.mv - y.mv : SORT === 'vol' ? (x, y) => y.r.vol - x.r.vol : (x, y) => Math.abs(y.mv) - Math.abs(x.mv));
    const key = L.map(b => b.r.coin).join();
    if (el.dataset.key !== key) { el.dataset.key = key; el.innerHTML = L.length ? L.map((b, i) => card(b, i, kind)).join('') : '<div class="empty">No market from this city right now.</div>'; }
    const mx = Math.max(.01, ...L.map(b => Math.abs(b.mv))), n = NOW();
    L.forEach(b => { const row = el.querySelector(`.nr[data-c="${CSS.escape(b.r.coin)}"]`); if (!row) return; const q = k => row.querySelector(`[data-k="${k}"]`), s = ST[b.ex.k];
      if (kind === 'night') { q('a').textContent = 'closed ' + W.ago(n - b.t); q('b').textContent = s.until ? 'opens in ' + W.dur(s.until - n) : ''; }
      else { q('a').textContent = 'opened ' + W.ago(n - b.t); q('b').textContent = s.until ? 'closes in ' + W.dur(s.until - n) : ''; }
      M.roll(q('now'), M.px(b.now)); const mv = q('mv'); mv.textContent = M.pct(b.mv); mv.className = 'mv ' + M.cls(b.mv);
      const bar = q('bar'); bar.className = b.mv >= 0 ? 'up' : 'dn'; requestAnimationFrame(() => { bar.style.width = (Math.abs(b.mv) / mx * 48).toFixed(2) + '%'; });
      q('sp').innerHTML = M.spark([...(b.path || []), b.now], 130, 34, b.mv >= 0); });
    if (kind === 'night') { summary(L); if (!render.sw || Date.now() - render.sw > 4000) { render.sw = Date.now(); swarm(); } }
  }
  // the swarm: every closed market's logo, placed by its move since the bell, stacked where they crowd
  function swarm() {
    const box = $('#swarm'); if (!box) return; const L = [...NIGHT.values()].map(b => ({ ...b, now: MID[b.r.coin] || b.r.px })).map(b => ({ ...b, mv: b.now / b.px - 1 })); if (!L.length) return;
    const W2 = box.clientWidth, H2 = box.clientHeight, mx = Math.max(.005, ...L.map(b => Math.abs(b.mv))) * 1.15, cx = W2 / 2, half = W2 / 2 - 40, cy = (H2 - 24) / 2, D = 38, placed = [];
    $('#sxL').textContent = M.pct(-mx); $('#sxR').textContent = M.pct(mx);
    L.sort((a, b) => Math.abs(a.mv) - Math.abs(b.mv)).forEach(b => { const x = cx + (b.mv / mx) * half; let y = cy, k = 0;
      while (placed.some(([px, py]) => Math.hypot(px - x, py - y) < D) && k < 40) { k++; y = cy + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (D * .55); }
      placed.push([x, y]); let el = box.querySelector(`a[data-c="${CSS.escape(b.r.coin)}"]`);
      if (!el) { el = document.createElement('a'); el.dataset.c = b.r.coin; el.href = '/app?m=' + encodeURIComponent(b.r.coin); el.innerHTML = M.logo(b.r.coin, b.r.sym) + `<em></em>`; box.append(el); }
      el.className = b.mv >= 0 ? 'up' : 'dn'; el.querySelector('em').textContent = `${W.nameOf(b.r)} · ${b.ex.city} · ${M.pct(b.mv)}`;
      requestAnimationFrame(() => { el.style.transform = `translate(${(x - W2 / 2).toFixed(1)}px, ${(y - H2 / 2).toFixed(1)}px)`; }); });
  }
  addEventListener('resize', () => swarm());
  function summary(L0) {
    const L = [...NIGHT.values()].map(b => ({ ...b, now: MID[b.r.coin] || b.r.px })).map(b => ({ ...b, mv: b.now / b.px - 1 }));
    $('#sN').textContent = L.length; const ex = new Set(L.map(b => b.ex.city)); $('#sN2').textContent = ex.size ? 'from ' + [...ex].join(', ') : 'markets whose exchange is closed';
    const big = L.slice().sort((x, y) => Math.abs(y.mv) - Math.abs(x.mv))[0];
    if (big) { $('#sB').innerHTML = `<em class="${M.cls(big.mv)}">${M.pct(big.mv)}</em>`; $('#sB2').textContent = `${W.nameOf(big.r)} · ${big.ex.city}`; }
    const up = L.filter(b => b.mv > 0).length; $('#sU').textContent = L.length ? `${up} up · ${L.length - up} down` : '—'; $('#sU2').textContent = L.length ? `${Math.round(up / L.length * 100)}% of closed markets are higher` : '—';
  }
  function nextBell() {
    const n = NOW(), nx = W.EX.filter(e => !ST[e.k].open && ST[e.k].until).sort((x, y) => ST[x.k].until - ST[y.k].until)[0];
    if (nx) { $('#sX').textContent = W.dur(ST[nx.k].until - n); $('#sX2').textContent = `${nx.city} · ${nx.name}`; }
  }
  setInterval(() => { nextBell(); render('#nb', NIGHT, 'night'); render('#db', DAY, 'day'); }, 1000);
  function chips() {
    const cs = [...new Set([...NIGHT.values()].map(b => b.ex.k))];
    $('#fc').innerHTML = `<button class="chip on" type="button" data-f="all">All cities</button>` + cs.map(k => `<button class="chip" type="button" data-f="${k}"><i></i>${esc(W.BYK[k].city)}</button>`).join('');
    $$('#fc .chip').forEach(c => c.addEventListener('click', () => { FILTER = c.dataset.f; $$('#fc .chip').forEach(x => x.classList.toggle('on', x === c)); render('#nb', NIGHT, 'night'); }));
  }
  $$('#sort button').forEach(b => b.addEventListener('click', () => { SORT = b.dataset.s; $$('#sort button').forEach(x => x.classList.toggle('on', x === b)); render('#nb', NIGHT, 'night'); }));
  async function load() {
    const n = NOW(), night = [], day = [];
    ROWS.forEach(r => { const h = W.home(r); if (h.kind !== 'exchange') return; const s = ST[h.ex.k];
      if (!s.open && !s.lunch && s.bell) night.push({ r, ex: h.ex, t: s.bell }); else if (s.open) { const a = openStart(h.ex, n); if (a) day.push({ r, ex: h.ex, t: a }); } });
    night.sort((a, b) => b.r.vol - a.r.vol); day.sort((a, b) => b.r.vol - a.r.vol);
    if (!night.length) $('#nb').innerHTML = '<div class="empty">Every home exchange is open right now, so no market is trading after hours. The count starts again at the next closing bell.</div>';
    if (!day.length) $('#db').innerHTML = '<div class="empty">No exchange with markets on Hyperliquid is open right now.</div>';
    let chipsDone = false;
    for (const b of night.slice(0, 60)) { try { const v = await W.bellPath(b.r.coin, b.t, true); if (v && v.px > 0) { NIGHT.set(b.r.coin, { ...b, px: v.px, path: v.path }); if (!chipsDone && NIGHT.size > 2) { chips(); chipsDone = true; } render('#nb', NIGHT, 'night'); } } catch (e) { } }
    if (!chipsDone) chips();
    for (const b of day.slice(0, 30)) { try { const v = await W.bellPath(b.r.coin, b.t, true); if (v && v.px > 0) { DAY.set(b.r.coin, { ...b, px: v.px, path: v.path }); render('#db', DAY, 'day'); } } catch (e) { } }
  }
  async function mids() { if (document.hidden) return; try { const m = await M.mids(); for (const k in m) { const v = +m[k]; if (v > 0) MID[k] = v; } } catch (e) { } }
  async function boot() {
    try { ROWS = await M.markets(); ROWS.forEach(r => { MID[r.coin] = r.px; }); } catch (e) { $('#nb').innerHTML = '<div class="empty">Can\'t reach Hyperliquid right now. Trying again in a few seconds…</div>'; setTimeout(boot, 8000); return; }
    nextBell(); load(); mids(); setInterval(mids, 5000);
  }
  boot();
})();
