// world: the place and the hours behind every market. Which exchange a stock follows, whether that city's exchange is
// open, when its bell rings next, where the sun is, and what a market did since its home exchange closed.
// Regular weekday sessions only; exchange holidays are not included.
window.W = (() => {
  const rad = Math.PI / 180;
  const EX = [
    { k: 'NYSE', city: 'New York', name: 'NYSE and Nasdaq', lat: 40.71, lon: -74.01, tz: 'America/New_York', S: [[570, 960]] },
    { k: 'TSX', city: 'Toronto', name: 'Toronto Stock Exchange', lat: 43.65, lon: -79.38, tz: 'America/Toronto', S: [[570, 960]] },
    { k: 'B3', city: 'São Paulo', name: 'B3', lat: -23.55, lon: -46.63, tz: 'America/Sao_Paulo', S: [[600, 1015]] },
    { k: 'LSE', city: 'London', name: 'London Stock Exchange', lat: 51.51, lon: -0.09, tz: 'Europe/London', S: [[480, 990]] },
    { k: 'XETRA', city: 'Frankfurt', name: 'Xetra', lat: 50.11, lon: 8.68, tz: 'Europe/Berlin', S: [[540, 1050]] },
    { k: 'JSE', city: 'Johannesburg', name: 'Johannesburg Stock Exchange', lat: -26.2, lon: 28.05, tz: 'Africa/Johannesburg', S: [[540, 1020]] },
    { k: 'NSE', city: 'Mumbai', name: 'National Stock Exchange of India', lat: 19.08, lon: 72.88, tz: 'Asia/Kolkata', S: [[555, 930]] },
    { k: 'SSE', city: 'Shanghai', name: 'Shanghai Stock Exchange', lat: 31.23, lon: 121.47, tz: 'Asia/Shanghai', S: [[570, 690], [780, 900]] },
    { k: 'HKEX', city: 'Hong Kong', name: 'Hong Kong Exchanges', lat: 22.28, lon: 114.16, tz: 'Asia/Hong_Kong', S: [[570, 720], [780, 960]] },
    { k: 'KRX', city: 'Seoul', name: 'Korea Exchange', lat: 37.57, lon: 126.98, tz: 'Asia/Seoul', S: [[540, 930]] },
    { k: 'TSE', city: 'Tokyo', name: 'Tokyo Stock Exchange', lat: 35.68, lon: 139.69, tz: 'Asia/Tokyo', S: [[540, 690], [750, 930]] },
    { k: 'ASX', city: 'Sydney', name: 'Australian Securities Exchange', lat: -33.87, lon: 151.21, tz: 'Australia/Sydney', S: [[600, 960]] }];
  const BYK = Object.fromEntries(EX.map(e => [e.k, e]));
  const vec = (lat, lon) => [Math.cos(lat * rad) * Math.cos(lon * rad), Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad)];
  EX.forEach(e => { e.v = vec(e.lat, e.lon); });
  // the home of every market: stocks and indices follow an exchange; metals, oil and FX have a benchmark city; crypto has none
  const VEN = { KRX: ['SMSN', 'SKHX', 'SKHY', 'HYUNDAI', 'KR200', 'KOSPI'], TSE: ['JP225', 'NIKKEI', 'SOFTBANK', 'KIOXIA'], XETRA: ['DAX'], HKEX: ['TCNT', 'XIAOMI', 'HSI'], SSE: ['CAMBRICON'], NSE: ['NIFTY', 'RELIANCE'] };
  const V = {}; Object.entries(VEN).forEach(([k, a]) => a.forEach(s => { V[s] = k; }));
  const PRIVATE = new Set(['ANT', 'ANTH', 'OAI', 'OPENAI', 'SPCX', 'SPACEX', 'SHEIN', 'OURA', 'JIO', 'CXMT', 'UNITREE']);
  const ALWAYS = new Set(['10Y', '30Y', '2Y', 'TOTAL2', 'OTHERS', 'BTCD', 'BVIV']);
  const HUB = { GOLD: 'LSE', SILVER: 'LSE', PLATINUM: 'LSE', PALLADIUM: 'LSE', COPPER: 'LSE', BRENTOIL: 'LSE', CL: 'NYSE', USOIL: 'NYSE', NATGAS: 'NYSE', HO: 'NYSE', WHEAT: 'NYSE', CORN: 'NYSE', URANIUM: 'NYSE' };
  const NAMES = { ANT: 'Anthropic (pre-IPO)', SKHY: 'SK hynix', DRAM: 'Memory chips ETF', SNDK: 'SanDisk', UNITREE: 'Unitree (pre-IPO)' };
  // what kind of home a market has: { kind: 'exchange'|'hub'|'private'|'always'|'crypto', ex }
  function home(r) {
    if (!r) return { kind: 'crypto', ex: null };
    if (r.cat === 'Crypto') return { kind: 'crypto', ex: null };
    const s = r.sym;
    if (PRIVATE.has(s) || /pre-IPO/.test(r.name || '')) return { kind: 'private', ex: null };
    if (ALWAYS.has(s)) return { kind: 'always', ex: null };
    if (r.cat === 'Commodities') return { kind: 'hub', ex: BYK[HUB[s] || 'LSE'] };
    if (r.cat === 'FX') return { kind: 'hub', ex: BYK.LSE };
    return { kind: 'exchange', ex: BYK[V[s] || 'NYSE'] };
  }
  const nameOf = r => NAMES[r.sym] || r.name;
  // ---- clocks
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], FMT = {};
  function parts(tz, t) {
    const f = FMT[tz] || (FMT[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short' }));
    const p = {}; f.formatToParts(new Date(t)).forEach(x => { p[x.type] = x.value; });
    return { y: +p.year, mo: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second, wd: WD.indexOf(p.weekday) };
  }
  const off = (tz, t) => { const p = parts(tz, t); return Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) - Math.floor(t / 1000) * 1000; };
  function wall(tz, y, mo, d, min) { const g = Date.UTC(y, mo - 1, d, 0, min); let t = g - off(tz, g); const o2 = off(tz, t); if (g - o2 !== t) t = g - o2; return t; }
  // every session of the days around now, as absolute times
  function sessions(e, now = Date.now(), back = 6, fwd = 6) {
    const p = parts(e.tz, now), out = [];
    for (let k = -back; k <= fwd; k++) {
      const dt = new Date(Date.UTC(p.y, p.mo - 1, p.d + k)), wd = dt.getUTCDay(); if (wd === 0 || wd === 6) continue;
      const y = dt.getUTCFullYear(), mo = dt.getUTCMonth() + 1, d = dt.getUTCDate();
      e.S.forEach(([a, b], i) => out.push({ a: wall(e.tz, y, mo, d, a), b: wall(e.tz, y, mo, d, b), last: i === e.S.length - 1 }));
    }
    return out.sort((x, y) => x.a - y.a);
  }
  // state of an exchange right now: open / lunch / closed, the next change, and the last closing bell
  function state(e, now = Date.now()) {
    const ss = sessions(e, now); let cur = null, next = null, bell = null;
    for (const s of ss) { if (s.a <= now && now < s.b) cur = s; if (s.a > now && !next) next = s; if (s.last && s.b <= now) bell = s.b; }
    const lt = parts(e.tz, now);
    if (cur) return { open: true, lunch: false, until: cur.b, nextOpen: next ? next.a : null, bell, local: lt };
    const prevS = ss.filter(s => s.b <= now).pop(), lunch = !!(prevS && !prevS.last && next && next.a - prevS.b < 4 * 3600e3 && parts(e.tz, prevS.b).d === lt.d);
    return { open: false, lunch, until: next ? next.a : null, nextOpen: next ? next.a : null, bell, local: lt };
  }
  const hhmm = p => String(p.h).padStart(2, '0') + ':' + String(p.mi).padStart(2, '0');
  function dur(ms) { if (ms == null || !isFinite(ms)) return '—'; const m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60;
    return d ? `${d}d ${h}h` : h ? `${h}h ${String(mi).padStart(2, '0')}m` : `${mi}m`; }
  function ago(ms) { return dur(ms) + ' ago'; }
  // ---- the sun: the point on Earth where it is overhead right now
  function sun(now = Date.now()) {
    const d = new Date(now), y0 = Date.UTC(d.getUTCFullYear(), 0, 0), doy = (now - y0) / 864e5;
    const decl = -23.44 * Math.cos(2 * Math.PI / 365 * (doy + 10)), B = 2 * Math.PI * (doy - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    const h = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600; let lon = -15 * (h - 12) - eot / 4; lon = ((lon + 540) % 360) - 180;
    return { lat: decl, lon, v: vec(decl, lon) };
  }
  const daylight = (e, s = sun()) => e.v[0] * s.v[0] + e.v[1] * s.v[1] + e.v[2] * s.v[2];
  // ---- since the bell: Hyperliquid's own price at the moment the home exchange closed, from 30-minute candles
  const BK = 'world:bell:';
  const cget = k => { try { const v = JSON.parse(localStorage.getItem(BK + k)); return v; } catch (e) { return null; } };
  const cset = (k, v) => { try { localStorage.setItem(BK + k, JSON.stringify(v)); } catch (e) { } };
  let Q = Promise.resolve();
  const slot = ms => (Q = Q.then(() => new Promise(r => setTimeout(r, ms))));
  async function bellPath(coin, bell, path = false) {
    const k = coin + '@' + bell, c = cget(k);
    if (c && (!path || (c.path && Date.now() - c.at < 5 * 60e3))) return c;
    await slot(140);
    const raw = await M.info({ type: 'candleSnapshot', req: { coin, interval: '30m', startTime: bell - 30 * 60e3, endTime: Date.now() } });
    const cs = (raw || []).map(x => ({ t: +x.t, c: +x.c })).filter(x => x.c > 0).sort((a, b) => a.t - b.t);
    let at = cs.filter(x => x.t + 30 * 60e3 <= bell).pop(); if (!at) at = cs[0];
    if (!at) return null;
    const v = { px: at.c, path: cs.filter(x => x.t >= bell - 30 * 60e3).map(x => x.c), at: Date.now() }; cset(k, v); return v;
  }
  return { EX, BYK, vec, home, nameOf, parts, sessions, state, hhmm, dur, ago, sun, daylight, bellPath, rad };
})();
