// world sky: a quiet field of stars behind every page, drifting with the scroll. Big crypto trades on Hyperliquid
// cross it as shooting stars, live (green for buys, red for sells); nothing here is random except where the stars sit.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || window.__sky) return; window.__sky = 1;
  const cv = document.createElement('canvas'); cv.id = 'sky'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
  const x = cv.getContext('2d'), S = [], MT = []; let w = 0, h = 0, dpr = 1, last = 0;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 300; i++) S.push({ x: rnd(), y: rnd(), z: [.06, .14, .3][i % 3], r: [.6, .9, 1.3][i % 3] * (.7 + rnd() * .6), a: .18 + rnd() * .5, tw: rnd() * 6.28, sp: .5 + rnd() * 1.5 });
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; }; size(); addEventListener('resize', size);
  function draw(t) {
    requestAnimationFrame(draw); if (document.hidden || t - last < 30) return; last = t;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); const sy = scrollY;
    for (const s of S) { const py = ((s.y * h - sy * s.z) % h + h) % h, px = s.x * w, a = s.a * (.65 + .35 * Math.sin(t / 1000 * s.sp + s.tw));
      x.fillStyle = `rgba(214,224,246,${a.toFixed(3)})`; x.beginPath(); x.arc(px, py, s.r, 0, 7); x.fill(); }
    for (let i = MT.length - 1; i >= 0; i--) { const m = MT[i], u = (t - m.t0) / m.d; if (u >= 1) { MT.splice(i, 1); continue; }
      const hx = m.x + m.vx * u, hy = m.y + m.vy * u, L = Math.min(1, u * 3) * .3, a = (1 - u) * .85, g = x.createLinearGradient(hx, hy, hx - m.vx * L, hy - m.vy * L);
      g.addColorStop(0, `rgba(${m.c},${a})`); g.addColorStop(1, `rgba(${m.c},0)`); x.strokeStyle = g; x.lineWidth = m.lw; x.lineCap = 'round'; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx - m.vx * L, hy - m.vy * L); x.stroke();
      x.fillStyle = `rgba(255,255,255,${a})`; x.beginPath(); x.arc(hx, hy, m.lw * .7, 0, 7); x.fill(); }
  }
  requestAnimationFrame(draw);
  function meteor(n, side) { if (MT.length > 8) return; const k = Math.max(0, Math.min(1, Math.log10(n / 20000) / 2)), ang = (200 + Math.random() * 35) * Math.PI / 180, sp = 380 + 520 * k;
    MT.push({ x: w * (.2 + Math.random() * .8), y: h * Math.random() * .55, vx: Math.cos(ang) * sp, vy: -Math.sin(ang) * sp * .55 + sp * .3, d: 1000 + 700 * k, lw: 1 + 1.8 * k, t0: performance.now(), c: side === 'B' ? '170,255,215' : '255,185,195' }); }
  if (window.M && M.ws) ['BTC', 'ETH', 'SOL', 'HYPE'].forEach(coin => { let first = true;
    M.ws.sub({ type: 'trades', coin }, d => { if (first) { first = false; return; } (Array.isArray(d) ? d : []).forEach(t => { const n = (+t.px) * (+t.sz); if (n >= 20000) meteor(n, t.side); }); }); });
})();
