// world start: you are in orbit. The live Earth turns under the wordmark with clouds drifting over it, city lights
// flickering, the northern lights over the pole and storms flashing on the night side. The real sun sits behind the planet,
// the Moon goes round and slips behind it, satellites circle with their strobes blinking, light trails fly between the
// twelve exchange cities, shooting stars and a comet cross deep space. On arrival the stars streak in as if dropping out
// of warp. Trades on Hyperliquid rise off the cities whose markets they hit.
(() => {
  const { $ } = M, RM = M.RM, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const st = $('#st'), sp = $('#space'), ob = $('#orbit'), ctr = $('#ctr'), mob = () => innerWidth <= 760;
  // ---- where the planet sits (the loop below floats it a little every frame)
  let G = { cx: 0, cy: 0, R: 1 }, PCX = 0, PCY = 0, PR = 1;
  function layout(g) {
    const m = g.w <= 760, R = m ? Math.min(g.w * .47, g.h * .31) : Math.min(g.w * .275, g.h * .39), cy = m ? g.h * .47 : g.h * .5;
    G = { cx: g.w / 2, cy, R }; st.style.setProperty('--cy', cy + 'px'); return { cx: G.cx, cy, R: R * (RM ? 1 : .55) };
  }
  const sun0 = W.sun();
  const E = Earth($('#earth'), $('#earthFx'), { lat: 20, lon: sun0.lon + 128, spin: 1.1, labels: false, clear: true, clouds: true, aurora: true, ring: false, fit: layout });
  if (!E) st.classList.add('nogl');
  // ---- the two space canvases: #space behind the planet, #orbit in front of it
  const bx = sp.getContext('2d'), fx = ob.getContext('2d'); let dpr = 1, SW = 0, SH = 0, MW = null;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 2;
  function size() {
    const r = st.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, mob() ? 1.5 : 1.75); SW = r.width; SH = r.height;
    for (const c of [sp, ob]) { c.width = Math.round(SW * dpr); c.height = Math.round(SH * dpr); }
    if (!E) layout({ w: SW, h: SH }); milky();
  }
  // the Milky Way: thousands of faint stars in a band, a thin haze, dark dust lanes cut through it
  function milky() {
    seed = 23; const L = Math.round(Math.hypot(SW, SH) * 1.12), c = document.createElement('canvas'); c.width = c.height = Math.max(64, Math.round(L * Math.min(dpr, 1.25))); const k = c.width / L, x = c.getContext('2d'), n = mob() ? 4200 : 8200;
    x.scale(k, k);
    for (let i = 0; i < 26; i++) { const u = rnd(), cx0 = u * L, cy0 = L / 2 + gauss() * L * .03, rr = L * (.07 + rnd() * .09), col = ['150,170,255', '190,160,255', '255,196,160', '160,200,255'][i % 4];
      const g = x.createRadialGradient(cx0, cy0, 0, cx0, cy0, rr); g.addColorStop(0, `rgba(${col},${(.02 + rnd() * .022).toFixed(3)})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(cx0 - rr, cy0 - rr, rr * 2, rr * 2); }
    for (let i = 0; i < n; i++) { const u = rnd(), v = gauss() * L * .075 * (.6 + .8 * Math.sin(u * Math.PI)), a = .04 + Math.pow(rnd(), 3) * .5, r = .35 + rnd() * .75, w = rnd();
      x.fillStyle = w < .1 ? `rgba(255,222,196,${a.toFixed(3)})` : w < .22 ? `rgba(176,200,255,${a.toFixed(3)})` : `rgba(226,232,255,${a.toFixed(3)})`; x.beginPath(); x.arc(u * L, L / 2 + v, r, 0, TAU); x.fill(); }
    x.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 60; i++) { const u = i / 60, cx0 = u * L, cy0 = L / 2 + Math.sin(u * 7.3) * L * .012 + L * .006, rr = L * (.012 + rnd() * .02), g = x.createRadialGradient(cx0, cy0, 0, cx0, cy0, rr);
      g.addColorStop(0, `rgba(0,0,0,${(.25 + rnd() * .25).toFixed(3)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx0 - rr, cy0 - rr, rr * 2, rr * 2); }
    MW = { c, L };
  }
  size(); addEventListener('resize', size);
  // ---- the starfield: real depth, so the arrival can streak like a jump out of warp
  seed = 7; const NS = mob() ? 420 : 780, S = [];
  const mk = far => { const a = rnd() * TAU, d = Math.sqrt(rnd()) * (far ? 1.25 : 1.6); return { x: Math.cos(a) * d, y: Math.sin(a) * d, z: far ? 1 : .06 + rnd() * .94, m: rnd(), tw: rnd() * TAU, sp: .4 + rnd() * 1.8, c: rnd() }; };
  for (let i = 0; i < NS; i++) S.push(mk(false));
  const dust = Array.from({ length: mob() ? 22 : 40 }, () => ({ x: rnd(), y: rnd(), d: .25 + rnd() * .75 }));
  // ---- the Moon: a crater sprite, shaded toward the sun every frame
  const MOON = (() => { const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'), r = 76; seed = 41;
    const g = x.createRadialGradient(64, 62, 8, 80, 80, r); g.addColorStop(0, '#e9e6df'); g.addColorStop(1, '#a8a49c'); x.fillStyle = g; x.beginPath(); x.arc(80, 80, r, 0, TAU); x.fill();
    x.save(); x.beginPath(); x.arc(80, 80, r, 0, TAU); x.clip();
    [[58, 64, 26], [96, 54, 18], [92, 98, 22], [62, 104, 14], [112, 82, 12]].forEach(([a, b, s]) => { x.fillStyle = 'rgba(96,94,90,.26)'; x.beginPath(); x.ellipse(a, b, s, s * .8, .4, 0, TAU); x.fill(); });
    for (let i = 0; i < 34; i++) { const a = 14 + rnd() * 132, b = 14 + rnd() * 132, s = 1.5 + Math.pow(rnd(), 2) * 9; x.fillStyle = 'rgba(80,78,74,.32)'; x.beginPath(); x.arc(a, b, s, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,255,250,.22)'; x.lineWidth = .9; x.beginPath(); x.arc(a - .6, b - .6, s, Math.PI * .9, Math.PI * 1.7); x.stroke(); }
    x.restore(); return c; })();
  // ---- satellites on tilted orbits round the planet (their far side passes behind it); no orbit lines, just the craft
  const SAT = [{ r: 1.12, tilt: .2, roll: -.34, per: 23, ph: .4 }, { r: 1.25, tilt: .55, roll: .66, per: 31, ph: 2.3 }, { r: 1.41, tilt: 1.12, roll: .16, per: 40, ph: 4.2 }, { r: 1.62, tilt: 1.36, roll: -.92, per: 54, ph: 1.2 }, { r: 1.08, tilt: .9, roll: 1.4, per: 19, ph: 5.1 }];
  const satPt = (s, th) => { const r = PR * s.r, x0 = r * Math.cos(th), y0 = r * Math.sin(th) * Math.sin(s.tilt), z = Math.sin(th) * Math.cos(s.tilt), c = Math.cos(s.roll), sn = Math.sin(s.roll); return [PCX + x0 * c - y0 * sn, PCY - (x0 * sn + y0 * c), z]; };
  const behind = (x, y, z) => z < 0 && Math.hypot(x - PCX, y - PCY) < PR * 1.012;
  // a point on the planet (unit vector), lifted above the surface, on screen
  const lifted = (v, lift) => { const p = E.project(v); return [PCX + (p.x - PCX) * lift, PCY + (p.y - PCY) * lift, p.z]; };
  // ---- light trails between the exchange cities, storms on the night side, shooting stars, a comet
  const ARCS = [], STORM = [], MET = [], COMET = { t0: 7, d: 16 }; let nArc = 2.6, nStorm = 2.2, nMet = 3.2;
  function spawnArc(t) {
    for (let k = 0; k < 8; k++) { const a = W.EX[(Math.random() * W.EX.length) | 0], b = W.EX[(Math.random() * W.EX.length) | 0]; if (a === b) continue;
      const om = Math.acos(clamp(dot(a.v, b.v), -1, 1)); if (om < .25) continue; if (E.project(a.v).z < 0 && E.project(b.v).z < 0) continue;
      ARCS.push({ a: a.v, b: b.v, om, t0: t, d: 1.8 + om * .9 }); return; }
  }
  function spawnStorm(t) {
    const sv = W.sun().v;
    for (let k = 0; k < 10; k++) { const la = (Math.random() * 2 - 1) * 30, lo = Math.random() * 360 - 180, v = W.vec(la, lo); if (dot(v, sv) > -.12 || E.project(v).z < .3) continue;
      STORM.push({ v, t0: t, n: 1 + ((Math.random() * 3) | 0), s: .7 + Math.random() * .7 }); return; }
  }
  // ---- the pointer leans the whole scene (on touch screens the camera drifts by itself)
  let tx = 0, ty = 0, mx = 0, my = 0, lastMove = -1e9;
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; lastMove = performance.now(); }, { passive: true });
  // ---- the loop
  const T0 = performance.now(), WARP = 1.9; let last = T0, rot = 0;
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) { last = now; return; }
    const t = (now - T0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    if (now - lastMove > 4000) { tx = Math.sin(t * .07) * .22; ty = Math.sin(t * .053) * .14; }
    const ease = RM ? 1 : Math.min(1, dt * 2.4); mx += (tx - mx) * ease; my += (ty - my) * ease;
    // the planet: arrives from a distance, then floats and breathes
    const zin = RM ? 1 : 1 - Math.pow(1 - clamp((t - .2) / 2.3), 3), br = RM ? 1 : 1 + .012 * Math.sin(t * .11);
    PR = G.R * (.55 + .45 * zin) * br; PCX = G.cx - mx * 16 + (RM ? 0 : Math.sin(t * .21) * 3); PCY = G.cy - my * 11 + (RM ? 0 : Math.sin(t * .17) * 5);
    if (E) E.place(PCX, PCY, PR);
    ctr.style.setProperty('--px', (-mx * 9).toFixed(2) + 'px'); ctr.style.setProperty('--py', (-my * 7).toFixed(2) + 'px');
    // ---------- behind the planet
    const b = bx; b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, SW, SH);
    const bg = b.createRadialGradient(PCX, PCY, PR * .6, PCX, PCY, Math.hypot(SW, SH) * .7); bg.addColorStop(0, '#081028'); bg.addColorStop(.45, '#040817'); bg.addColorStop(1, '#010208'); b.fillStyle = bg; b.fillRect(0, 0, SW, SH);
    rot += (RM ? 0 : .0045) * dt;
    if (MW) { b.save(); b.globalAlpha = RM ? 1 : clamp((t - .6) / 1.6); b.translate(SW / 2 - mx * 10, SH / 2 - my * 8); b.rotate(-.46 + rot); b.drawImage(MW.c, -MW.L / 2, -MW.L / 2, MW.L, MW.L); b.restore(); }
    // stars: during the arrival they rush past, after that they hang almost still and drift
    const wu = clamp(t / WARP), vz = RM ? 0 : 2.6 * Math.pow(1 - wu, 2.4) + .004, F = Math.max(SW, SH) * .52, cr = Math.cos(rot), sr = Math.sin(rot);
    for (const s of S) {
      const z0 = s.z; s.z -= vz * dt * (.35 + .65 * s.m);
      const ox = G.cx - mx * (1 - s.z) * 30, oy = G.cy - my * (1 - s.z) * 20, xr = s.x * cr - s.y * sr, yr = s.x * sr + s.y * cr;
      const px = ox + xr / s.z * F, py = oy + yr / s.z * F;
      if (s.z < .045 || px < -40 || px > SW + 40 || py < -40 || py > SH + 40) { Object.assign(s, mk(true)); continue; }
      const a = (.22 + .78 * s.m) * (1.05 - s.z * .62) * (RM ? .85 : .72 + .28 * Math.sin(t * s.sp + s.tw)), r = (.45 + 1.15 * s.m) * (1.2 - s.z * .62), col = s.c < .1 ? '255,224,196' : s.c < .22 ? '178,202,255' : '228,234,255';
      if (vz > .05) { const qx = ox + xr / z0 * F, qy = oy + yr / z0 * F; b.strokeStyle = `rgba(${col},${Math.min(1, a * 1.25).toFixed(3)})`; b.lineWidth = r * 1.3; b.beginPath(); b.moveTo(qx, qy); b.lineTo(px, py); b.stroke(); }
      else { b.fillStyle = `rgba(${col},${a.toFixed(3)})`; if (r < .9) b.fillRect(px - r, py - r, r * 2, r * 2); else { b.beginPath(); b.arc(px, py, r, 0, TAU); b.fill(); } }
    }
    // shooting stars across deep space (they pass behind the planet)
    if (!RM && t > WARP + .5) { if (t > nMet) { nMet = t + 1.6 + Math.random() * 3.4; const a = (200 + Math.random() * 45) * Math.PI / 180, v = 650 + Math.random() * 650;
        MET.push({ x: SW * (.15 + Math.random() * .95), y: SH * (Math.random() * .45 - .05), vx: Math.cos(a) * v, vy: -Math.sin(a) * v, t0: t, d: .55 + Math.random() * .5, w: .8 + Math.random() * 1.2 }); }
      for (let i = MET.length - 1; i >= 0; i--) { const m = MET[i], u = (t - m.t0) / m.d; if (u >= 1) { MET.splice(i, 1); continue; }
        const hx = m.x + m.vx * (t - m.t0), hy = m.y + m.vy * (t - m.t0), tl = Math.min(.22, (t - m.t0)), al = Math.sin(u * Math.PI) * .9, g = b.createLinearGradient(hx, hy, hx - m.vx * tl, hy - m.vy * tl);
        g.addColorStop(0, `rgba(235,242,255,${al.toFixed(3)})`); g.addColorStop(1, 'rgba(235,242,255,0)'); b.strokeStyle = g; b.lineWidth = m.w; b.lineCap = 'round'; b.beginPath(); b.moveTo(hx, hy); b.lineTo(hx - m.vx * tl, hy - m.vy * tl); b.stroke(); } }
    // the sun, where it really is: mostly behind the planet, so it rises over the limb as the Earth turns
    let sdx = .7, sdy = -.7;
    if (E) { const p = E.project(W.sun().v), dx = p.x - PCX, dy = p.y - PCY, l = Math.hypot(dx, dy); if (l > 1) { sdx = dx / l; sdy = dy / l; }
      const k = clamp((.3 - p.z) / .45) * (RM ? 1 : clamp((t - .9) / 1.4));
      if (k > 0) { const d = PR * (1.03 + 1.75 * (1 + Math.min(.2, p.z))), sx = clamp(PCX + sdx * d, 24, SW - 24), sy = clamp(PCY + sdy * d, 24, SH - 24), fl = RM ? 1 : .94 + .06 * Math.sin(t * 1.7);
        const g1 = b.createRadialGradient(sx, sy, 0, sx, sy, PR * 1.25); g1.addColorStop(0, `rgba(255,214,160,${(.2 * k * fl).toFixed(3)})`); g1.addColorStop(1, 'rgba(255,214,160,0)'); b.fillStyle = g1; b.fillRect(sx - PR * 1.25, sy - PR * 1.25, PR * 2.5, PR * 2.5);
        const g2 = b.createRadialGradient(sx, sy, 0, sx, sy, 70); g2.addColorStop(0, `rgba(255,246,226,${(.9 * k).toFixed(3)})`); g2.addColorStop(.12, `rgba(255,232,196,${(.55 * k * fl).toFixed(3)})`); g2.addColorStop(1, 'rgba(255,220,180,0)'); b.fillStyle = g2; b.beginPath(); b.arc(sx, sy, 70, 0, TAU); b.fill();
        b.save(); b.translate(sx, sy); b.rotate(t * .025); for (let i = 0; i < 6; i++) { const len = (i % 2 ? 90 : 160) * k * fl, g3 = b.createLinearGradient(0, 0, len, 0); g3.addColorStop(0, `rgba(255,240,215,${(.5 * k).toFixed(3)})`); g3.addColorStop(1, 'rgba(255,240,215,0)'); b.strokeStyle = g3; b.lineWidth = 1.1; b.beginPath(); b.moveTo(0, 0); b.lineTo(len, 0); b.stroke(); b.rotate(TAU / 6); }
        b.restore(); b.fillStyle = `rgba(255,255,252,${k.toFixed(3)})`; b.beginPath(); b.arc(sx, sy, 5.5, 0, TAU); b.fill(); }
    }
    // a comet every minute or so, its tail always pointing away from the sun
    if (!RM && t > COMET.t0) { const u = (t - COMET.t0) / COMET.d;
      if (u >= 1) { COMET.t0 = t + 38 + Math.random() * 30; COMET.d = 14 + Math.random() * 6; COMET.dir = Math.random() < .5 ? 1 : -1; COMET.y0 = .08 + Math.random() * .22; COMET.y1 = COMET.y0 + .1 + Math.random() * .25; }
      else { const dir = COMET.dir || 1, x0 = dir > 0 ? -.08 : 1.08, x1 = dir > 0 ? 1.08 : -.08, hx = SW * (x0 + (x1 - x0) * u), hy = SH * ((COMET.y0 || .14) + ((COMET.y1 || .34) - (COMET.y0 || .14)) * u + Math.sin(u * Math.PI) * -.04), al = Math.min(1, Math.sin(u * Math.PI) * 2.2);
        const tlx = -sdx, tly = -sdy, L = 150 + 90 * al;
        for (let i = 0; i < 7; i++) { const sp2 = (i - 3) * .045, ex = hx + (tlx * Math.cos(sp2) - tly * Math.sin(sp2)) * L * (1 - Math.abs(i - 3) * .12), ey = hy + (tlx * Math.sin(sp2) + tly * Math.cos(sp2)) * L * (1 - Math.abs(i - 3) * .12);
          const g = b.createLinearGradient(hx, hy, ex, ey); g.addColorStop(0, `rgba(205,225,255,${(.22 * al).toFixed(3)})`); g.addColorStop(1, 'rgba(205,225,255,0)'); b.strokeStyle = g; b.lineWidth = 2.2 - Math.abs(i - 3) * .3; b.beginPath(); b.moveTo(hx, hy); b.lineTo(ex, ey); b.stroke(); }
        const gh = b.createRadialGradient(hx, hy, 0, hx, hy, 14); gh.addColorStop(0, `rgba(240,248,255,${(.95 * al).toFixed(3)})`); gh.addColorStop(1, 'rgba(200,225,255,0)'); b.fillStyle = gh; b.beginPath(); b.arc(hx, hy, 14, 0, TAU); b.fill(); } }
    // the Moon: one lap every 86 seconds, its far half behind the planet
    const th = 1.1 + (RM ? 0 : t) / 86 * TAU, rm = PR * 1.9, tl = .27, mxp = PCX + rm * Math.cos(th) - mx * 6, myp = PCY - rm * Math.sin(th) * Math.sin(tl) - my * 4, mz = Math.sin(th) * Math.cos(tl), mr = PR * .095 * (1 + .14 * mz);
    const moon = c => { c.save(); c.globalAlpha = RM ? 1 : clamp((t - 1.2) / 1.2); c.beginPath(); c.arc(mxp, myp, mr, 0, TAU); c.clip(); c.drawImage(MOON, mxp - mr * 1.053, myp - mr * 1.053, mr * 2.106, mr * 2.106);
      const sh = c.createRadialGradient(mxp - sdx * mr * .95, myp - sdy * mr * .95, mr * .2, mxp - sdx * mr * .95, myp - sdy * mr * .95, mr * 1.75); sh.addColorStop(0, 'rgba(2,4,10,.94)'); sh.addColorStop(.5, 'rgba(2,4,10,.72)'); sh.addColorStop(1, 'rgba(2,4,10,0)');
      c.fillStyle = sh; c.fillRect(mxp - mr, myp - mr, mr * 2, mr * 2); c.restore(); };
    if (mz < 0) moon(b);
    // ---------- in front of the planet
    const f = fx; f.setTransform(dpr, 0, 0, dpr, 0, 0); f.clearRect(0, 0, SW, SH);
    if (E && !RM && t > 2.4) {
      // storms: lightning flickering inside clouds on the night side
      if (t > nStorm) { nStorm = t + .35 + Math.random() * .9; spawnStorm(t); }
      for (let i = STORM.length - 1; i >= 0; i--) { const s = STORM[i], u = t - s.t0; if (u > .6) { STORM.splice(i, 1); continue; }
        const on = (u < .06) || (s.n > 1 && u > .11 && u < .15) || (s.n > 2 && u > .24 && u < .29); if (!on) continue; const p = E.project(s.v); if (p.z < .1) continue;
        const r = PR * .045 * s.s, g = f.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, 'rgba(235,242,255,.85)'); g.addColorStop(.3, 'rgba(190,210,255,.35)'); g.addColorStop(1, 'rgba(160,190,255,0)'); f.fillStyle = g; f.beginPath(); f.arc(p.x, p.y, r, 0, TAU); f.fill(); }
      // light trails between the exchange cities
      if (t > nArc) { nArc = t + .9 + Math.random() * 1.1; if (ARCS.length < 5) spawnArc(t); }
      for (let i = ARCS.length - 1; i >= 0; i--) { const A = ARCS[i], u = (t - A.t0) / A.d; if (u > 1.5) { ARCS.splice(i, 1); continue; }
        const head = Math.min(1, u), tail = Math.max(0, head - .42 - Math.max(0, u - 1) * 1.2), so = Math.sin(A.om) || 1, N = 36; let prev = null;
        for (let j = 0; j <= N; j++) { const fr = tail + (head - tail) * j / N, k1 = Math.sin((1 - fr) * A.om) / so, k2 = Math.sin(fr * A.om) / so, v = [A.a[0] * k1 + A.b[0] * k2, A.a[1] * k1 + A.b[1] * k2, A.a[2] * k1 + A.b[2] * k2];
          const pt = lifted(v, 1 + .16 * Math.sin(Math.PI * fr) * Math.min(1, A.om)); if (prev && !behind(...prev) && !behind(...pt)) { f.strokeStyle = `rgba(255,213,154,${(.08 + .62 * j / N).toFixed(3)})`; f.lineWidth = 1.4; f.beginPath(); f.moveTo(prev[0], prev[1]); f.lineTo(pt[0], pt[1]); f.stroke(); } prev = pt; }
        if (u < 1 && prev && !behind(...prev)) { f.fillStyle = 'rgba(255,240,210,.95)'; f.beginPath(); f.arc(prev[0], prev[1], 2.2, 0, TAU); f.fill(); } }
    }
    // satellites
    const sa = RM ? 1 : clamp((t - 1.5) / 1.5);
    if (sa > 0) for (const s of SAT) {
      const t0 = s.ph + (RM ? 0 : t) / s.per * TAU, [x, y, z] = satPt(s, t0); if (behind(x, y, z)) continue;
      for (let j = 1; j < 18; j++) { const [qx, qy, qz] = satPt(s, t0 - j * .014); if (behind(qx, qy, qz)) break; f.fillStyle = `rgba(220,232,255,${((1 - j / 18) * .5 * sa).toFixed(3)})`; f.fillRect(qx - .7, qy - .7, 1.4, 1.4); }
      const gl2 = f.createRadialGradient(x, y, 0, x, y, 7); gl2.addColorStop(0, `rgba(230,240,255,${(.5 * sa).toFixed(3)})`); gl2.addColorStop(1, 'rgba(230,240,255,0)'); f.fillStyle = gl2; f.beginPath(); f.arc(x, y, 7, 0, TAU); f.fill();
      f.fillStyle = `rgba(255,255,255,${sa.toFixed(3)})`; f.beginPath(); f.arc(x, y, 1.7 + .5 * Math.max(0, z), 0, TAU); f.fill();
      if (!RM && ((t + s.ph * 3) % 2.3) < .13) { f.fillStyle = 'rgba(255,90,100,.95)'; f.beginPath(); f.arc(x + 3, y - 2, 1.9, 0, TAU); f.fill(); }
    }
    if (mz >= 0) moon(f);
    // space dust drifting past the lens
    if (!RM) for (const d of dust) { d.x -= .0055 * d.d * dt; d.y += .0018 * d.d * dt; if (d.x < -.05) d.x += 1.1; if (d.y > 1.05) d.y -= 1.1;
      const px = d.x * SW - mx * d.d * 70, py = d.y * SH - my * d.d * 50; f.fillStyle = `rgba(200,214,245,${(.06 + .2 * d.d).toFixed(3)})`; f.beginPath(); f.arc(px, py, .6 + d.d * 1.5, 0, TAU); f.fill(); }
  }
  requestAnimationFrame(frame);
  // ---- the live tape: trades rise off their cities, big crypto prints cross the sky
  let ROWS = [], BY = {};
  function onTrade(coin, list, snap) {
    const r = BY[coin]; if (!r || !Array.isArray(list) || snap || !E) return;
    list.forEach(t => { const n = (+t.px) * (+t.sz); if (!(n > 0)) return; const h = W.home(r), k = clamp(Math.log10(n / 1000) / 3);
      if (h.ex) E.pulse(h.ex.v, k, t.side, n >= 50000 ? `${r.sym} ${M.usd(n)}` : ''); else if (n >= 8000) E.meteor(k, t.side); });
  }
  function feed() {
    const pick = new Set(['BTC', 'ETH', 'SOL', 'HYPE']);
    W.EX.forEach(e => ROWS.filter(r => W.home(r).ex === e).slice(0, 2).forEach(r => pick.add(r.coin)));
    ROWS.filter(r => r.cat !== 'Crypto').slice(0, 8).forEach(r => pick.add(r.coin));
    [...pick].filter(c => BY[c]).slice(0, 30).forEach(coin => { let first = true; M.ws.sub({ type: 'trades', coin }, d => { onTrade(coin, Array.isArray(d) ? d : d && d.data, first); first = false; }); });
  }
  async function boot() { try { ROWS = await M.markets(); BY = Object.fromEntries(ROWS.map(r => [r.coin, r])); feed(); } catch (e) { setTimeout(boot, 15000); } }
  boot();
})();
