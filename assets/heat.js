// world · Heatmap: every market, grouped by region and city, sized by volume or open interest, coloured by 24h move.
(() => {
  const { $, $$, esc } = M;
  function squarify(items, x, y, w, h) { const out = []; let rest = items;
    while (rest.length && w > 0 && h > 0) { const short2 = Math.min(w, h), total = rest.reduce((a, b) => a + b.v, 0), sc = w * h / total; let row = [], best = Infinity, sum = 0, i = 0;
      while (i < rest.length) { const a = rest[i].v * sc, s2 = sum + a, mxv = Math.max(a, ...row.map(q => q.v * sc)), mnv = Math.min(a, ...row.map(q => q.v * sc)), ratio = Math.max(short2 * short2 * mxv / (s2 * s2), s2 * s2 / (short2 * short2 * mnv));
        if (ratio > best) break; best = ratio; row.push(rest[i]); sum = s2; i++; }
      const side = sum / short2; let off = 0;
      for (const it of row) { const len = it.v * sc / side; out.push(w >= h ? { it, x, y: y + off, w: side, h: len } : { it, x: x + off, y, w: len, h: side }); off += len; }
      if (w >= h) { x += side; w -= side; } else { y += side; h -= side; } rest = rest.slice(row.length); }
    return out; }
  const REG = [['Americas', ['NYSE', 'TSX', 'B3']], ['Europe and Africa', ['LSE', 'XETRA', 'JSE']], ['Asia and Pacific', ['NSE', 'SSE', 'HKEX', 'KRX', 'TSE', 'ASX']]];
  let ROWS = [], BY = 'vol';
  const region = r => { const h = W.home(r); if (h.kind === 'crypto') return 'Everywhere · crypto'; if (h.kind === 'private') return 'Pre-IPO'; if (h.kind === 'always') return 'Always on'; const g = REG.find(([, ks]) => ks.includes(h.ex.k)); return g ? g[0] : 'Elsewhere'; };
  const tint = ch => { const k = Math.min(1, Math.abs(ch) / .06), a = (.16 + .66 * Math.sqrt(k)).toFixed(3); return ch >= 0 ? `rgba(28,170,112,${a})` : `rgba(218,70,88,${a})`; };
  function draw() {
    const box = $('#hm'), Wd = box.clientWidth, Ht = box.clientHeight; if (!Wd || !ROWS.length) return; box.innerHTML = '';
    const val = r => Math.pow(Math.max(1, BY === 'vol' ? r.vol : r.oi), .55), G = new Map();
    ROWS.forEach(r => { const g = region(r); if (!G.has(g)) G.set(g, []); G.get(g).push(r); });
    const groups = [...G.entries()].map(([g, rs]) => ({ g, rs: rs.sort((a, b) => val(b) - val(a)).slice(0, 90), v: rs.reduce((a, r) => a + val(r), 0) })).sort((a, b) => b.v - a.v);
    let i = 0; const n = Date.now();
    squarify(groups.map(g => ({ g, v: g.v })), 0, 0, Wd, Ht).forEach(({ it, x, y, w, h }) => { const g = it.g, el = document.createElement('div'); el.className = 'rg'; Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
      const reg = REG.find(([nm]) => nm === g.g), opn = reg ? reg[1].filter(k => W.state(W.BYK[k], n).open).map(k => W.BYK[k].city) : null;
      el.innerHTML = `<div class="rh"><i class="${opn && opn.length || !reg ? 'o' : ''}"></i>${esc(g.g)} <small>${g.rs.length} markets${opn ? opn.length ? ' · open: ' + opn.join(', ') : ' · all exchanges closed, still trading' : ''}</small></div>`;
      box.append(el);
      squarify(g.rs.map(r => ({ r, v: val(r) })), 0, 30, w, Math.max(0, h - 30)).forEach(({ it, x: tx, y: ty, w: tw, h: th }) => { const r = it.r, t = document.createElement('a');
        const hh0 = W.home(r), shut = !(hh0.kind === 'crypto' || hh0.kind === 'private' || hh0.kind === 'always' || hh0.kind === 'hub' || (hh0.ex && W.state(hh0.ex).open));
        t.className = 'tl2' + (shut ? ' shut' : '') + (tw < 70 || th < 54 ? ' s' : '') + (tw < 46 || th < 34 ? ' xs' : '') + (tw < 26 || th < 20 ? ' xxs' : ''); t.href = '/app?m=' + encodeURIComponent(r.coin);
        Object.assign(t.style, { left: tx + 'px', top: ty + 'px', width: tw + 'px', height: th + 'px', background: tint(r.ch), animationDelay: Math.min(i++, 80) * 8 + 'ms' });
        const h2 = W.home(r); t.innerHTML = `${M.logo(r.coin, r.sym)}<b>${esc(r.sym)}</b><em>${M.pct(r.ch)}</em><small>${h2.ex ? esc(h2.ex.city) : ''}</small>`;
        t.addEventListener('mousemove', ev => tip(ev, r)); t.addEventListener('mouseleave', () => { $('#tip').style.opacity = 0; }); el.append(t); }); });
  }
  function tip(ev, r) { const t = $('#tip'), h = W.home(r); t.innerHTML = `<b>${esc(W.nameOf(r))}</b>${esc(r.sym)} · ${h.ex ? esc(h.ex.city) : h.kind === 'crypto' ? 'Everywhere' : h.kind === 'private' ? 'Pre-IPO' : 'Always on'}<br>Price ${M.px(r.px)}<br>24h <span class="${M.cls(r.ch)}">${M.pct(r.ch)}</span><br>Volume ${M.usd(r.vol)}<br>Open interest ${M.usd(r.oi)}`;
    t.style.opacity = 1; const x = Math.min(innerWidth - 220, ev.clientX + 16), y = Math.min(innerHeight - 150, ev.clientY + 16); t.style.left = x + 'px'; t.style.top = y + 'px'; }
  $$('#hl button').forEach(b => b.addEventListener('click', () => { $$('#hl button').forEach(x => x.classList.toggle('on', x === b)); $('#hm').classList.toggle('only', b.dataset.h === 'open'); }));
  $$('#by button').forEach(b => b.addEventListener('click', () => { BY = b.dataset.b; $$('#by button').forEach(x => x.classList.toggle('on', x === b)); draw(); }));
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 150); });
  async function load() { try { ROWS = (await M.markets()).filter(r => r.vol > 0); $('#hn').textContent = ROWS.length + ' markets'; draw(); } catch (e) { $('#hm').innerHTML = '<div class="empty" style="margin:40px">Can\'t reach Hyperliquid right now. Trying again in a few seconds…</div>'; setTimeout(load, 8000); } }
  load(); setInterval(() => { if (!document.hidden) load(); }, 60000);
})();
