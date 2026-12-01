// world terminal · Home city: where the current market lives, that city's clock and doors, today's sessions, the day
// and night on a live map, and the move since the closing bell (or since the opening bell while it's open).
(() => {
  const { $, esc } = M, NOW = () => Date.now(), two = v => String(v).padStart(2, '0');
  const box = $('#hcty'); if (!box || !window.W) return;
  const L = window.LAND, DOTS = [];
  if (L) L.rows.forEach((hx, r) => { if (r % 2) return; const la = L.lat0 - r * L.step, n = L.n[r]; for (let c = 0; c < n; c += 2) if ((c >> 2) < hx.length && parseInt(hx[c >> 2], 16) & (8 >> (c & 3))) { const lo = -180 + (c + .5) * 360 / n; DOTS.push([la, lo, W.vec(la, lo)]); } });
  let COIN = null, ROW = null, BELL = null, ROWS = [];
  const coin = () => new URLSearchParams(location.search).get('m') || 'BTC';
  const myHM = t => { const d = new Date(t); return two(d.getHours()) + ':' + two(d.getMinutes()); };
  function render() {
    const r = ROW; if (!r) { box.innerHTML = '<div class="empty">Loading…</div>'; return; }
    const h = W.home(r), e = h.ex;
    if (!e) { box.innerHTML = `<div class="hcg"><div class="hcm"><canvas id="hcm"></canvas></div><div class="hci"><div class="hck mono">${h.kind === 'private' ? 'PRE-IPO' : 'EVERYWHERE'}</div>
      <h3>${h.kind === 'private' ? 'No exchange yet' : 'No city. No bell.'}</h3><p>${h.kind === 'private' ? esc(W.nameOf(r)) + ' is a private company: no home exchange and no hours. On Hyperliquid it trades all day, every day.' : esc(W.nameOf(r)) + ' has never had an opening bell. It trades on Hyperliquid around the clock, in every time zone at once.'}</p>
      <div class="hco mono" id="hco"></div></div></div>`; tick(); return; }
    const loc = e.S.map(([a, b]) => `${two(Math.floor(a / 60))}:${two(a % 60)}–${two(Math.floor(b / 60))}:${two(b % 60)}`).join(', ');
    box.innerHTML = `<div class="hcg"><div class="hcm"><canvas id="hcm"></canvas></div>
      <div class="hci"><div class="hck mono">${h.kind === 'hub' ? 'BENCHMARK PRICED IN' : 'FOLLOWS'} · ${esc(e.k)}</div><h3>${esc(e.city)}</h3><div class="hcx">${esc(e.name)}</div>
        <div class="hclk mono" id="hclk"></div><div class="hcs mono"><span class="pill" id="hpill"></span><span id="hnx"></span></div>
        <div class="hdb"><i class="dl" id="hdl"></i><span id="hbars"></span><i class="nw" id="hnw"></i></div>
        <div class="hcf mono"><span>Local ${loc}</span><span id="hyou"></span></div></div>
      <div class="hcb"><div class="hck mono" id="hbk">${h.kind === 'hub' ? 'TRADES ALMOST AROUND THE CLOCK' : 'SINCE THE BELL'}</div><div class="hmv mono" id="hmv">${h.kind === 'hub' ? '—' : '…'}</div><div class="hbs mono" id="hbs"></div><div class="hsp" id="hsp"></div></div></div>`;
    tick(); bell();
  }
  async function bell() {
    const r = ROW, h = W.home(r); if (!r || h.kind !== 'exchange') return; const s = W.state(h.ex), n = NOW();
    let t = null, lab = ''; if (!s.open && !s.lunch && s.bell) { t = s.bell; lab = 'since the closing bell'; } else { const cur = W.sessions(h.ex, n, 1, 0).filter(x => x.a <= n).pop(); if (cur) { t = cur.a; lab = s.open ? 'since the opening bell' : 'since this morning\'s open'; } }
    if (!t) return; try { const v = await W.bellPath(r.coin, t, true); if (!v || ROW !== r) return; BELL = { px: v.px, path: v.path, t, lab }; paintBell(); } catch (e) { }
  }
  function paintBell() { if (!BELL || !ROW) return; const now = ROW.px, mv = now / BELL.px - 1, el = $('#hmv'); if (!el) return;
    el.innerHTML = `<span class="${M.cls(mv)}">${M.pct(mv)}</span>`; $('#hbk').textContent = BELL.lab.toUpperCase();
    $('#hbs').textContent = `${M.px(BELL.px)} → ${M.px(now)} · ${W.ago(NOW() - BELL.t)}`; $('#hsp').innerHTML = M.spark([...(BELL.path || []), now], 320, 80, mv >= 0); }
  function map() {
    const cv = $('#hcm'); if (!cv) return; const w = cv.clientWidth, hh = cv.clientHeight; if (!w) return; const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = w * dpr; cv.height = hh * dpr;
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); const sv = W.sun(), sc = Math.min(w / 360, hh / 136), pj = (la, lo) => [(w - 360 * sc) / 2 + (lo + 180) * sc, hh / 2 + (10 - la) * sc];
    DOTS.forEach(([la, lo, v]) => { const d = v[0] * sv.v[0] + v[1] * sv.v[1] + v[2] * sv.v[2], [px, py] = pj(la, lo); x.fillStyle = d > .05 ? 'rgba(126,160,230,.7)' : d > -.08 ? 'rgba(226,140,110,.55)' : 'rgba(84,98,134,.4)'; x.fillRect(px, py, 1.5, 1.5); });
    const h = ROW ? W.home(ROW) : { ex: null }, t = performance.now();
    W.EX.forEach(e => { const [px, py] = pj(e.lat, e.lon), s = W.state(e), me = h.ex === e; x.fillStyle = s.open ? '#45e6a0' : s.lunch ? '#ffb066' : 'rgba(233,238,246,.55)'; x.beginPath(); x.arc(px, py, me ? 4 : 2.2, 0, 7); x.fill();
      if (me) { [0, .5].forEach(o => { const k = ((t / 1600 + o) % 1); x.strokeStyle = `rgba(255,213,154,${(1 - k) * .9})`; x.lineWidth = 1.4; x.beginPath(); x.arc(px, py, 5 + k * 20, 0, 7); x.stroke(); });
        x.font = '600 11px Inter, sans-serif'; x.fillStyle = '#eef2f6'; x.fillText(e.city.toUpperCase(), px + 9, py - 6); } });
    const [sx, sy] = pj(sv.lat, sv.lon); x.fillStyle = '#ffd59a'; x.beginPath(); x.arc(sx, sy, 4, 0, 7); x.fill();
  }
  function tick() {
    const r = ROW; if (!r) return; const h = W.home(r), e = h.ex, n = NOW();
    if (!e) { const o = $('#hco'); if (o) o.innerHTML = W.EX.map(x => { const s = W.state(x, n); return `<span><i class="${s.open ? 'o' : s.lunch ? 'l' : ''}"></i>${esc(x.city)}</span>`; }).join(''); return; }
    const p = W.parts(e.tz, n), s = W.state(e, n), c = $('#hclk'); if (!c) return;
    c.innerHTML = `${two(p.h)}:${two(p.mi)}<small>:${two(p.s)}</small>`; const pl = $('#hpill'); pl.textContent = s.open ? 'OPEN' : s.lunch ? 'LUNCH' : 'CLOSED'; pl.className = 'pill ' + (s.open ? 'o' : s.lunch ? 'l' : '');
    $('#hnx').textContent = s.until ? (s.open ? 'closes in ' : s.lunch ? 'reopens in ' : 'opens in ') + W.dur(s.until - n) : '';
    const base = Date.UTC(p.y, p.mo - 1, p.d) - (Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) - Math.floor(n / 1000) * 1000), st = [];
    if (!box.dataset.g || n - +box.dataset.g > 60000 || box.dataset.gc !== r.coin) { box.dataset.g = n; box.dataset.gc = r.coin;
      for (let i = 0; i <= 48; i++) { const t = base + i * 1800e3, d = W.daylight(e, W.sun(t)); st.push(`${d > .08 ? '#22345c' : d > -.06 ? '#3a2c35' : '#0a1020'} ${(i / 48 * 100).toFixed(1)}%`); }
      $('#hdl').style.background = `linear-gradient(90deg, ${st.join(',')})`; const ss = W.sessions(e, n, 0, 0);
      $('#hbars').innerHTML = ss.map(b => `<i class="ss" style="left:${((b.a - base) / 864e5 * 100).toFixed(2)}%;width:${((b.b - b.a) / 864e5 * 100).toFixed(2)}%"></i>`).join('');
      $('#hyou').textContent = 'Your time ' + (ss.map(b => myHM(b.a) + '–' + myHM(b.b)).join(', ') || 'closed today'); }
    $('#hnw').style.left = ((p.h * 60 + p.mi) / 1440 * 100).toFixed(2) + '%';
  }
  async function sync() {
    const c = coin(); if (c !== COIN) { COIN = c; BELL = null; try { ROWS = await M.markets(); } catch (e) { } ROW = ROWS.find(r => r.coin === c) || null; render(); map(); }
  }
  setInterval(sync, 600); sync();
  setInterval(() => { if (document.hidden || box.closest('[hidden]')) return; tick(); }, 1000);
  setInterval(async () => { if (document.hidden || box.closest('[hidden]')) return; try { const m = await M.mids(); if (ROW && m[ROW.coin]) { ROW = { ...ROW, px: +m[ROW.coin] }; paintBell(); } } catch (e) { } map(); }, 5000);
  document.addEventListener('click', e => { const b = e.target.closest('#bpt button[data-v="home"]'); if (b) setTimeout(() => { map(); tick(); paintBell(); }, 30); });
  addEventListener('resize', map);
})();
