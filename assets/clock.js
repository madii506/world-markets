// world · Clock: a 24-hour dial of every exchange in your time, the next bells, the week, and your day.
(() => {
  const { $, $$, esc } = M, NOW = () => Date.now(), two = v => String(v).padStart(2, '0');
  const ORDER = ['NYSE', 'TSX', 'B3', 'LSE', 'XETRA', 'JSE', 'NSE', 'SSE', 'HKEX', 'KRX', 'TSE', 'ASX'], EXO = ORDER.map(k => W.BYK[k]);
  const AB = { NYSE: 'NY', TSX: 'TOR', B3: 'SAO', LSE: 'LON', XETRA: 'FRA', JSE: 'JNB', NSE: 'MUM', SSE: 'SHA', HKEX: 'HKG', KRX: 'SEL', TSE: 'TYO', ASX: 'SYD' };
  const myHM = t => { const d = new Date(t); return two(d.getHours()) + ':' + two(d.getMinutes()); };
  const myDay = t => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(t).getDay()];
  try { $('#tz').textContent = Intl.DateTimeFormat().resolvedOptions().timeZone.replace('_', ' '); } catch (e) { }
  // ---- the dial: angle = your local time of day; rings from the outside in
  const C = 300, R0 = 232, RW = 10, GAP = 14, svg = $('#dial');
  const ang = t => { const d = new Date(t); return ((d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60) / 1440) * 360; };
  const pt = (a, r) => [C + r * Math.sin(a * Math.PI / 180), C - r * Math.cos(a * Math.PI / 180)];
  function arc(a0, a1, r) { let d = a1 - a0; if (d <= 0) d += 360; const [x0, y0] = pt(a0, r), [x1, y1] = pt(a0 + d, r); return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${d > 180 ? 1 : 0} 1 ${x1.toFixed(1)},${y1.toFixed(1)}`; }
  function dial() {
    const n = NOW(), d0 = new Date(n); d0.setHours(0, 0, 0, 0); const a = d0.getTime(), b = a + 864e5; let h = '';
    for (let i = 0; i < 24; i++) { const [x0, y0] = pt(i * 15, R0 + 12), [x1, y1] = pt(i * 15, R0 + (i % 6 ? 18 : 24)); h += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${i % 6 ? '#26314a' : '#5c6782'}" stroke-width="${i % 6 ? 1 : 2}"/>`;
      if (i % 3 === 0) { const [tx, ty] = pt(i * 15, R0 + 40); h += `<text x="${tx}" y="${ty + 4}" text-anchor="middle" font-size="12" fill="#8f9ab0">${two(i)}</text>`; } }
    // night shading of your own day (where the sun is down for you is unknown; we shade 18:00-06:00 lightly)
    EXO.forEach((e, i) => { const r = R0 - i * GAP; h += `<circle class="ring" cx="${C}" cy="${C}" r="${r}" stroke-width="${RW}"/>`;
      const ss = W.sessions(e, n, 1, 1).filter(s => s.b > a && s.a < b);
      // one label per exchange, on its longest arc (lunch splits some days in two)
      const span = s => { const a0 = ang(Math.max(s.a, a)), a1 = Math.min(s.b, b) >= b ? 359.9 : ang(Math.min(s.b, b)); return (a1 - a0 + 360) % 360; }, best = ss.reduce((m, s) => (!m || span(s) > span(m)) ? s : m, null);
      ss.forEach(s => { const s0 = Math.max(s.a, a), s1 = Math.min(s.b, b), on = s.a <= n && n < s.b, past = s.b <= n, a0 = ang(s0), a1 = s1 >= b ? 359.9 : ang(s1);
        h += `<g data-k="${e.k}"><path class="arc" d="${arc(a0, a1, r)}" stroke="${on ? '#45e6a0' : past ? 'rgba(69,230,160,.28)' : 'rgba(127,163,255,.55)'}" stroke-width="${RW}"/>`;
        const mid = (a0 + ((a1 - a0 + 360) % 360) / 2), [lx, ly] = pt(mid, r); if (s === best && ((a1 - a0 + 360) % 360) > 18) h += `<text x="${lx}" y="${ly + 3}" text-anchor="middle" font-size="8" font-weight="600" fill="${on ? '#04140c' : '#e9eef6'}" style="pointer-events:none">${AB[e.k]}</text>`; h += '</g>'; }); });
    const ha = ang(n), [hx, hy] = pt(ha, R0 + 10), [ix, iy] = pt(ha, 70);
    h += `<line x1="${ix}" y1="${iy}" x2="${hx}" y2="${hy}" stroke="#ffd59a" stroke-width="2"/><circle cx="${hx}" cy="${hy}" r="5" fill="#ffd59a"/>`;
    const open = EXO.filter(e => W.state(e, n).open).length, d = new Date(n);
    h += `<text x="${C}" y="${C - 6}" text-anchor="middle" font-size="44" fill="#e9eef6" font-weight="500">${two(d.getHours())}:${two(d.getMinutes())}</text>`;
    h += `<text x="${C}" y="${C + 22}" text-anchor="middle" font-size="12" fill="#8f9ab0">${open} of 12 exchanges open</text>`;
    svg.innerHTML = h;
  }
  // ---- the next bells
  function events() {
    const n = NOW(), E = [];
    EXO.forEach(e => W.sessions(e, n, 0, 3).forEach((s, i, arr) => { const prev = arr[i - 1], lunchEnd = prev && !prev.last && s.a - prev.b < 4 * 3600e3;
      if (s.a > n) E.push({ t: s.a, e, ty: lunchEnd ? 'lu' : 'op', w: lunchEnd ? 'back from lunch' : 'opens' });
      if (s.b > n) E.push({ t: s.b, e, ty: s.last ? 'cl' : 'lu', w: s.last ? 'closes' : 'breaks for lunch' }); }));
    E.sort((x, y) => x.t - y.t); const L = E.slice(0, 14);
    $('#ev').innerHTML = L.map(x => { const p = W.parts(x.e.tz, x.t), soon = x.t - n < 15 * 60e3;
      return `<div class="ev${soon ? ' soon' : ''}" data-k="${x.e.k}"><span class="cd" data-t="${x.t}">${W.dur(x.t - n)}</span><div class="wh"><b>${esc(x.e.city)} ${x.w}</b><small>${W.hhmm(p)} there · ${myDay(x.t)} ${myHM(x.t)} your time</small></div><span class="ty ${x.ty}">${x.ty === 'op' ? 'OPEN' : x.ty === 'cl' ? 'CLOSE' : 'LUNCH'}</span></div>`; }).join('');
    $('#nn').textContent = L.length ? 'next in ' + W.dur(L[0].t - n) : '';
    $$('#ev .ev').forEach(el => { el.addEventListener('mouseenter', () => $$(`#dial g[data-k="${el.dataset.k}"]`).forEach(g => g.classList.add('hl'))); el.addEventListener('mouseleave', () => $$('#dial g.hl').forEach(g => g.classList.remove('hl'))); });
  }
  function cd() { const n = NOW(); $$('#ev .cd').forEach(el => { const t = +el.dataset.t; el.textContent = t > n ? W.dur(t - n) : 'now'; }); }
  // ---- the week
  function week() {
    const n = NOW(), ny = W.BYK.NYSE, syd = W.BYK.ASX;
    const fri = W.sessions(ny, n, 0, 7).filter(s => s.last && s.b > n && new Date(s.b).getUTCDay() === 5)[0] || W.sessions(ny, n, 0, 7).filter(s => s.b > n).pop();
    const nyS = W.state(ny, n), weekend = !nyS.open && [6, 0].includes(W.parts(ny.tz, n).wd) || (W.parts(ny.tz, n).wd === 5 && n > (fri ? fri.b : 0));
    const mon = W.sessions(syd, n, 0, 8).find(s => s.a > n && new Date(s.a).getUTCDay() <= 1 || false);
    $('#w1').textContent = weekend ? 'Weekend' : fri ? W.dur(fri.b - n) : '—'; $('#w1b').textContent = weekend ? 'Every exchange on the list is shut' : 'New York, Friday 16:00';
    const firstOpen = W.EX.map(e => W.state(e, n)).filter(s => !s.open && s.until).sort((x, y) => x.until - y.until)[0];
    $('#w2').textContent = weekend && firstOpen ? W.dur(firstOpen.until - n) : mon ? W.dur(mon.a - n) : '—'; $('#w2b').textContent = 'Sydney opens the week';
    const d = new Date(n); $('#w3').textContent = two(d.getHours()) + ':' + two(d.getMinutes()) + ':' + two(d.getSeconds()); $('#w3b').textContent = d.toDateString();
  }
  // ---- your day
  function yourDay() {
    const n = NOW();
    $('#yd').innerHTML = `<h4>Regular sessions in your time · today and tomorrow</h4><div class="wth"><span>Exchange</span><span>Local hours</span><span>Status</span><span>Your time</span><span></span></div>` + EXO.map(e => {
      const s = W.state(e, n), ss = W.sessions(e, n, 0, 2).filter(x => x.b > n).slice(0, 2);
      const loc = e.S.map(([a, b]) => `${two(Math.floor(a / 60))}:${two(a % 60)}–${two(Math.floor(b / 60))}:${two(b % 60)}`).join(', ');
      return `<div class="wr"><div class="mn"><div><b>${esc(e.city)}</b><small>${esc(e.name)}</small></div></div><div class="sb"><small>local</small>${loc}</div>
        <div class="ch"><span class="pill ${s.open ? 'o' : s.lunch ? 'l' : ''}">${s.open ? 'OPEN' : s.lunch ? 'LUNCH' : 'CLOSED'}</span></div><div class="px">${ss.map(x => `${myDay(x.a)} ${myHM(x.a)}–${myHM(x.b)}`).join('<br>') || '—'}</div><span></span></div>`; }).join('');
  }
  dial(); events(); week(); yourDay();
  setInterval(() => { if (document.hidden) return; cd(); week(); }, 1000);
  setInterval(() => { if (document.hidden) return; dial(); events(); }, 30000);
  setInterval(() => { if (!document.hidden) yourDay(); }, 60000);
})();
