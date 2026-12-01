// world · Earth: one long descent through the live planet, from orbit down to a single trade, and back up again.
// Orbit → three regions → twelve bells → the clock wall → departures → home towns → while they sleep → street level →
// one order book → your trade → back to orbit. Every figure is read from a clock, the sun, or Hyperliquid.
(() => {
  const { $, $$, esc } = M, RM = M.RM, NOW = () => Date.now(), two2 = v => String(v).padStart(2, '0');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u), lerp = (a, b, u) => a + (b - a) * u;
  const mob = () => innerWidth <= 860;
  const ORDER = ['NYSE', 'TSX', 'B3', 'LSE', 'XETRA', 'JSE', 'NSE', 'SSE', 'HKEX', 'KRX', 'TSE', 'ASX'];
  const EXO = ORDER.map(k => W.BYK[k]), EW = [...W.EX].sort((a, b) => b.lon - a.lon);
  const ST = {}; const restate = () => { const n = NOW(); W.EX.forEach(e => { ST[e.k] = W.state(e, n); }); }; restate(); setInterval(restate, 10000);
  const tag = s => s.open ? 'OPEN' : s.lunch ? 'LUNCH' : 'CLOSED', pcls = s => s.open ? 'o' : s.lunch ? 'l' : '';
  const stLine = s => s.open ? `closes in ${W.dur(s.until - NOW())}` : s.lunch ? `reopens in ${W.dur(s.until - NOW())}` : `opens in ${W.dur(s.until - NOW())}`;
  // ---------------- data
  let ROWS = [], BY = {}, MID = {}, OK = false;
  async function load() {
    try { ROWS = await M.markets(); BY = Object.fromEntries(ROWS.map(r => [r.coin, r])); ROWS.forEach(r => { if (!MID[r.coin]) MID[r.coin] = r.px; }); OK = true; } catch (e) { OK = false; }
    return OK;
  }
  async function mids() { if (document.hidden) return; try { const m = await M.mids(); for (const k in m) { const v = +m[k]; if (v > 0) MID[k] = v; } bellTick(); } catch (e) { } }

  // ================= 35,786 km → 408 km: the descent (one pinned scene, one globe) =================
  const sun0 = W.sun();
  const orbFit = g => mob() ? { cx: g.w / 2, cy: g.h * .5, R: Math.min(g.w * .31, g.h * .2) } : { cx: g.w / 2, cy: g.h * .64, R: Math.min(g.w, g.h) * .2 };
  const regFit = g => mob() ? { cx: g.w / 2, cy: g.h * .29, R: Math.min(g.w * .5, g.h * .25) } : { cx: g.w * .64, cy: g.h * .53, R: Math.min(g.w * .31, g.h * .43) };
  const tourFit = g => mob() ? { cx: g.w / 2, cy: g.h * .3, R: Math.min(g.w * .56, g.h * .27) } : { cx: g.w * .64, cy: g.h * .52, R: Math.min(g.w * .3, g.h * .41) };
  const E = Earth($('#earth'), $('#earthFx'), { lat: 18, lon: sun0.lon + 120, spin: 1.1, clouds: true, aurora: true, fit: orbFit });
  if (!E) $('#top').classList.add('nogl');
  const REG = [
    { name: 'The Americas', ex: ['NYSE', 'TSX', 'B3'], lat: 12, lon: -68 },
    { name: 'Europe and Africa', ex: ['LSE', 'XETRA', 'JSE'], lat: 22, lon: 14 },
    { name: 'Asia and Pacific', ex: ['NSE', 'SSE', 'HKEX', 'KRX', 'TSE', 'ASX'], lat: 16, lon: 116 }];
  const TOUR = ['ASX', 'TSE', 'KRX', 'SSE', 'HKEX', 'NSE', 'JSE', 'XETRA', 'LSE', 'B3', 'TSX', 'NYSE'].map(k => W.BYK[k]);
  const clampLat = v => Math.max(-18, Math.min(48, v));
  // the orbit instruments
  function orbit() {
    const n = NOW(), sv = W.sun(n), o = W.EX.filter(e => ST[e.k].open), l = W.EX.filter(e => ST[e.k].lunch), dark = W.EX.filter(e => W.daylight(e, sv) < -.03);
    const dl = e => Math.abs(((e.lon - sv.lon + 540) % 360) - 180), near = [...W.EX].sort((a, b) => dl(a) - dl(b))[0], deg = (v, p, q) => Math.abs(v).toFixed(1) + '°' + (v >= 0 ? p : q);
    const shut = ROWS.filter(r => { const h = W.home(r); return h.kind === 'exchange' && !ST[h.ex.k].open; }).length;
    $('#ort').innerHTML = `<div class="ot"><span>Sun overhead</span><b class="mono">${deg(sv.lat, 'N', 'S')} ${deg(sv.lon, 'E', 'W')}</b><small>Local noon is nearest ${esc(near.city)}</small></div>
      <div class="ot"><span>Exchange doors</span><b class="mono">${o.length}<em>open</em>${l.length ? `${l.length}<em>lunch</em>` : ''}${12 - o.length - l.length}<em>shut</em></b><i class="odt">${EW.map(e => `<i class="${pcls(ST[e.k])}" title="${esc(e.city)}"></i>`).join('')}</i></div>
      <div class="ot"><span>In darkness</span><b class="mono">${dark.length}<em>of 12 cities</em></b><small>${dark.length ? esc(dark.slice(0, 3).map(e => e.city).join(', ')) + (dark.length > 3 ? ` and ${dark.length - 3} more` : '') : 'Every exchange city has daylight'}</small></div>
      <div class="ot"><span>Markets awake</span><b class="mono">${ROWS.length || '—'}</b><small>${ROWS.length ? `${shut} trading while their home exchange sleeps` : 'Reading Hyperliquid…'}</small></div>`;
  }
  orbit(); setInterval(() => { if (!document.hidden && scrollY < innerHeight * 2) orbit(); }, 5000);
  // the three regions
  let RI = -1;
  function regionCard(i) {
    const R0 = REG[i], ex = R0.ex.map(k => W.BYK[k]), ms = ROWS.filter(r => { const h = W.home(r); return h.ex && R0.ex.includes(h.ex.k); });
    const open = ex.filter(e => ST[e.k].open).length, mv = ms.filter(r => isFinite(r.ch) && r.vol > 0).sort((a, b) => Math.abs(b.ch) - Math.abs(a.ch)).slice(0, 4);
    $('#rgc').innerHTML = `<div class="rgcc"><div class="no">${two2(i + 1)} / 03 · REGION</div><h3>${esc(R0.name)}</h3>
      <div class="rgs"><b>${open} of ${ex.length}</b> exchange${ex.length === 1 ? '' : 's'} open${ROWS.length ? ` · <b>${ms.length}</b> market${ms.length === 1 ? '' : 's'} call it home` : ''}</div>
      <div class="rgl">${ex.map(e => `<a class="rgr" href="/cities#${e.k.toLowerCase()}" data-k="${e.k}"><b>${esc(e.city)}</b><span class="t" data-k="t"></span><span class="pill" data-k="p"></span></a>`).join('')}</div>
      ${mv.length ? `<div class="rgm">${mv.map(r => `<a href="/app?m=${encodeURIComponent(r.coin)}">${M.logo(r.coin, r.sym)}<span>${esc(r.sym)}</span><em class="${M.cls(r.ch)}">${M.pct(r.ch)}</em></a>`).join('')}</div>` : ''}</div>`;
    regionTick();
  }
  function regionTick() { const n = NOW(); $$('#rgc .rgr').forEach(a => { const e = W.BYK[a.dataset.k], p = W.parts(e.tz, n), s = ST[e.k]; a.querySelector('[data-k="t"]').textContent = `${two2(p.h)}:${two2(p.mi)}`; const pl = a.querySelector('[data-k="p"]'); pl.textContent = tag(s); pl.className = 'pill ' + pcls(s); }); }
  $('#rgd').innerHTML = REG.map(() => '<i><b></b></i>').join('');
  function regionAt(i, sub) { if (i !== RI) { RI = i; regionCard(i); } $$('#rgd i b').forEach((b, j) => { b.style.transform = `scaleX(${j < i ? 1 : j > i ? 0 : clamp(sub).toFixed(3)})`; }); }
  // the twelve bells
  let TI = -1;
  $('#tdots').innerHTML = TOUR.map((e, i) => `<button type="button" data-i="${i}"><span>${esc(e.city.toUpperCase())}</span><i></i></button>`).join('');
  function tourCard(i) {
    const e = TOUR[i], s = ST[e.k], ms = ROWS.filter(r => { const h = W.home(r); return h.ex === e && (h.kind === 'exchange' || h.kind === 'hub'); }).slice(0, 5);
    $('#tcard').innerHTML = `<div class="tcc"><div class="no">${two2(i + 1)} / 12 · ${esc(e.k)}</div><h3>${esc(e.city)}</h3><div class="xn">${esc(e.name)}</div>
      <div class="tk2" id="tclk"></div><div class="tsl"><span class="pill ${pcls(s)}" id="tpl">${tag(s)}</span><span id="tnx"></span></div><div class="tlv mono" id="tlv"></div>
      <div class="tml">${ms.length ? ms.map(r => `<a class="tmr" href="/app?m=${encodeURIComponent(r.coin)}" data-c="${esc(r.coin)}"><span class="mn">${M.logo(r.coin, r.sym)}<span>${esc(W.nameOf(r))}</span></span><span class="p">${M.px(MID[r.coin] || r.px)}</span><span class="c ${M.cls(r.ch)}">${M.pct(r.ch)}</span></a>`).join('') : `<div class="tnm">${ROWS.length ? 'No Hyperliquid market follows ' + esc(e.name) + ' yet. Its doors still open and close on this clock.' : 'Loading its markets…'}</div>`}</div></div>`;
    if (!s.open && !s.lunch && s.bell) ms.forEach(r => { if (W.home(r).kind !== 'exchange') return; W.bellPath(r.coin, s.bell).then(v => { const el = $(`#tcard .tmr[data-c="${CSS.escape(r.coin)}"]`); if (v && el) { el.dataset.bell = v.px; tourTick(); } }).catch(() => { }); });
    tourTick();
  }
  function tourTick() { if (TI < 0) return; const e = TOUR[TI], p = W.parts(e.tz, NOW()), s = ST[e.k], c = $('#tclk'); if (!c) return;
    c.innerHTML = `${two2(p.h)}:${two2(p.mi)}<small>:${two2(p.s)}</small>`; const pl = $('#tpl'); pl.textContent = tag(s); pl.className = 'pill ' + pcls(s); $('#tnx').textContent = s.until ? stLine(s) : '';
    $$('#tcard .tmr').forEach(r => { const v = MID[r.dataset.c]; if (v) M.roll(r.querySelector('.p'), M.px(v)); const b = +r.dataset.bell; if (b > 0 && v) { const mv = v / b - 1, c2 = r.querySelector('.c'); c2.className = 'c ' + M.cls(mv); c2.innerHTML = `${M.pct(mv)}<small>since bell</small>`; } });
    const ct = (CITYT[e.k] || []).filter(x => NOW() - x < 60000); CITYT[e.k] = ct; const lv = $('#tlv'); if (lv) lv.innerHTML = ROWS.some(r => W.home(r).ex === e) ? `<i></i>${ct.length} trade${ct.length === 1 ? '' : 's'} in ${esc(e.city)}'s markets in the last minute` : '';
    $$('#tdots button').forEach((b, j) => b.classList.toggle('o', ST[TOUR[j].k].open)); }
  setInterval(() => { if (document.hidden) return; tourTick(); if (RI >= 0 && $('#dst').classList.contains('reg')) regionTick(); }, 1000);
  // the scroll that drives it all
  const EYE = { orb: 'The whole planet', reg: 'Three regions', tour: 'Twelve cities' };
  let PH = '', EYP = '', PX = 0, PY = 0, MARK = { A2: 0, B1: 0, C0: 0, span: 1 };
  if (!RM && matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { if (scrollY > innerHeight * .4) return; PX = e.clientX / innerWidth - .5; PY = e.clientY / innerHeight - .5; onScroll(); }, { passive: true });
  function tourAt(p, tu) {
    ['#tcw', '#tdots', '#tpr'].forEach(q => { $(q).style.opacity = tu.toFixed(3); });
    if (tu <= 0) return; $('#tbar').style.transform = `scaleX(${p.toFixed(4)})`;
    const f = p * (TOUR.length - 1), i0 = Math.min(TOUR.length - 2, Math.floor(f)), fu = f - i0, k = fu < .3 ? 0 : fu > .7 ? 1 : (fu - .3) / .4, sm = k * k * (3 - 2 * k), e0 = TOUR[i0], e1 = TOUR[i0 + 1];
    const dl = ((e1.lon - e0.lon + 540) % 360) - 180; if (E) { E.spin(0); E.aim(clampLat(e0.lat + (e1.lat - e0.lat) * sm), e0.lon + dl * sm); }
    const ci = sm < .5 ? i0 : i0 + 1; if (ci !== TI) { TI = ci; tourCard(TI); if (E) E.focus(TOUR[TI].k); $$('#tdots button').forEach((b, j) => b.classList.toggle('on', j === TI)); }
  }
  function descent() {
    const t = $('#top'), H = innerHeight, g = { w: innerWidth, h: H }, y = Math.max(0, -t.getBoundingClientRect().top), span = t.offsetHeight - H, dst = $('#dst');
    const A1 = .22 * H, A2 = 1.15 * H, B1 = A2 + 3 * H, C0 = B1 + .5 * H; MARK = { A2, B1, C0, span };
    const fo = orbFit(g), fr = regFit(g), ft = tourFit(g), orb = $('#orb'), ort = $('#ort'), rgw = $('#rgw'); let ph, f;
    if (y < A2) {
      const u = ease(clamp((y - A1) / (A2 - A1))); f = { cx: lerp(fo.cx, fr.cx, u), cy: lerp(fo.cy, fr.cy, u), R: lerp(fo.R, fr.R, u) }; ph = u > .55 ? 'reg' : 'orb';
      orb.style.opacity = clamp(1 - u * 2.2).toFixed(3); orb.style.transform = `translate(${(-PX * 12).toFixed(1)}px, ${(-70 * u - PY * 8).toFixed(1)}px)`; ort.style.opacity = clamp(1 - u * 2.8).toFixed(3);
      $('#sch').style.opacity = clamp(1 - y / (.18 * H)).toFixed(3); rgw.style.opacity = clamp((u - .55) / .45).toFixed(3); tourAt(0, 0);
      if (u <= 0) { if (PH !== 'orb0') { PH = 'orb0'; if (E) { E.free(); E.spin(1.1); E.focus(null); } } } else { PH = 'a'; if (E) { E.spin(0); E.aim(REG[0].lat, REG[0].lon); E.focus(null); } }
      regionAt(0, 0);
    } else if (y < B1) {
      f = fr; ph = 'reg'; const q = (y - A2) / H, i = Math.min(2, Math.floor(q)); orb.style.opacity = 0; ort.style.opacity = 0; $('#sch').style.opacity = 0; rgw.style.opacity = 1; tourAt(0, 0); PH = 'b';
      if (E) { E.spin(0); E.aim(REG[i].lat, REG[i].lon); E.focus(null); } regionAt(i, q - i); TI = -1;
    } else {
      const u = ease(clamp((y - B1) / (C0 - B1))); f = u < 1 ? { cx: lerp(fr.cx, ft.cx, u), cy: lerp(fr.cy, ft.cy, u), R: lerp(fr.R, ft.R, u) } : ft; ph = 'tour'; PH = 'c';
      orb.style.opacity = 0; ort.style.opacity = 0; $('#sch').style.opacity = 0; rgw.style.opacity = clamp(1 - u * 2.2).toFixed(3); regionAt(2, 1);
      tourAt(y < C0 ? 0 : clamp((y - C0) / (span - C0)), clamp((u - .3) / .7));
    }
    const pk = y < A1 ? 1 : 0; if (E) E.place(f.cx + PX * 16 * pk, f.cy + PY * 10 * pk, f.R);
    dst.classList.toggle('reg', ph === 'reg'); dst.classList.toggle('tour', ph === 'tour');
    if (ph !== EYP) { EYP = ph; $('#dsT').textContent = EYE[ph]; }
    if (!mob()) ort.style.top = fo.cy + 'px';
  }
  const goY = y => scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
  $$('#tdots button').forEach(b => b.addEventListener('click', () => { const t = $('#top'), i = +b.dataset.i; goY(t.offsetTop + MARK.C0 + (MARK.span - MARK.C0) * (i / (TOUR.length - 1)) + 4); }));

  // ================= 10 km: the clock wall =================
  const P2 = (r, a) => [r * Math.sin(a * Math.PI / 180), -r * Math.cos(a * Math.PI / 180)];
  const arc = (r, a0, a1) => { const [x0, y0] = P2(r, a0), [x1, y1] = P2(r, a1 - .001), lg = a1 - a0 > 180 ? 1 : 0; return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${lg} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };
  function dial(e) {
    const n = NOW(), p = W.parts(e.tz, n), mnow = p.h * 60 + p.mi + p.s / 60; let night = '', run = null;
    for (let m = 0; m <= 1440; m += 10) { const dk = m < 1440 && W.daylight(e, W.sun(n + (m - mnow) * 60000)) < -.01;
      if (dk && run == null) run = m; if (!dk && run != null) { night += `<path class="ngt" d="${arc(56, run / 4, m / 4)}"/>`; run = null; } }
    const wk = W.parts(e.tz, n).wd, wkd = wk >= 1 && wk <= 5;
    const ses = wkd ? e.S.map(([a, b]) => `<path class="ses" d="${arc(80, a / 4, b / 4)}"/>`).join('') : e.S.map(([a, b]) => `<path class="ses off" d="${arc(80, a / 4, b / 4)}"/>`).join('');
    const ticks = Array.from({ length: 24 }, (_, h) => { const [x0, y0] = P2(h % 6 ? 86.5 : 84, h * 15), [x1, y1] = P2(90, h * 15); return `<line class="tick${h % 6 ? '' : ' m'}" x1="${x0.toFixed(2)}" y1="${y0.toFixed(2)}" x2="${x1.toFixed(2)}" y2="${y1.toFixed(2)}"/>`; }).join('');
    const lab = [[0, '00'], [6, '06'], [12, '12'], [18, '18']].map(([h, s]) => { const [x, y] = P2(22, h * 15); return `<text class="lbl" x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle">${s}</text>`; }).join('');
    return `<svg viewBox="-96 -96 192 192" aria-hidden="true"><circle class="face" r="93"/><circle class="day" r="56"/>${night}<circle class="trk" r="80"/>${ses}${ticks}${lab}<g class="hand" data-k="h"><line x1="0" y1="12" x2="0" y2="-72"/><circle cx="0" cy="-76" r="3.6"/></g><circle class="hub" r="4.2"/></svg>`;
  }
  function wall() {
    $('#cw').innerHTML = EW.map((e, i) => `<a class="ck rv d${(i % 4) + 1}" href="/cities#${e.k.toLowerCase()}" data-k="${e.k}">${dial(e)}<div class="ckn"><b>${esc(e.city)}</b><span class="mono" data-k="t"></span></div><div class="cks"><span class="pill" data-k="p"></span><small data-k="nx"></small></div></a>`).join('');
    M.reveal($('#cw')); wallTick();
  }
  function wallTick() { const n = NOW();
    $$('#cw .ck').forEach(c => { const e = W.BYK[c.dataset.k], p = W.parts(e.tz, n), s = ST[e.k], m = p.h * 60 + p.mi + p.s / 60;
      c.querySelector('[data-k="h"]').setAttribute('transform', `rotate(${(m / 4).toFixed(2)})`); c.querySelector('[data-k="t"]').textContent = `${two2(p.h)}:${two2(p.mi)}:${two2(p.s)}`;
      const pl = c.querySelector('[data-k="p"]'); pl.textContent = tag(s); pl.className = 'pill ' + pcls(s); c.querySelector('[data-k="nx"]').textContent = s.until ? stLine(s) : ''; c.classList.toggle('o', s.open); c.classList.toggle('l', !s.open && s.lunch); }); }
  wall(); setInterval(() => { if (!document.hidden) wallTick(); }, 1000); setInterval(() => { if (!document.hidden) wall(); }, 30 * 60e3);

  // ================= 1 km: departures =================
  const FL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const SHORT = { Johannesburg: "JO'BURG" };
  let FBV = false, FBM = null;
  function bellEvents() { const n = NOW(), out = [];
    W.EX.forEach(e => W.sessions(e, n, 0, 3).forEach((s, i, arr) => { const pv = arr[i - 1], lu = pv && !pv.last && s.a - pv.b < 4 * 3600e3;
      if (s.a > n) out.push({ t: s.a, e, c: lu ? 'lu' : 'op', w: lu ? 'REOPENS' : 'OPENS' }); if (s.b > n) out.push({ t: s.b, e, c: s.last ? 'cl' : 'lu', w: s.last ? 'CLOSES' : 'LUNCH' }); }));
    return out.sort((a, b) => a.t - b.t).slice(0, 8); }
  const inStr = ms => { const m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60); return h ? `${h}H ${two2(m % 60)}M` : m ? `${m}M` : 'NOW'; };
  function flap(cell, str, delay) {
    const w = +cell.dataset.w, s = String(str || '').toUpperCase().padEnd(w).slice(0, w);
    if (cell.children.length !== w) cell.innerHTML = '<i data-c=" "></i>'.repeat(w);
    [...s].forEach((ch, i) => { const tl = cell.children[i]; if (tl.dataset.c === ch) return; tl.dataset.c = ch;
      if (RM || !FBV) { tl.textContent = ch; return; }
      const steps = 2 + ((i * 7 + delay) % 3); let k = 0;
      setTimeout(function go() { tl.classList.remove('f'); void tl.offsetWidth; tl.classList.add('f'); tl.textContent = k < steps ? FL[(Math.random() * FL.length) | 0] : ch; if (k++ < steps) setTimeout(go, 64); }, delay + i * 16); });
  }
  function boardBuild() { const m = mob(); FBM = m; const w = m ? [9, 6, 6] : [5, 12, 5, 7, 7, 3], hd = m ? ['City', 'Bell', 'In'] : ['Your time', 'City', 'Exch', 'Bell', 'In', 'Markets'];
    $('#fb').innerHTML = `<div class="fbh mono" role="row">${hd.map((h, i) => `<span role="columnheader" style="--w:${w[i]}">${h}</span>`).join('')}</div>` + Array.from({ length: 8 }, () => `<div class="fbr" role="row">${w.map((n, i) => `<span class="fl2${i === (m ? 1 : 3) ? ' bl' : ''}" role="cell" data-w="${n}" style="--w:${n}"></span>`).join('')}</div>`).join(''); }
  function board() { if (FBM !== mob()) boardBuild(); const n = NOW(), ev = bellEvents(), rows = $$('#fb .fbr'), m = mob();
    ev.forEach((x, r) => { const row = rows[r]; if (!row) return; const d = new Date(x.t), cnt = ROWS.filter(q => W.home(q).ex === x.e).length, city = m ? (SHORT[x.e.city] || x.e.city) : x.e.city;
      row.className = 'fbr ' + x.c; const v = m ? [city, x.w === 'REOPENS' ? 'BACK' : x.w, inStr(x.t - n)] : [`${two2(d.getHours())}:${two2(d.getMinutes())}`, city, x.e.k, x.w, inStr(x.t - n), ROWS.length ? String(cnt) : '-'];
      [...row.children].forEach((c, i) => flap(c, v[i], r * 70)); }); }
  boardBuild(); board(); setInterval(() => { if (!document.hidden) board(); }, 15000); addEventListener('resize', () => { if (FBM !== mob()) board(); });
  new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting && !FBV) { FBV = true; $$('#fb .fl2 i').forEach(t => { t.dataset.c = '\u0000'; }); board(); } }), { threshold: .25 }).observe($('#fb'));

  // ================= 300 m: home towns, every market pinned to its city =================
  const TWN = (() => {
    const box = $('#twm'), cv = $('#twc'), x = cv.getContext('2d'), tip = $('#twt'), L = window.LAND, LAT0 = 72, LAT1 = -48, LON0 = -168, LON1 = 180;
    let w = 0, h = 0, dpr = 1, sc = 1, ox = 0, oy = 0, nodes = [], labels = [], CB = [], vis = false, t0 = 0, hov = null, land = null, landAt = 0; const BYC = {};
    const pj = (la, lo) => [ox + (lo - LON0) * sc, oy + (LAT0 - la) * sc], dots = [];
    if (L) L.rows.forEach((hx, r) => { const la = L.lat0 - r * L.step; if (r % 2) return; const n = L.n[r]; for (let c = 0; c < n; c += 2) if ((c >> 2) < hx.length && parseInt(hx[c >> 2], 16) & (8 >> (c & 3))) { const lo = -180 + (c + .5) * 360 / n; if (lo >= LON0 && la <= LAT0 && la >= LAT1) dots.push([la, lo, W.vec(la, lo)]); } });
    const ANCH = { crypto: { lat: 4, lon: -146, label: 'EVERYWHERE · CRYPTO' } };
    function size() { const r = box.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(devicePixelRatio || 1, 2); h = r.height; w = mob() ? Math.max(r.width, h * 2.8) : r.width; cv.style.width = w + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      sc = Math.min(w / (LON1 - LON0), h / (LAT0 - LAT1)); ox = (w - (LON1 - LON0) * sc) / 2; oy = (h - (LAT0 - LAT1) * sc) / 2; land = null; layout();
      if (mob()) box.scrollLeft = Math.max(0, pj(0, 10)[0] - r.width / 2); }
    function layout() {
      if (!ROWS.length || !w) return; const mx = Math.max(...ROWS.map(r => r.vol || 0), 1), k = Math.max(.62, Math.min(1.25, sc / 3.6)), G = new Map();
      const all = ROWS.filter(r => W.home(r).kind !== 'private').map(r => { const hm = W.home(r), key = hm.ex ? hm.ex.k : 'crypto', an = hm.ex ? { lat: hm.ex.lat, lon: hm.ex.lon } : ANCH[key];
        return { r, key, ax: pj(an.lat, an.lon)[0], ay: pj(an.lat, an.lon)[1], rad: (2 + 8.6 * Math.pow((r.vol || 0) / mx, .32)) * k }; }).sort((a, b) => b.rad - a.rad);
      const cell = 16, grid = new Map(), gk = (i, j) => i * 100003 + j, put = q => { const kk = gk(Math.floor(q.x / cell), Math.floor(q.y / cell)); let b = grid.get(kk); if (!b) grid.set(kk, b = []); b.push(q); };
      const fits = (px, py, rr) => { const m2 = rr + 12, i0 = Math.floor((px - m2) / cell), i1 = Math.floor((px + m2) / cell), j0 = Math.floor((py - m2) / cell), j1 = Math.floor((py + m2) / cell);
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const b = grid.get(gk(i, j)); if (b) for (const q of b) { const dx = q.x - px, dy = q.y - py, d = q.rad + rr + 1; if (dx * dx + dy * dy < d * d) return false; } } return true; };
      all.forEach((q, i) => { let s = 0; for (; s < 6000; s++) { const a = s * 2.39996, d = 2.1 * Math.sqrt(s) * k, px = q.ax + Math.cos(a) * d, py = q.ay + Math.sin(a) * d * .9; if (fits(px, py, q.rad)) { q.x = px; q.y = py; break; } }
        if (q.x == null) { q.x = q.ax; q.y = q.ay; } q.dl = Math.min(i, 160) * 5; put(q); if (!G.has(q.key)) G.set(q.key, []); G.get(q.key).push(q); BYC[q.r.coin] = q; });
      nodes = all; labels = []; CB = [...G.values()].map(g => [Math.min(...g.map(q => q.x - q.rad)), Math.min(...g.map(q => q.y - q.rad)), Math.max(...g.map(q => q.x + q.rad)), Math.max(...g.map(q => q.y + q.rad))]);
      W.EX.forEach(e => { const g = G.get(e.k), [px, py] = pj(e.lat, e.lon); const top = g ? Math.min(...g.map(q => q.y - q.rad)) : py; labels.push({ x: px, y: top - 8, t: e.city.toUpperCase(), n: g ? g.length : 0, e }); });
      Object.entries(ANCH).forEach(([key, a]) => { const g = G.get(key); if (!g) return; const [px] = pj(a.lat, a.lon), top = Math.min(...g.map(q => q.y - q.rad)); labels.push({ x: px, y: top - 8, t: a.label, n: g.length }); });
      const pre = ROWS.filter(r => W.home(r).kind === 'private').length, nn = $('#twn'); if (nn) nn.textContent = `${nodes.length} markets on ${new Set(nodes.map(q => q.key)).size} home towns${pre ? ` · ${pre} pre-IPO with no exchange yet` : ''}`;
    }
    function landDraw() { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const lx = c.getContext('2d'); lx.setTransform(dpr, 0, 0, dpr, 0, 0); const sv = W.sun(), r0 = Math.max(1.1, sc * .55);
      dots.forEach(([la, lo, v]) => { const d = v[0] * sv.v[0] + v[1] * sv.v[1] + v[2] * sv.v[2], [px, py] = pj(la, lo); lx.fillStyle = d > .05 ? 'rgba(118,150,215,.55)' : d > -.08 ? 'rgba(214,140,112,.48)' : 'rgba(92,108,148,.42)'; lx.fillRect(px - r0 / 2, py - r0 / 2, r0, r0); });
      land = c; landAt = Date.now(); }
    const tint = (ch, a) => { const kk = Math.min(1, Math.abs(ch || 0) / .05), al = (a * (.35 + .65 * Math.sqrt(kk))).toFixed(3); return (ch || 0) >= 0 ? `rgba(40,205,135,${al})` : `rgba(235,78,96,${al})`; };
    function draw(t) { requestAnimationFrame(draw); if (!vis || document.hidden || !w) return; if (!land || Date.now() - landAt > 60000) landDraw();
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(land, 0, 0); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!t0) t0 = t; const el = t - t0;
      labels.forEach(l => { const s = l.e ? ST[l.e.k] : null; x.fillStyle = s ? (s.open ? '#45e6a0' : s.lunch ? '#ffb066' : 'rgba(233,238,246,.55)') : '#ffd59a'; if (l.e) { const [px, py] = pj(l.e.lat, l.e.lon); x.beginPath(); x.arc(px, py, 2.2, 0, 7); x.fill(); } });
      nodes.forEach(q => { const u = RM ? 1 : ease(clamp((el - q.dl) / 900)); if (u <= 0) return; const px = lerp(q.ax, q.x, u), py = lerp(q.ay, q.y, u), rr = q.rad * (.4 + .6 * u);
        x.fillStyle = q.r.cat === 'Crypto' ? tint(q.r.ch, .9) : tint(q.r.ch, 1); x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill();
        if (q === hov) { x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.beginPath(); x.arc(px, py, rr + 2.5, 0, 7); x.stroke(); }
        if (q.pt) { const v = (t - q.pt) / 900; if (v < 1) { x.strokeStyle = q.ps === 'A' ? `rgba(255,120,135,${(1 - v) * .9})` : `rgba(120,255,190,${(1 - v) * .9})`; x.lineWidth = 1.2; x.beginPath(); x.arc(px, py, rr + 2 + v * 12, 0, 7); x.stroke(); } else q.pt = 0; } });
      x.font = '600 10px Inter, system-ui, sans-serif'; x.textAlign = 'center'; const bx = [];
      const ov = (b, q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1];
      [...labels].sort((a, b) => b.n - a.n).forEach(l => { if (!l.n && w < 700) return; const tw = x.measureText(l.t).width, b = [l.x - tw / 2 - 3, l.y - 9, l.x + tw / 2 + 3, l.y + 3]; if (bx.some(q => ov(b, q)) || (!l.n && CB.some(q => ov(b, q)))) return; bx.push(b);
        x.fillStyle = 'rgba(4,6,13,.7)'; x.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); x.fillStyle = l.n ? 'rgba(233,238,246,.92)' : 'rgba(233,238,246,.42)'; x.fillText(l.t, l.x, l.y); });
      x.textAlign = 'left'; }
    requestAnimationFrame(draw);
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !t0) t0 = 0; }, { threshold: .05 }).observe(box);
    let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(size, 160); });
    const pick = e => { const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; let best = null, bd = 1e9; for (const q of nodes) { const d = Math.hypot(q.x - mx, q.y - my) - q.rad; if (d < 4 && d < bd) { bd = d; best = q; } } return best; };
    cv.addEventListener('pointermove', e => { const q = pick(e); hov = q; cv.style.cursor = q ? 'pointer' : 'default'; if (!q) { tip.hidden = true; return; }
      const r = q.r, hm = W.home(r), br = box.getBoundingClientRect(), v = MID[r.coin] || r.px;
      tip.innerHTML = `<div class="tth">${M.logo(r.coin, r.sym)}<b>${esc(W.nameOf(r))}</b></div><div class="ttc mono">${hm.ex ? esc(hm.ex.city) + ' · ' + tag(ST[hm.ex.k]).toLowerCase() : 'Everywhere · always open'}</div><div class="ttr mono"><span>${M.px(v)}</span><em class="${M.cls(r.ch)}">${M.pct(r.ch)}</em></div><div class="ttv mono">${M.usd(r.vol)} traded in 24h</div>`;
      tip.hidden = false; const tx = e.clientX - br.left + 14, ty = e.clientY - br.top + 14; tip.style.left = Math.min(tx, br.width - 220) + 'px'; tip.style.top = Math.min(ty, br.height - 110) + 'px'; });
    cv.addEventListener('pointerleave', () => { hov = null; tip.hidden = true; });
    cv.addEventListener('click', e => { const q = pick(e); if (q) location.href = '/app?m=' + encodeURIComponent(q.r.coin); });
    return { build: size, ping(coin, side) { const q = BYC[coin]; if (q && vis && !RM) { q.pt = performance.now(); q.ps = side; } } };
  })();

  // ================= 30 m: while they sleep (since the bell) =================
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

  // ================= 0 m: street level, the world's tape =================
  const TP = $('#tp'), WIN = [], CITYT = {}; let tpFirst = true, lastRow = 0;
  function tapeRow(r, t, n) {
    const h = W.home(r), city = h.ex ? h.ex.city : r.cat === 'Crypto' ? 'Everywhere' : 'Always on', d = new Date(t.time || NOW());
    if (tpFirst) { TP.innerHTML = ''; tpFirst = false; }
    const el = document.createElement('div'); el.className = 'tq' + (n >= 100000 ? ' big' : '') + (t.side === 'A' ? ' s' : '');
    el.innerHTML = `<span class="tm">${two2(d.getHours())}:${two2(d.getMinutes())}:${two2(d.getSeconds())}</span><span class="ci">${esc(city.toUpperCase())}</span>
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
      if (snap) return; WIN.push({ t: NOW(), n, b: t.side === 'B' }); const h = W.home(r); if (h.ex) (CITYT[h.ex.k] = CITYT[h.ex.k] || []).push(NOW());
      const k = Math.max(0, Math.min(1, Math.log10(n / 1000) / 3));
      if (E && scrollY < $('#top').offsetHeight) { if (h.ex) E.pulse(h.ex.v, k, t.side, n >= 50000 ? `${r.sym} ${M.usd(n)}` : ''); else if (n >= 5000) E.meteor(k, t.side); }
      MS.ping(h.ex, k, t.side); TWN.ping(coin, t.side);
      if (n >= 300 && NOW() - lastRow > 140) { lastRow = NOW(); tapeRow(r, t, n); } });
  }
  function feed() {
    const pick = new Set(['BTC', 'ETH', 'SOL', 'HYPE', 'XRP', 'DOGE']);
    EXO.forEach(e => ROWS.filter(r => W.home(r).ex === e).slice(0, 3).forEach(r => pick.add(r.coin)));
    ROWS.filter(r => r.cat !== 'Crypto').slice(0, 12).forEach(r => pick.add(r.coin));
    [...pick].filter(c => BY[c]).slice(0, 36).forEach(coin => { let first = true; M.ws.sub({ type: 'trades', coin }, d => { onTrade(coin, Array.isArray(d) ? d : d && d.data, first); first = false; }); });
  }
  // the flat map under the tape: dotted land with the real day and night, the exchange cities, a ping for every print
  const MS = (() => {
    const cv = $('#ms'); if (!cv) return { ping() { } }; const x = cv.getContext('2d'), P = [], L = window.LAND; let w = 0, h = 0, dpr = 1, dots = [], vis = false;
    if (L) L.rows.forEach((hx, r) => { const la = L.lat0 - r * L.step; if (r % 2) return; const n = L.n[r];
      for (let c = 0; c < n; c += 2) if ((c >> 2) < hx.length && parseInt(hx[c >> 2], 16) & (8 >> (c & 3))) { const lo = -180 + (c + .5) * 360 / n; dots.push([la, lo, W.vec(la, lo)]); } });
    let sc = 1, ox0 = 0, latC = 14; const fitm = () => { sc = Math.max(w / 360, h / 136); ox0 = (w - 360 * sc) / 2; latC = h / sc >= 136 ? 10 : 14; };
    const sz = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; fitm(); }; addEventListener('resize', sz);
    const pj = (la, lo) => [ox0 + (lo + 180) * sc, h / 2 + (latC - la) * sc];
    sz(); new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(cv);
    function draw(t) { requestAnimationFrame(draw); if (!vis || document.hidden) return;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); const sv = W.sun(), r0 = Math.max(1.1, sc * .62);
      dots.forEach(([la, lo, v]) => { const d = v[0] * sv.v[0] + v[1] * sv.v[1] + v[2] * sv.v[2], [px, py] = pj(la, lo); x.fillStyle = d > .05 ? 'rgba(120,150,210,.55)' : d > -.08 ? 'rgba(200,130,110,.45)' : 'rgba(90,104,140,.32)'; x.fillRect(px - r0 / 2, py - r0 / 2, r0, r0); });
      const bx = []; EXO.forEach(e => { const [px, py] = pj(e.lat, e.lon), s = ST[e.k]; x.fillStyle = s.open ? '#45e6a0' : s.lunch ? '#ffb066' : 'rgba(233,238,246,.7)'; x.beginPath(); x.arc(px, py, 3, 0, 7); x.fill();
        if (w > 640) { x.font = '600 10px Inter, sans-serif'; const tw = x.measureText(e.city.toUpperCase()).width, b = [px + 5, py - 7, px + 9 + tw, py + 7]; if (bx.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) return; bx.push(b); x.fillStyle = 'rgba(233,238,246,.78)'; x.fillText(e.city.toUpperCase(), px + 7, py + 3.5); } });
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i], u = (t - p.t0) / 1400; if (u >= 1) { P.splice(i, 1); continue; } const [px, py] = pj(p.la, p.lo);
        x.strokeStyle = `rgba(${p.c},${(1 - u) * .9})`; x.lineWidth = 1.3; x.beginPath(); x.arc(px, py, 3 + u * (10 + 24 * p.k), 0, 7); x.stroke(); } }
    requestAnimationFrame(draw);
    return { ping(ex, k, side) { if (RM || P.length > 60 || !vis) return; let la, lo; if (ex) { la = ex.lat; lo = ex.lon; } else { const d = dots[Math.floor(Math.random() * dots.length)]; if (!d) return; [la, lo] = d; }
      P.push({ la, lo, k, c: side === 'B' ? '69,230,160' : '255,107,120', t0: performance.now() }); } };
  })();

  // ================= 1 market: one live order book =================
  const OB = { coin: null, off: [], bids: [], asks: [], trades: [], last: 0, mid: 0, spr: null, bell: null, tm: 0 };
  const fmtSz = v => v >= 100000 ? M.short ? Math.round(v).toLocaleString('en-US') : String(Math.round(v)) : v >= 1000 ? Math.round(v).toLocaleString('en-US') : v >= 10 ? v.toFixed(1) : v >= 1 ? v.toFixed(2) : v.toFixed(4);
  function bookPicks() {
    const sleep = ROWS.filter(r => { const h = W.home(r); return r.cat !== 'Crypto' && h.kind === 'exchange' && !ST[h.ex.k].open && r.vol > 0; }).sort((a, b) => b.vol - a.vol);
    const any = ROWS.filter(r => { const k = W.home(r).kind; return r.cat !== 'Crypto' && (k === 'exchange' || k === 'hub') && r.vol > 0; }).sort((a, b) => b.vol - a.vol), out = [], seen = new Set();
    [...sleep, ...any].forEach(r => { const nm = W.nameOf(r); if (out.length < 4 && !out.includes(r) && !seen.has(nm)) { out.push(r); seen.add(nm); } }); return out;
  }
  function markTab() { $$('#obt button').forEach(b => { const on = b.dataset.c === OB.coin; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); }
  function bookTabs() {
    const L = bookPicks(); if (!L.length) { $('#obi').innerHTML = '<div class="empty">No markets to show right now.</div>'; return; }
    $('#obt').innerHTML = L.map(r => { const h = W.home(r), s = h.ex ? ST[h.ex.k] : null; return `<button type="button" role="tab" data-c="${esc(r.coin)}" aria-selected="false">${M.logo(r.coin, r.sym)}<span><b>${esc(W.nameOf(r))}</b><small><i class="${s ? pcls(s) : 'o'}"></i>${h.ex ? esc(h.ex.city) + ' · ' + tag(s).toLowerCase() : 'Everywhere'}</small></span></button>`; }).join('');
    $$('#obt button').forEach(b => b.addEventListener('click', () => { if (b.dataset.c !== OB.coin) bookOpen(b.dataset.c); }));
    if (!OB.coin || !L.some(r => r.coin === OB.coin)) { if (OBV) bookOpen(L[0].coin); else OB.want = L[0].coin; } else markTab();
  }
  function bookOpen(coin) {
    OB.off.forEach(f => { try { f.off(); } catch (e) { } }); Object.assign(OB, { off: [], coin, bids: [], asks: [], trades: [], mid: 0, spr: null, bell: null }); markTab();
    const r = BY[coin]; if (!r) return; const h = W.home(r), s = h.ex ? ST[h.ex.k] : null;
    if (h.ex && s && !s.open && !s.lunch && s.bell) W.bellPath(coin, s.bell).then(v => { if (v && OB.coin === coin) { OB.bell = v.px; bookInfoLive(); } }).catch(() => { });
    OB.off.push(M.ws.sub({ type: 'l2Book', coin }, d => { const b = d && d.levels ? d : d && d.data; if (!b || !b.levels || OB.coin !== coin) return; OB.bids = b.levels[0] || []; OB.asks = b.levels[1] || []; bookDraw(); }));
    let first = true; OB.off.push(M.ws.sub({ type: 'trades', coin }, d => { const L = Array.isArray(d) ? d : d && d.data; if (!Array.isArray(L) || OB.coin !== coin) return;
      L.slice().sort((a, b) => a.time - b.time).forEach(t => OB.trades.unshift({ px: +t.px, sz: +t.sz, side: t.side, time: t.time, fresh: !first })); first = false; OB.trades = OB.trades.slice(0, 16); tradesDraw(); }));
    M.book(coin).then(b => { if (b && b.levels && OB.coin === coin && !OB.bids.length) { OB.bids = b.levels[0] || []; OB.asks = b.levels[1] || []; bookDraw(); } }).catch(() => { });
    M.trades(coin).then(L => { if (Array.isArray(L) && OB.coin === coin && !OB.trades.length) { OB.trades = L.slice(0, 16).map(t => ({ px: +t.px, sz: +t.sz, side: t.side, time: t.time })); tradesDraw(); } }).catch(() => { });
    $('#obk').innerHTML = '<div class="empty" style="margin:16px">Opening the book…</div>'; $('#obr').innerHTML = ''; bookInfo();
  }
  function bookDraw() {
    const n = performance.now(); if (n - OB.last < 220) { clearTimeout(OB.tm); OB.tm = setTimeout(bookDraw, 240); return; } OB.last = n;
    const nr = mob() ? 7 : 9, asks = OB.asks.slice(0, nr).map(l => ({ px: +l.px, sz: +l.sz })), bids = OB.bids.slice(0, nr).map(l => ({ px: +l.px, sz: +l.sz }));
    if (!asks.length || !bids.length) return;
    let ca = 0; const A = asks.map(l => ({ ...l, cum: ca += l.sz })); let cb = 0; const B = bids.map(l => ({ ...l, cum: cb += l.sz })); const mx = Math.max(ca, cb) || 1;
    const row = (l, s) => `<div class="obl ${s}"><i style="width:${(l.cum / mx * 100).toFixed(1)}%"></i><span>${M.px(l.px)}</span><span>${fmtSz(l.sz)}</span><span>${fmtSz(l.cum)}</span></div>`;
    const mid = (asks[0].px + bids[0].px) / 2, spr = (asks[0].px - bids[0].px) / mid * 1e4, up = !OB.mid || mid >= OB.mid;
    $('#obk').innerHTML = `<div class="obh2 mono"><span>Price</span><span>Size</span><span>Total</span></div>${A.slice().reverse().map(l => row(l, 'a')).join('')}<div class="obm"><b class="mono ${up ? 'up' : 'dn'}">${M.px(mid)}</b><span class="mono">spread ${spr.toFixed(1)} bps</span></div>${B.map(l => row(l, 'b')).join('')}`;
    OB.mid = mid; OB.spr = spr; bookInfoLive();
  }
  function tradesDraw() {
    $('#obr').innerHTML = `<div class="obh2 mono"><span>Last trades</span><span>Size</span><span>Time</span></div>` + (OB.trades.length ? OB.trades.slice(0, mob() ? 8 : 15).map(t => { const d = new Date(t.time);
      return `<div class="obp2 ${t.side === 'B' ? 'up' : 'dn'}${t.fresh ? ' nw' : ''}"><span>${M.px(t.px)}</span><span>${fmtSz(t.sz)}</span><span>${two2(d.getHours())}:${two2(d.getMinutes())}:${two2(d.getSeconds())}</span></div>`; }).join('') : '<div class="empty" style="margin:16px">Waiting for the next print…</div>');
    OB.trades.forEach(t => { t.fresh = false; });
  }
  function bookInfo() {
    const r = BY[OB.coin]; if (!r) return; const h = W.home(r), e = h.ex;
    $('#obi').innerHTML = `<div class="obn">${M.logo(r.coin, r.sym)}<div><h3>${esc(W.nameOf(r))}</h3><small class="mono">${esc(r.sym)} · ${esc(r.cat)}</small></div></div>
      ${e ? `<div class="obc"><b class="mono" data-k="clk"></b><span>in ${esc(e.city)}</span><span class="pill" data-k="pl"></span></div><p class="obs" data-k="ln"></p>` : '<p class="obs">Crypto has no home exchange. It is always open.</p>'}
      <div class="obpx mono" data-k="px">—</div>
      <div class="obf"><div><span>24 hours</span><b class="mono ${M.cls(r.ch)}">${M.pct(r.ch)}</b></div><div><span>Since the bell</span><b class="mono" data-k="sb">—</b></div>
        <div><span>Funding per hour</span><b class="mono ${r.fund >= 0 ? 'up' : 'dn'}">${r.fund != null && isFinite(r.fund) ? (r.fund * 100).toFixed(4) + '%' : '—'}</b></div><div><span>Next funding in</span><b class="mono" data-k="nf">—</b></div>
        <div><span>Spread</span><b class="mono" data-k="sp">—</b></div><div><span>Traded in 24 hours</span><b class="mono">${M.usd(r.vol)}</b></div></div>
      <a class="btn ghost obgo" href="/app?m=${encodeURIComponent(r.coin)}">Trade ${esc(r.sym)} in the terminal <span class="ar">→</span></a>`;
    bookInfoLive();
  }
  function bookInfoLive() {
    const r = BY[OB.coin]; if (!r || !$('#obi .obn')) return; const q = k => $(`#obi [data-k="${k}"]`), h = W.home(r), e = h.ex, n = NOW(), px = OB.mid || MID[r.coin] || r.px;
    const pe = q('px'); if (pe) M.roll(pe, M.px(px));
    if (e) { const p = W.parts(e.tz, n), s = ST[e.k]; q('clk').textContent = `${two2(p.h)}:${two2(p.mi)}:${two2(p.s)}`; const pl = q('pl'); pl.textContent = tag(s); pl.className = 'pill ' + pcls(s);
      q('ln').textContent = s.open ? `${e.name} is open and ${stLine(s)}.` : s.lunch ? `${e.name} is at lunch and ${stLine(s)}.` : `${e.name} is closed and ${stLine(s)}. This book is trading anyway.`; }
    const sb = q('sb'); if (sb) { if (OB.bell) { const mv = px / OB.bell - 1; sb.textContent = M.pct(mv); sb.className = 'mono ' + M.cls(mv); } else { sb.textContent = e && (ST[e.k].open || ST[e.k].lunch) ? 'open now' : '—'; sb.className = 'mono'; } }
    const nx = Math.ceil((n + 1) / 3600e3) * 3600e3, s2 = Math.floor((nx - n) / 1000), nf = q('nf'); if (nf) nf.textContent = two2(Math.floor(s2 / 60)) + ':' + two2(s2 % 60);
    const sp = q('sp'); if (sp && OB.spr != null) sp.textContent = OB.spr.toFixed(1) + ' bps';
  }
  setInterval(() => { if (!document.hidden && OB.coin) bookInfoLive(); }, 1000);
  let OBV = false; new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting && !OBV) { OBV = true; if (OB.want && !OB.coin) bookOpen(OB.want); } }), { rootMargin: '400px 0px' }).observe($('#ob'));

  // ================= back up: every market at once =================
  function counts() {
    const c = k => ROWS.filter(r => r.cat === k).length;
    const C = [['All markets', ROWS.length], ['Crypto', c('Crypto')], ['Stocks', c('Stocks')], ['Indices and ETFs', c('Indices')], ['Commodities', c('Commodities')], ['Currencies', c('FX')]];
    $('#ct').innerHTML = C.map(([l, n], i) => `<div class="rv d${Math.min(4, i + 1)}"><b data-n="${n}">0</b><span>${l}</span></div>`).join(''); M.reveal($('#ct'));
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { $$('#ct b').forEach(b => M.countTo(b, +b.dataset.n, v => Math.round(v).toLocaleString('en-US'), 1400)); io.disconnect(); } }), { threshold: .3 }); io.observe($('#ct'));
    const top = ROWS.slice(0, 48), item = r => `<span class="mqi">${M.logo(r.coin, r.sym)}${esc(r.sym)}<em class="${M.cls(r.ch)}">${M.pct(r.ch)}</em></span>`;
    const row = (a, cl) => `<div class="mqr ${cl}">${a.map(item).join('')}${a.map(item).join('')}</div>`;
    $('#mq').innerHTML = row(top.filter((_, i) => i % 2 === 0), '') + row(top.filter((_, i) => i % 2 === 1), 'r');
  }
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
    const RG = [['Americas', ['NYSE', 'TSX', 'B3']], ['Europe and Africa', ['LSE', 'XETRA', 'JSE']], ['Asia and Pacific', ['NSE', 'SSE', 'HKEX', 'KRX', 'TSE', 'ASX']]];
    const reg = r => { const h = W.home(r); if (h.kind === 'crypto') return 'Everywhere'; if (h.kind === 'private') return 'Pre-IPO'; if (h.kind === 'always') return 'Always on'; const g = RG.find(([, k]) => k.includes(h.ex.k)); return g ? g[0] : 'Elsewhere'; };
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

  // ================= where the money trades: the last 24 hours by home town =================
  function money() {
    const box = $('#mny'); if (!box || !ROWS.length) return; const G = new Map(), add = (k, label, ex, v) => { const g = G.get(k) || { k, label, ex, v: 0, n: 0 }; g.v += v; g.n++; G.set(k, g); };
    ROWS.forEach(r => { const h = W.home(r), v = r.vol || 0; if (h.ex) add(h.ex.k, h.ex.city, h.ex, v); else if (h.kind === 'private') add('pre', 'Pre-IPO', null, v); else add('every', 'Everywhere', null, v); });
    const L = [...G.values()].filter(g => g.v > 0).sort((a, b) => b.v - a.v), tot = L.reduce((a, g) => a + g.v, 0) || 1, mx = L.length ? L[0].v : 1, n = NOW();
    box.innerHTML = L.map((g, i) => { const s = g.ex ? ST[g.ex.k] : null, shut = !!(s && !s.open && !s.lunch), p = g.ex ? W.parts(g.ex.tz, n) : null;
      return `<div class="mr${shut ? ' sh' : ''}" style="--w:${Math.max(1.5, Math.sqrt(g.v / mx) * 100).toFixed(1)}%;--d:${Math.min(i, 12) * 70}ms"><div class="ml"><b>${esc(g.label)}</b><small>${g.ex ? `${two2(p.h)}:${two2(p.mi)} · ${tag(s).toLowerCase()}` : g.k === 'every' ? 'crypto · always open' : 'no exchange yet'} · ${g.n} market${g.n === 1 ? '' : 's'}</small></div>
        <div class="mb"><i></i><span class="mono">${M.usd(g.v)}</span></div><div class="mp mono">${(g.v / tot * 100).toFixed(1)}%</div></div>`; }).join('');
  }
  // ================= the altimeter =================
  const CH = [['orb', 'The whole planet'], ['reg', 'Three regions'], ['tour', 'Twelve cities'], ['wall', 'The clock wall'], ['dep', 'Next bells'], ['towns', 'Home towns'], ['money', 'Where the money trades'],
    ['sleep', 'Since the bell'], ['tape', 'The tape'], ['book', 'One order book'], ['trade', 'Your trade'], ['all', 'Every market'], ['notes', 'Field notes']];
  $('#altm').innerHTML = CH.map(([k, t]) => `<a href="#${k}" data-k="${k}" aria-label="${t}"><i></i><span><b>${t}</b></span></a>`).join('');
  $$('#altm a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const k = a.dataset.k, t = $('#top'), H = innerHeight;
    if (k === 'orb') return goY(0); if (k === 'reg') return goY(t.offsetTop + MARK.A2 + 4); if (k === 'tour') return goY(t.offsetTop + MARK.C0 + 4); const s = $('#' + k); if (s) goY(s.offsetTop); }));
  let ALK = '';
  function rail() {
    const H = innerHeight, t = $('#top'); let k;
    if (scrollY < t.offsetTop + t.offsetHeight - H * .5) k = EYP || 'orb';
    else { k = 'wall'; CH.slice(3).forEach(([kk]) => { const s = $('#' + kk); if (s && s.getBoundingClientRect().top < H * .45) k = kk; }); }
    if (k === ALK) return; ALK = k; let past = true; $$('#altm a').forEach(a => { const on = a.dataset.k === k; a.classList.toggle('on', on); if (on) past = false; a.classList.toggle('past', past && !on); });
  }
  setTimeout(() => $('#altm').classList.add('on'), 1200);

  // ================= the kinetic lines =================
  function kinScroll() { const s = $('#kin'), span = s.offsetHeight - innerHeight, p = clamp(-s.getBoundingClientRect().top / span), k = Math.min(4, Math.floor(p * 5.4));
    $$('#kin .kl').forEach((l, i) => { l.classList.toggle('on', i === k); l.classList.toggle('past', i < k); }); }

  let sq = false; const onScroll = () => { if (sq) return; sq = true; requestAnimationFrame(() => { sq = false; descent(); kinScroll(); rail(); }); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
  // ================= boot =================
  async function boot() {
    if (!(await load())) { const msg = '<div class="empty">Can\'t reach Hyperliquid right now. Trying again in a few seconds…</div>'; $('#bb').innerHTML = msg; $('#tp').innerHTML = msg; $('#obi').innerHTML = msg; setTimeout(boot, 8000); return; }
    orbit(); counts(); miniHeat(); money(); if (RI >= 0) regionCard(RI); if (TI >= 0) tourCard(TI); feed(); bells(); mids(); board(); TWN.build(); bookTabs();
    setInterval(mids, 5000); setInterval(() => { bells(); }, 10 * 60e3);
    setInterval(async () => { if (document.hidden) return; if (await load()) { orbit(); bookTabs(); money(); } }, 60000);
  }
  boot();
})();
