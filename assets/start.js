// world start: the live Earth under the wordmark, one true sentence at a time on top, two doors at the bottom.
// Trades rise off the cities whose markets they hit. Every number is read from a clock, the sun or Hyperliquid.
(() => {
  const { $, esc } = M, RM = M.RM, NOW = () => Date.now();
  const st = $('#st'), pl = $('#pl'), mob = () => innerWidth <= 760;
  const ST = {}; const restate = () => { const n = NOW(); W.EX.forEach(e => { ST[e.k] = W.state(e, n); }); }; restate(); setInterval(restate, 5000);
  // the planet: centred under the wordmark (on phones it fills the space between the words and the buttons)
  function layout(g) {
    const s = st.getBoundingClientRect(); let cx, cy, R;
    if (mob()) { const r = pl.getBoundingClientRect(); R = Math.max(90, Math.min(r.width * .5, r.height * .5) * .98); cx = g.w / 2; cy = r.top - s.top + r.height / 2; }
    else { R = Math.min(g.w * .25, g.h * .35); cx = g.w / 2; cy = g.h * .47; }
    st.style.setProperty('--cy', cy + 'px'); return { cx, cy, R };
  }
  const sun0 = W.sun();
  const E = Earth($('#earth'), $('#earthFx'), { lat: 21, lon: sun0.lon + 128, spin: 1.1, labels: false, fit: layout });
  if (!E) st.classList.add('nogl');
  function nogl() { if (E) return; const s = st.getBoundingClientRect(), f = layout({ w: s.width, h: mob() ? s.height : innerHeight }); if (!mob()) Object.assign(pl.style, { left: f.cx - f.R + 'px', top: f.cy - f.R + 'px', width: f.R * 2 + 'px', height: f.R * 2 + 'px' }); }
  addEventListener('resize', nogl);
  // ---- data: markets and the live tape
  let ROWS = [], BY = {}; const TW = [];
  async function load() { try { ROWS = await M.markets(); BY = Object.fromEntries(ROWS.map(r => [r.coin, r])); $('#wire').classList.remove('off'); $('#wl').textContent = 'LIVE'; return true; }
    catch (e) { $('#wire').classList.add('off'); $('#wl').textContent = 'OFFLINE'; return false; } }
  function onTrade(coin, list, snap) {
    const r = BY[coin]; if (!r || !Array.isArray(list) || snap) return;
    list.forEach(t => { const n = (+t.px) * (+t.sz); if (!(n > 0)) return; TW.push(NOW()); const h = W.home(r), k = Math.max(0, Math.min(1, Math.log10(n / 1000) / 3));
      if (!E) return; if (h.ex) E.pulse(h.ex.v, k, t.side, n >= 50000 ? `${r.sym} ${M.usd(n)}` : ''); else if (n >= 8000) E.meteor(k, t.side); });
    while (TW.length && NOW() - TW[0] > 60000) TW.shift();
  }
  function feed() {
    const pick = new Set(['BTC', 'ETH', 'SOL', 'HYPE']);
    W.EX.forEach(e => ROWS.filter(r => W.home(r).ex === e).slice(0, 2).forEach(r => pick.add(r.coin)));
    ROWS.filter(r => r.cat !== 'Crypto').slice(0, 8).forEach(r => pick.add(r.coin));
    [...pick].filter(c => BY[c]).slice(0, 30).forEach(coin => { let first = true; M.ws.sub({ type: 'trades', coin }, d => { onTrade(coin, Array.isArray(d) ? d : d && d.data, first); first = false; }); });
  }
  // ---- the wire: one true sentence at a time
  function lines() {
    const n = NOW(), sv = W.sun(n), out = [], ev = [];
    W.EX.forEach(e => W.sessions(e, n, 0, 3).forEach((s, i, arr) => { const pv = arr[i - 1], lu = pv && !pv.last && s.a - pv.b < 4 * 3600e3;
      if (s.a > n) ev.push({ t: s.a, e, w: lu ? 'is back from lunch' : 'opens' }); if (s.b > n) ev.push({ t: s.b, e, w: s.last ? 'closes' : 'breaks for lunch' }); }));
    ev.sort((a, b) => a.t - b.t);
    if (ev[0]) out.push(`Next bell: <b>${esc(ev[0].e.city)}</b> ${ev[0].w} in <b>${W.dur(ev[0].t - n)}</b>.`);
    const open = W.EX.filter(e => ST[e.k].open), lunch = W.EX.filter(e => ST[e.k].lunch);
    out.push(open.length ? `Open right now: <b>${open.map(e => esc(e.city)).join(', ')}</b>.` : 'Every exchange on the list is closed right now. <b>Every market here is still trading.</b>');
    if (lunch.length) out.push(`<b>${esc(lunch[0].city)}</b> is at lunch. Back in ${W.dur(ST[lunch[0].k].until - n)}.`);
    const dark = W.EX.filter(e => W.daylight(e, sv) < -.03).length; out.push(`<b>${dark} of 12</b> exchange cities are in darkness right now.`);
    const hi = [...W.EX].sort((a, b) => W.daylight(b, sv) - W.daylight(a, sv))[0]; if (W.daylight(hi, sv) > 0) out.push(`Of the twelve, the sun is highest over <b>${esc(hi.city)}</b>. It's ${W.hhmm(W.parts(hi.tz, n))} there.`);
    if (ROWS.length) {
      const shut = ROWS.filter(r => { const h = W.home(r); return h.kind === 'exchange' && !ST[h.ex.k].open; }).length;
      out.push(`<b>${ROWS.length}</b> markets live on Hyperliquid. <b>${shut}</b> are trading while their home exchange is shut.`);
      const mv = ROWS.filter(r => r.cat !== 'Crypto' && r.vol > 2e5 && isFinite(r.ch)).sort((a, b) => Math.abs(b.ch) - Math.abs(a.ch))[0];
      if (mv) { const h = W.home(mv); out.push(`<b>${esc(W.nameOf(mv))}</b> <span class="${M.cls(mv.ch)}">${M.pct(mv.ch)}</span> in 24 hours${h.ex ? `, and ${esc(h.ex.city)} is ${ST[h.ex.k].open ? 'open' : 'closed'}` : ''}.`); }
    }
    const nx = Math.ceil((n + 1) / 3600e3) * 3600e3; out.push(`Funding settles in <b>${W.dur(nx - n)}</b>. On the hour, every hour, weekends too.`);
    const tn = TW.filter(t => n - t < 60000).length; if (tn >= 20) out.push(`<b>${tn.toLocaleString('en-US')}</b> trades in the last minute, from every time zone.`);
    const wd = new Date(n).getUTCDay(); if (wd === 0 || wd === 6) out.push('It\'s the weekend. Every exchange is shut. <b>Every market here is open.</b>');
    return out;
  }
  let WI = 0; const wt = $('#wt');
  function wire() { const L = lines(); if (!L.length) return; const s = L[WI++ % L.length];
    if (RM) { wt.innerHTML = s; return; } wt.style.transition = 'opacity .28s, transform .28s'; wt.style.opacity = 0; wt.style.transform = 'translateY(-6px)';
    setTimeout(() => { wt.innerHTML = s; wt.style.transition = 'none'; wt.style.transform = 'translateY(6px)'; requestAnimationFrame(() => { wt.style.transition = 'opacity .32s, transform .32s'; wt.style.opacity = 1; wt.style.transform = 'none'; }); }, 290); }
  setTimeout(() => { wire(); setInterval(() => { if (!document.hidden) wire(); }, 4600); }, 2100);
  async function boot() { if (await load()) feed(); else setTimeout(boot, 15000); }
  nogl(); boot();
})();
