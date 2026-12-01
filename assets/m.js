// world shared: nav, Hyperliquid data layer, formatting and small animation helpers.
// Every number on the site comes from Hyperliquid's public API (read in your browser) or /api/top.
const M = (() => {
  const HL = 'https://api.hyperliquid.xyz/info';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  async function info(body) {
    const r = await fetch(HL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('hl ' + r.status);
    return r.json();
  }
  // HIP-3 builder markets (stocks, indices, commodities) come from the xyz deployer on Hyperliquid
  const IDX = new Set(['SP500', 'XYZ100', 'NDX', 'US500', 'USTECH', 'DJI', 'KR200', 'NIKKEI', 'JP225', 'DAX', 'NIFTY', 'EWY', 'EWJ', 'EWZ', 'EWT', 'SMALL2000', 'SOXL', 'SOXS', 'TQQQ', 'KORU', 'MAGS', 'XBI', 'TLT', 'URNM', 'XLE', 'SMH', 'IGV', 'GDX', 'NVDL',
    'TOTAL2', 'OTHERS', 'BTCD', 'BVIV', '10Y', '30Y', '2Y']);
  const CMD = new Set(['GOLD', 'SILVER', 'CL', 'BRENTOIL', 'NATGAS', 'COPPER', 'PLATINUM', 'PALLADIUM', 'URANIUM', 'WHEAT', 'CORN', 'USOIL', 'HO']);
  const FX = new Set(['EUR', 'JPY', 'GBP', 'CHF', 'AUD', 'CAD', 'CNH', 'KRW', 'DXY']);
  const NAMES = { BTC: 'Bitcoin', ETH: 'Ethereum', HYPE: 'Hyperliquid', SOL: 'Solana', XRP: 'XRP', ZEC: 'Zcash', XMR: 'Monero', DOGE: 'Dogecoin', BNB: 'BNB', LINK: 'Chainlink', AAVE: 'Aave', SUI: 'Sui', NEAR: 'Near', UNI: 'Uniswap', ENA: 'Ethena',
    LTC: 'Litecoin', ADA: 'Cardano', AVAX: 'Avalanche', DOT: 'Polkadot', TRX: 'Tron', TON: 'Toncoin', PUMP: 'Pump.fun', FARTCOIN: 'Fartcoin', WLD: 'Worldcoin', TAO: 'Bittensor', ARB: 'Arbitrum', OP: 'Optimism', APT: 'Aptos', SEI: 'Sei', INJ: 'Injective', TIA: 'Celestia', PENGU: 'Pudgy Penguins', BCH: 'Bitcoin Cash', HBAR: 'Hedera', XLM: 'Stellar', ONDO: 'Ondo', LDO: 'Lido', CRV: 'Curve', PENDLE: 'Pendle', JUP: 'Jupiter', VIRTUAL: 'Virtuals', WIF: 'dogwifhat', TRUMP: 'Official Trump', BERA: 'Berachain', KAITO: 'Kaito', ETC: 'Ethereum Classic', FIL: 'Filecoin', ATOM: 'Cosmos', ALGO: 'Algorand',
    SP500: 'S&P 500', XYZ100: 'Nasdaq-style 100', GOLD: 'Gold', SILVER: 'Silver', CL: 'WTI crude oil', BRENTOIL: 'Brent crude oil', NATGAS: 'Natural gas', COPPER: 'Copper', PLATINUM: 'Platinum', PALLADIUM: 'Palladium', HO: 'Heating oil',
    NVDA: 'Nvidia', TSLA: 'Tesla', AAPL: 'Apple', GOOGL: 'Alphabet', MSFT: 'Microsoft', AMZN: 'Amazon', META: 'Meta', AMD: 'AMD', MU: 'Micron', MSTR: 'Strategy', COIN: 'Coinbase', NFLX: 'Netflix', PLTR: 'Palantir', HOOD: 'Robinhood', INTC: 'Intel', ORCL: 'Oracle', AVGO: 'Broadcom', TSM: 'TSMC', SNDK: 'SanDisk', SMSN: 'Samsung', SKHX: 'SK hynix', NBIS: 'Nebius',
    CRCL: 'Circle', COST: 'Costco', LLY: 'Eli Lilly', RIVN: 'Rivian', BABA: 'Alibaba', CRWV: 'CoreWeave', GME: 'GameStop', SOFTBANK: 'SoftBank', HYUNDAI: 'Hyundai', KIOXIA: 'Kioxia', HIMS: 'Hims & Hers', DKNG: 'DraftKings', LITE: 'Lumentum', BX: 'Blackstone', MRVL: 'Marvell', RKLB: 'Rocket Lab', ZM: 'Zoom', EBAY: 'eBay', ARM: 'Arm',
    ASML: 'ASML', BB: 'BlackBerry', DELL: 'Dell', IBM: 'IBM', NOW: 'ServiceNow', WDC: 'Western Digital', NOK: 'Nokia', BE: 'Bloom Energy', QCOM: 'Qualcomm', AMAT: 'Applied Materials', GEV: 'GE Vernova', NET: 'Cloudflare', CRWD: 'CrowdStrike', RDDT: 'Reddit', MRNA: 'Moderna', CVX: 'Chevron', LRCX: 'Lam Research',
    GLW: 'Corning', TTWO: 'Take-Two', ICE: 'Intercontinental Exchange', PANW: 'Palo Alto Networks', COHR: 'Coherent', STX: 'Seagate', VST: 'Vistra', TER: 'Teradyne', CIEN: 'Ciena', MELI: 'MercadoLibre', SMCI: 'Supermicro', SOFI: 'SoFi', CIFR: 'Cipher Mining', IONQ: 'IonQ', GPRO: 'GoPro', TCNT: 'Tencent', XIAOMI: 'Xiaomi', RELIANCE: 'Reliance Industries', CAMBRICON: 'Cambricon', UMC: 'UMC', IREN: 'IREN',
    SPCX: 'SpaceX (pre-IPO)', OAI: 'OpenAI (pre-IPO)', ANTH: 'Anthropic (pre-IPO)', SHEIN: 'Shein (pre-IPO)', OURA: 'Oura (pre-IPO)', JIO: 'Jio Platforms (pre-IPO)', CXMT: 'CXMT (pre-IPO)', MINIMAX: 'MiniMax', ZHIPU: 'Zhipu AI', UNITREE: 'Unitree',
    EWY: 'MSCI Korea ETF', EWJ: 'MSCI Japan ETF', EWZ: 'MSCI Brazil ETF', EWT: 'MSCI Taiwan ETF', SOXL: 'Semis 3x ETF', SOXS: 'Semis 3x bear ETF', TQQQ: 'Nasdaq 3x ETF', KORU: 'Korea 3x ETF', MAGS: 'Magnificent 7 ETF', XBI: 'Biotech ETF', TLT: '20+ year Treasury ETF', URNM: 'Uranium miners ETF', XLE: 'Energy ETF',
    SMH: 'Semiconductor ETF', IGV: 'Software ETF', GDX: 'Gold miners ETF', NVDL: 'Nvidia 2x ETF', KR200: 'KOSPI 200', JP225: 'Nikkei 225', NIFTY: 'Nifty 50', TOTAL2: 'Crypto market cap ex BTC', OTHERS: 'Crypto outside the top 10', BTCD: 'Bitcoin dominance', BVIV: 'Bitcoin volatility index',
    '10Y': 'US 10-year yield', '30Y': 'US 30-year yield', '2Y': 'US 2-year yield', JPY: 'Japanese yen', EUR: 'Euro', GBP: 'British pound' };
  const cat = (dex, sym) => dex === '' ? 'Crypto' : IDX.has(sym) ? 'Indices' : CMD.has(sym) ? 'Commodities' : FX.has(sym) ? 'FX' : 'Stocks';

  let MK = null, MKt = 0, DEXES = null, DEXI = null;
  function markets() { if (MK && Date.now() - MKt < 5000) return MK; MKt = Date.now(); MK = loadMarkets().catch(e => { MK = null; throw e; }); return MK; }
  async function dexes() {
    if (DEXES) return DEXES;
    try { const d = await info({ type: 'perpDexs' }); if (Array.isArray(d)) { DEXI = {}; d.forEach((x, i) => { const n = x && x.name ? x.name : ''; if (!(n in DEXI)) DEXI[n] = i; }); return (DEXES = Object.keys(DEXI)); } } catch (e) { }
    return (DEXES = ['', 'xyz']);
  }
  const DEXNAME = { '': 'Hyperliquid', xyz: 'XYZ', para: 'Paragon', io: 'EntropyIO', mkts: 'Markets by Kinetiq', km: 'Markets by Kinetiq', flx: 'Felix', vntl: 'Ventuals', hyna: 'HyENA', abcd: 'ABCDEx', cash: 'dreamcash' };
  let LIVE = ['', 'xyz'];
  async function loadMarkets() {
    const D = await dexes();
    const got = await Promise.all(D.map(dex => info(dex ? { type: 'metaAndAssetCtxs', dex } : { type: 'metaAndAssetCtxs' }).then(x => [dex, x]).catch(() => [dex, null])));
    if (!got.find(([d, x]) => d === '' && x)) throw new Error('hl main dex unavailable');
    const rows = [];
    for (const [dex, x] of got) { if (!x || !x[0] || !x[0].universe) continue;
      const [meta, ctx] = x; meta.universe.forEach((u, i) => {
        const c = ctx[i]; if (!c || u.isDelisted) return;
        const px = +c.markPx, prev = +c.prevDayPx; if (!(px > 0)) return;
        const sym = u.name.includes(':') ? u.name.split(':')[1] : u.name;
        const ai = dex === '' ? i : DEXI && DEXI[dex] > 0 ? 100000 + DEXI[dex] * 10000 + i : null;
        rows.push({ coin: u.name, sym, dex, ai, dexName: DEXNAME[dex] || dex.toUpperCase(), name: NAMES[sym] || sym, cat: cat(dex, sym), px, prev, ch: prev ? (px - prev) / prev : 0,
          vol: +c.dayNtlVlm || 0, oi: (+c.openInterest || 0) * px, fund: +c.funding || 0, lev: u.maxLeverage, oracle: +c.oraclePx || 0, premium: +c.premium || 0, szDec: u.szDecimals, iso: !!u.onlyIsolated });
      }); }
    LIVE = [...new Set(rows.map(r => r.dex))];
    rows.sort((x, y) => y.vol - x.vol);
    return rows;
  }
  async function mids() {
    const all = await Promise.all(LIVE.map(dex => info(dex ? { type: 'allMids', dex } : { type: 'allMids' }).catch(() => ({}))));
    return Object.assign({}, ...all);
  }
  const IV = { '1m': 6e4, '5m': 3e5, '15m': 9e5, '1h': 36e5, '4h': 144e5, '1d': 864e5, '1w': 6048e5 };
  async function candles(coin, iv = '1h', n = 120) {
    const end = Date.now(); const c = await info({ type: 'candleSnapshot', req: { coin, interval: iv, startTime: end - IV[iv] * n, endTime: end } });
    return c.map(k => ({ t: k.t, o: +k.o, h: +k.h, l: +k.l, c: +k.c, v: +k.v }));
  }
  const book = (coin, nSigFigs) => info(nSigFigs ? { type: 'l2Book', coin, nSigFigs } : { type: 'l2Book', coin });
  const funding = (coin, days = 7) => info({ type: 'fundingHistory', coin, startTime: Date.now() - days * 864e5 });
  const trades = coin => info({ type: 'recentTrades', coin });
  async function account(user) {
    const st = await Promise.all(LIVE.map(dex => info(dex ? { type: 'clearinghouseState', user, dex } : { type: 'clearinghouseState', user }).catch(() => null)));
    if (!st[0]) throw new Error('account unavailable');
    const pos = st.flatMap(x => (x && x.assetPositions) || []).map(p => p.position).filter(p => +p.szi);
    const value = st.reduce((a, x) => a + (x ? +x.marginSummary.accountValue : 0), 0);
    return { value, pos };
  }
  // one shared websocket to Hyperliquid for live streams: trades, books, candles, mids and market stats as they happen.
  // Each stream remembers when it last delivered, so a page polls the REST API only while the socket is down or quiet.
  const ws = (() => {
    const S = new Map(); let so = null, up = false, n = 0, hb = 0, seen = 0;
    const key = q => [q.type, q.coin || '', q.dex || '', q.interval || '', q.nSigFigs || ''].join('|');
    const tx = o => { if (up) try { so.send(JSON.stringify(o)); } catch (e) { } };
    const hit = (f, d) => S.forEach(s => { if (f(s.q)) { s.at = Date.now(); s.cbs.forEach(cb => { try { cb(d); } catch (e) { } }); } });
    function open() {
      if (so || !S.size || typeof WebSocket === 'undefined') return;
      try { so = new WebSocket('wss://api.hyperliquid.xyz/ws'); } catch (e) { so = null; return; }
      so.onopen = () => { up = true; n = 0; seen = Date.now(); S.forEach(s => tx({ method: 'subscribe', subscription: s.q })); clearInterval(hb); hb = setInterval(() => tx({ method: 'ping' }), 25000); };
      so.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } seen = Date.now(); const c = m.channel, d = m.data; if (!d) return;
        if (c === 'trades' && d.length) hit(q => q.type === 'trades' && q.coin === d[0].coin, d);
        else if (c === 'l2Book') hit(q => q.type === 'l2Book' && q.coin === d.coin, d);
        else if (c === 'candle') hit(q => q.type === 'candle' && q.coin === d.s && q.interval === d.i, d);
        else if (c === 'allMids' && d.mids) hit(q => q.type === 'allMids', d.mids);
        else if (c === 'bbo') hit(q => q.type === 'bbo' && q.coin === d.coin, d);
        else if (c === 'activeAssetCtx') hit(q => q.type === 'activeAssetCtx' && q.coin === d.coin, d); };
      so.onclose = () => { up = false; so = null; clearInterval(hb); if (S.size) setTimeout(open, Math.min(30000, 1500 * 2 ** n++)); };
      so.onerror = () => { try { so.close(); } catch (x) { } };
    }
    // several parts of a page can listen to the same stream; it is unsubscribed when the last one lets go
    function sub(q, cb) { const k = key(q); let s = S.get(k); if (!s) { s = { q, cbs: new Set(), at: 0 }; S.set(k, s); tx({ method: 'subscribe', subscription: q }); } s.cbs.add(cb); open();
      return { off() { if (!s.cbs.delete(cb) || s.cbs.size) return; if (S.get(k) === s) { S.delete(k); tx({ method: 'unsubscribe', subscription: s.q }); } }, fresh: ms => Date.now() - s.at < ms }; }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) open(); });
    return { sub, up: () => up && Date.now() - seen < 60000 };
  })();
  // which stock exchange a HIP-3 stock or index follows, and whether that exchange is open right now
  // (regular weekday hours in local time; holidays are not included)
  const EXS = { NYSE: ['New York Stock Exchange', 'America/New_York', [[570, 960]]], KRX: ['Korea Exchange', 'Asia/Seoul', [[540, 930]]],
    TSE: ['Tokyo Stock Exchange', 'Asia/Tokyo', [[540, 690], [750, 930]]], XETRA: ['Xetra', 'Europe/Berlin', [[540, 1050]]] };
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function zone(tz) { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    return { d: WD.indexOf(p.weekday), m: +p.hour * 60 + +p.minute }; }
  function venue(r) { if (!r || (r.cat !== 'Stocks' && r.cat !== 'Indices')) return null; const s = r.sym;
    return ['SMSN', 'SKHX', 'KR200', 'HYUNDAI'].includes(s) ? 'KRX' : ['JP225', 'NIKKEI'].includes(s) ? 'TSE' : s === 'DAX' ? 'XETRA' : 'NYSE'; }
  function session(k) { const [name, tz, S] = EXS[k], z = zone(tz); return { k, name, open: z.d >= 1 && z.d <= 5 && S.some(([a, b]) => z.m >= a && z.m < b), d: z.d, m: z.m }; }
  async function top() { const r = await fetch('/api/top'); if (!r.ok) throw new Error('top ' + r.status); return r.json(); }

  // formatting
  function px(v) {
    if (v == null || !isFinite(v)) return '—';
    const a = Math.abs(v), d = a >= 10000 ? 0 : a >= 1000 ? 1 : a >= 100 ? 2 : a >= 1 ? 3 : a >= 0.01 ? 4 : 6;
    return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  const pct = v => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(2) + '%';
  function usd(v, sign) {
    if (v == null || !isFinite(v)) return '—';
    const a = Math.abs(v), s = v < 0 ? '−' : sign ? '+' : '';
    const t = a >= 1e9 ? (a / 1e9).toFixed(2) + 'B' : a >= 1e6 ? (a / 1e6).toFixed(2) + 'M' : a >= 1e3 ? (a / 1e3).toFixed(1) + 'K' : a.toFixed(0);
    return s + '$' + t;
  }
  const short = a => a ? a.slice(0, 6) + '…' + a.slice(-4) : '';
  // real logos: Hyperliquid serves an icon for every market it lists (HIP-3 ones too, e.g. xyz:NVDA); the ticker shows if one is missing
  const logoIn = (coin, sym) => { const t = String(sym || coin).replace(/^.*:/, '').replace(/[^A-Za-z0-9]/g, '').slice(0, 3), ok = /^[A-Za-z0-9:_-]+$/.test(coin);
    return `<b>${esc(t)}</b>${ok ? `<img src="https://app.hyperliquid.xyz/coins/${coin}.svg" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}`; };
  const logo = (coin, sym, cl = '') => `<span class="ic lg ${cl}">${logoIn(coin, sym)}</span>`;
  const cls = v => v > 0 ? 'up' : v < 0 ? 'dn' : 'mu';

  // animation helpers
  function roll(el, text) {
    if (!el) return; text = String(text); const old = el.dataset.rt != null ? el.dataset.rt : el.textContent; el.dataset.rt = text;
    if (RM || old === text || !old || old === '—') { el.textContent = text; return; }
    const up = parseFloat(text.replace(/[^\d.-]/g, '')) >= parseFloat(old.replace(/[^\d.-]/g, ''));
    const n = Math.max(old.length, text.length), o = old.padStart(n), t = text.padStart(n); el.textContent = '';
    for (let i = 0; i < n; i++) { if (t[i] === ' ' && o[i] === ' ') continue; const s = document.createElement('span'); s.className = 'rl'; s.textContent = t[i];
      el.append(s); if (t[i] !== o[i]) s.animate([{ transform: `translateY(${up ? .55 : -.55}em)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380 + i * 18, easing: 'cubic-bezier(.2,.9,.3,1.15)' }); }
    clearTimeout(el._rt); el._rt = setTimeout(() => { if (el.dataset.rt === text) el.textContent = text; }, 1100);
  }
  function countTo(el, to, fmt, ms = 1200) {
    if (!el) return; if (RM || !isFinite(to)) { el.textContent = fmt(to); return; } const t0 = performance.now();
    const go = T => { const u = Math.min(1, (T - t0) / ms), e = 1 - Math.pow(1 - u, 4); el.textContent = fmt(to * e); if (u < 1) requestAnimationFrame(go); }; requestAnimationFrame(go);
  }
  function flash(el, dir) { if (!el || RM) return; el.classList.remove('flash-up', 'flash-dn'); void el.offsetWidth; el.classList.add(dir > 0 ? 'flash-up' : 'flash-dn'); }
  function reveal(root = document) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .14, rootMargin: '0px 0px -40px 0px' });
    $$('.rv:not(.in)', root).forEach(el => io.observe(el));
  }
  function spark(vals, w = 120, h = 34, up = true) {
    if (!vals || vals.length < 2) return '';
    const mn = Math.min(...vals), mx = Math.max(...vals), k = (mx - mn) || 1;
    const p = vals.map((v, i) => `${(i / (vals.length - 1) * w).toFixed(1)},${(h - 3 - (v - mn) / k * (h - 6)).toFixed(1)}`).join(' ');
    const c = up ? 'var(--up)' : 'var(--dn)';
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" class="spark"><polyline points="${p}" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  }
  const mark = (s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="wg" cx="38%" cy="40%" r="70%"><stop offset="0" stop-color="#16223e"/><stop offset="1" stop-color="#070b16"/></radialGradient></defs><circle cx="50" cy="50" r="38" fill="url(#wg)"/><path d="M50 12 A38 38 0 0 0 50 88" fill="none" stroke="#45e6a0" stroke-width="5" stroke-linecap="round"/><path d="M71 18.5 A38 38 0 0 1 71 81.5" fill="none" stroke="#ffb066" stroke-width="5" stroke-linecap="round"/><circle cx="41" cy="40" r="3.4" fill="#ffd59a"/><circle cx="52" cy="47" r="2.6" fill="#ffd59a"/><circle cx="44" cy="58" r="2.2" fill="#ffd59a"/><circle cx="58" cy="36" r="2" fill="#ffd59a"/></svg>`;

  // nav, the same on every page
  function nav() {
    const page = document.body.dataset.page || 'home';
    const L = [['app', '/app', 'Terminal'], ['earth', '/earth', 'Earth'], ['cities', '/cities', 'Cities'], ['night', '/night', 'Night shift'], ['clock', '/clock', 'Clock'], ['heat', '/heat', 'Heatmap'], ['markets', '/markets', 'Markets'], ['traders', '/traders', 'Traders']];
    const MORE = [['weekend', '/weekend', 'Weekend gap', 'Friday close to Monday open'], ['docs', '/docs', 'Docs', 'A day on Earth, explained'], ['developers', '/developers', 'Developers', 'How every number is fetched'], ['status', '/status', 'Status', 'Every data source, checked live']];
    const mon = MORE.some(([k]) => k === page), mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const h = document.createElement('header'); h.className = 'nav';
    h.innerHTML = `<a class="brand" href="/" aria-label="world home">${mark(26)}world</a>
      <nav class="links">${L.map(([k, href, t]) => `<a href="${href}" class="${k === page ? 'on' : ''}">${t}</a>`).join('')}<div class="more"><button type="button" class="mbt${mon ? ' on' : ''}" aria-expanded="false" aria-haspopup="true">More<i></i></button><div class="mdd" role="menu">${MORE.map(([k, href, t, d]) => `<a href="${href}" role="menuitem" class="${k === page ? 'on' : ''}"><b>${t}</b><small>${d}</small></a>`).join('')}</div></div></nav>
      <div class="cta"><button class="kbtn" type="button" data-kp aria-label="Search markets, cities and pages"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg><span>Search</span><kbd>${mac ? '⌘' : 'Ctrl'} K</kbd></button><button class="btn ghost cbtn" type="button" data-conn>Connect</button><a class="btn" href="/app">Open terminal <span class="ar">→</span></a><button class="menu" aria-label="Menu" aria-expanded="false"><i></i><i></i></button></div>
      <div class="drop">${[...L, ...MORE].map(([k, href, t]) => `<a href="${href}" class="${k === page ? 'on' : ''}">${t}</a>`).join('')}<button type="button" class="dcon" data-kp>Search</button><button type="button" class="dcon" data-conn>Connect</button></div>`;
    document.body.prepend(h);
    const mb = h.querySelector('.menu'); mb.addEventListener('click', () => { const o = h.classList.toggle('mopen'); mb.setAttribute('aria-expanded', o); });
    const mo = h.querySelector('.more'), mbt = h.querySelector('.mbt'); mbt.addEventListener('click', e => { e.stopPropagation(); const o = mo.classList.toggle('open'); mbt.setAttribute('aria-expanded', o); });
    document.addEventListener('click', e => { if (!mo.contains(e.target)) { mo.classList.remove('open'); mbt.setAttribute('aria-expanded', false); } });
    const shut = () => { h.classList.remove('mopen'); mb.setAttribute('aria-expanded', false); };
    document.addEventListener('click', e => { if (h.classList.contains('mopen') && !h.contains(e.target)) shut(); }); addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
    const onScroll = () => h.classList.toggle('solid', scrollY > 30 || (page !== 'home' && page !== 'earth')); onScroll(); addEventListener('scroll', onScroll, { passive: true });
  }
  // connect: world only reads an address (from a browser wallet, or pasted) to show that account's Hyperliquid positions.
  // It never asks a wallet to sign or send anything.
  const WAL = new Map();
  addEventListener('eip6963:announceProvider', e => { const d = e.detail; if (d && d.info && d.provider) WAL.set(d.info.uuid || d.info.name, d); });
  try { dispatchEvent(new Event('eip6963:requestProvider')); } catch (e) { }
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } } };
  const isAddr = a => /^0x[0-9a-f]{40}$/.test(a || '');
  const conn = { get: () => { const a = ls.get('world:conn'); return isAddr(a) ? a : null; }, wallet: () => ls.get('world:wallet') || '' };
  function setConn(a, w, rdns) { a = a ? a.toLowerCase() : null; ls.set('world:conn', a); ls.set('world:wallet', a ? (w || 'Address') : null); ls.set('world:wrdns', a && rdns ? rdns : null); if (a) ls.set('world:addr', JSON.stringify(a)); paintConn(); dispatchEvent(new CustomEvent('world:conn', { detail: a })); }
  // the wallet behind the connected address (none when an address was pasted)
  function provider() { const w = conn.wallet(), r = ls.get('world:wrdns'); if (!conn.get() || !w || w === 'Address') return null;
    for (const d of WAL.values()) if ((r && d.info.rdns === r) || d.info.name === w) return d.provider; return w === 'Browser wallet' ? window.ethereum || null : null; }
  function paintConn() { const a = conn.get(); $$('[data-conn]').forEach(b => { b.classList.toggle('on', !!a); b.innerHTML = a ? `<i class="cdot"></i>${short(a)}` : 'Connect'; b.setAttribute('aria-label', a ? 'Connected ' + a : 'Connect a wallet'); }); }
  function cxOpen() {
    let el = $('#cx'); if (!el) { el = document.createElement('div'); el.id = 'cx'; el.className = 'cx'; document.body.append(el); }
    const a = conn.get(), list = [...WAL.values()], fallback = !list.length && window.ethereum;
    const icon = d => { const u = String(d.info.icon || '').trim(); return /^data:image\/(svg\+xml|png|jpeg|jpg|webp|gif)[;,]/i.test(u) ? `<img src="${esc(u)}" alt="" width="28" height="28">` : `<i>${esc((d.info.name || '?').slice(0, 1))}</i>`; };
    const ws = list.map(d => `<button class="cxb" data-w="${esc(d.info.uuid || d.info.name)}">${icon(d)}<span>${esc(d.info.name)}<small>Detected</small></span><em>${conn.get() && conn.wallet() === d.info.name ? 'Connected' : 'Connect'}</em></button>`).join('')
      + (fallback ? '<button class="cxb" data-w="__eth"><i></i><span>Browser wallet</span><em>Connect</em></button>' : '');
    el.innerHTML = `<div class="cxp" role="dialog" aria-modal="true" aria-label="Connect"><button class="cxx" aria-label="Close">×</button>
      <b class="cxt">${a ? 'Connected' : 'Connect'}</b><p class="cxs">Connecting shares your address, so world can show your positions and P&amp;L. To trade, your wallet approves a trading key on Hyperliquid once: it can place and cancel orders and can never withdraw. world never asks your wallet to send funds.</p>
      ${a ? `<div class="cxc"><span>${esc(conn.wallet())}</span><b class="mono">${short(a)}</b><a class="btn" href="/app?a=${a}">My positions <span class="ar">→</span></a><button class="btn ghost cxd" type="button">Disconnect</button></div>` : ''}
      <div class="cxw">${ws || '<p class="cxn">No browser wallet found here. Paste an address below, or open world in your wallet app\'s browser.</p>'}</div>
      <form class="cxf"><input placeholder="or paste any 0x… address" spellcheck="false" autocomplete="off" aria-label="Hyperliquid address"><button class="btn ghost" type="submit">Use it</button></form>
      <p class="cxe" aria-live="polite"></p></div>`;
    el.hidden = false; requestAnimationFrame(() => el.classList.add('in'));
    const err = t => { $('.cxe', el).textContent = t; };
    el.onclick = async e => {
      if (e.target === el || e.target.closest('.cxx')) return cxClose();
      if (e.target.closest('.cxd')) { setConn(null); return cxClose(); }
      const b = e.target.closest('.cxb'); if (!b) return;
      const d = b.dataset.w === '__eth' ? { provider: window.ethereum, info: { name: 'Browser wallet' } } : WAL.get(b.dataset.w); if (!d) return;
      err('Check your wallet…');
      try { const acc = await d.provider.request({ method: 'eth_requestAccounts' }); const x = acc && acc[0]; if (!x) throw new Error('No account was shared.'); setConn(x, d.info.name, d.info.rdns); cxClose(); }
      catch (x) { err(x && x.code === 4001 ? 'Connection cancelled in your wallet.' : 'Couldn\'t connect: ' + ((x && x.message) || 'unknown error').slice(0, 120)); } };
    $('.cxf', el).onsubmit = e => { e.preventDefault(); const v = $('.cxf input', el).value.trim().toLowerCase(); if (!isAddr(v)) return err('That isn\'t a Hyperliquid address. It starts with 0x and has 40 characters after it.'); setConn(v, 'Address'); cxClose(); };
  }
  function cxClose() { const el = $('#cx'); if (!el) return; el.classList.remove('in'); setTimeout(() => { el.hidden = true; }, 200); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-conn]'); if (b) { e.preventDefault(); cxOpen(); } });
  addEventListener('keydown', e => { if (e.key === 'Escape') cxClose(); });
  addEventListener('DOMContentLoaded', paintConn);
  const START = document.body.dataset.page === 'start';
  if (!START) nav();
  // headings rise word by word; cards light up under the cursor; main buttons lean toward it
  function words() {
    $$('.h2.rv, .end h2.rv').forEach(h => { let i = 0;
      const walk = node => [...node.childNodes].forEach(n => { if (n.nodeType === 3) { const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { f.append(w); return; } const sp = document.createElement('span'); sp.className = 'sw'; sp.style.transitionDelay = (i++ * 55) + 'ms'; sp.textContent = w; f.append(sp); });
        n.replaceWith(f); } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n); });
      walk(h); h.classList.add('wd'); });
  }
  function hover() {
    if (RM || matchMedia('(hover: none)').matches) return;
    document.addEventListener('pointermove', e => { const c = e.target.closest('.card, .tc, .kt, .ex, .step, .pc, .tst'); if (!c) return; const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });
    $$('.btn').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left) / r.width - .5) * 6}px, ${((e.clientY - r.top) / r.height - .5) * 6 - 1}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; }); });
  }
  function progress() { const b = document.createElement('div'); b.className = 'prog'; document.body.append(b);
    const f = () => { const h = document.documentElement.scrollHeight - innerHeight; b.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; }; f(); addEventListener('scroll', f, { passive: true }); }
  // ---- search everything: markets, cities, pages and actions (⌘K, Ctrl+K or /)
  const KPAGES = [['/', 'Home', 'The live Earth, in orbit'], ['/earth', 'Earth', 'From orbit down to one trade'], ['/cities', 'Cities', 'Twelve exchange cities, live'], ['/night', 'Night shift', 'Every closed market since its bell'], ['/clock', 'Clock', 'Every bell, in your time'], ['/heat', 'Heatmap', 'Every market in one picture'], ['/markets', 'Markets', 'Every market in one table'], ['/traders', 'Traders', 'Who trades, and when'], ['/weekend', 'Weekend gap', 'Friday close to Monday open'], ['/status', 'Status', 'Every data source, checked live'], ['/developers', 'Developers', 'How every number is fetched'], ['/docs', 'Docs', 'A day on Earth, explained'], ['/app', 'Terminal', 'Chart, book, trades and your orders']];
  let KM = null, KI = 0;
  function kpShell() { let el = $('#kp'); if (el) return el; el = document.createElement('div'); el.id = 'kp'; el.className = 'kp'; el.hidden = true;
    el.innerHTML = `<div class="kpp" role="dialog" aria-modal="true" aria-label="Search world"><div class="kpi"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg><input placeholder="Search markets, cities and pages" autocomplete="off" spellcheck="false" aria-label="Search"><kbd>esc</kbd></div><div class="kpl" role="listbox"></div><div class="kpf"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div></div>`;
    document.body.append(el); el.addEventListener('click', e => { if (e.target === el) kpClose(); });
    const inp = $('input', el); inp.addEventListener('input', () => { KI = 0; kpDraw(); });
    inp.addEventListener('keydown', e => { const R = $$('.kpr', el); if (e.key === 'ArrowDown') { e.preventDefault(); KI = Math.min(R.length - 1, KI + 1); kpMark(); } else if (e.key === 'ArrowUp') { e.preventDefault(); KI = Math.max(0, KI - 1); kpMark(); } else if (e.key === 'Enter') { e.preventDefault(); const r = R[KI]; if (r) r.click(); } });
    el.addEventListener('mousemove', e => { const r = e.target.closest('.kpr'); if (!r) return; const i = $$('.kpr', el).indexOf(r); if (i >= 0 && i !== KI) { KI = i; kpMark(); } });
    el.addEventListener('click', e => { const r = e.target.closest('.kpr[data-act]'); if (!r) return; e.preventDefault(); kpClose(); if (r.dataset.act === 'conn') cxOpen(); if (r.dataset.act === 'copy') { try { navigator.clipboard.writeText(location.href); } catch (x) { } } });
    return el; }
  function kpMark() { const R = $$('#kp .kpr'); R.forEach((r, i) => r.classList.toggle('on', i === KI)); const r = R[KI]; if (r) r.scrollIntoView({ block: 'nearest' }); }
  function kpDraw() {
    const el = kpShell(), q = $('input', el).value.trim().toLowerCase(), W2 = window.W, n = Date.now(), G = [];
    const item = (href, ic, t, sub, meta, act) => `<a class="kpr" href="${href}"${act ? ` data-act="${act}"` : ''} role="option"><span class="kic">${ic}</span><span class="kpt"><b>${t}</b><small>${sub}</small></span><span class="kpm">${meta || ''}</span></a>`;
    const pg = KPAGES.filter(([, t, d]) => !q || t.toLowerCase().includes(q) || d.toLowerCase().includes(q)).map(([h, t, d]) => item(h, '<i class="kpg"></i>', esc(t), esc(d), ''));
    const ct = W2 ? W2.EX.filter(e => !q || e.city.toLowerCase().includes(q) || e.name.toLowerCase().includes(q) || e.k.toLowerCase().includes(q)).map(e => { const s = W2.state(e, n), p = W2.parts(e.tz, n);
      return item('/cities#' + e.k.toLowerCase(), `<i class="kcd ${s.open ? 'o' : s.lunch ? 'l' : ''}"></i>`, esc(e.city), esc(e.name), `<span class="mono">${String(p.h).padStart(2, '0')}:${String(p.mi).padStart(2, '0')}</span><em class="${s.open ? 'up' : ''}">${s.open ? 'open' : s.lunch ? 'lunch' : 'closed'}</em>`); }) : [];
    let mk = [];
    if (KM) { const sc = r => { const s2 = (r.sym || '').toLowerCase(), nm = ((window.W && W2.nameOf(r)) || r.name || '').toLowerCase(); return !q ? r.vol : s2 === q ? 4e15 : s2.startsWith(q) ? 3e15 + r.vol : s2.includes(q) ? 2e15 + r.vol : nm.includes(q) ? 1e15 + r.vol : -1; };
      mk = KM.map(r => [sc(r), r]).filter(x => x[0] >= 0).sort((a, b) => b[0] - a[0]).slice(0, q ? 8 : 6).map(([, r]) => { const h = W2 ? W2.home(r) : { ex: null }; return item('/app?m=' + encodeURIComponent(r.coin), logo(r.coin, r.sym), esc(r.sym) + ' <span class="kpn">' + esc(W2 ? W2.nameOf(r) : r.name) + '</span>', (h.ex ? esc(h.ex.city) : r.cat === 'Crypto' ? 'Everywhere' : esc(r.cat)) + (r.dex ? ' · ' + esc(r.dexName) : ''), `<span class="mono">${px(r.px)}</span><em class="${cls(r.ch)}">${pct(r.ch)}</em>`); }); }
    const ac = [['#', 'Connect a wallet', 'See your positions and P&L', 'conn'], ['#', 'Copy this page\'s link', location.pathname, 'copy']].filter(([, t]) => !q || t.toLowerCase().includes(q)).map(([h, t, d, a]) => item(h, '<i class="kpa"></i>', esc(t), esc(d), '', a));
    if (mk.length) G.push(['Markets', mk]); if (ct.length) G.push([q ? 'Cities' : 'Cities right now', ct]); if (pg.length) G.push(['Pages', pg]); if (ac.length) G.push(['Actions', ac]);
    $('.kpl', el).innerHTML = G.length ? G.map(([t, a]) => `<div class="kph">${t}</div>${a.join('')}`).join('') : `<div class="kpe">Nothing on Earth matches “${esc(q)}”.</div>${!KM ? '<div class="kpe">Markets are still loading.</div>' : ''}`;
    KI = Math.min(KI, Math.max(0, $$('#kp .kpr').length - 1)); kpMark();
  }
  function kpOpen() { const el = kpShell(); el.hidden = false; requestAnimationFrame(() => el.classList.add('in')); const inp = $('input', el); inp.value = ''; KI = 0; kpDraw(); setTimeout(() => inp.focus(), 30);
    if (!KM) markets().then(r => { KM = r; if (!el.hidden) kpDraw(); }).catch(() => { }); }
  function kpClose() { const el = $('#kp'); if (!el || el.hidden) return; el.classList.remove('in'); setTimeout(() => { el.hidden = true; }, 160); }
  addEventListener('keydown', e => { const t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); const el = $('#kp'); if (el && !el.hidden) kpClose(); else kpOpen(); }
    else if (e.key === '/' && !typing) { e.preventDefault(); kpOpen(); } else if (e.key === 'Escape') kpClose(); });
  document.addEventListener('click', e => { if (e.target.closest('[data-kp]')) { e.preventDefault(); const h = $('.nav'); if (h) h.classList.remove('mopen'); kpOpen(); } });
  // ---- bells while you browse: a small note when an exchange opens, closes or breaks for lunch
  function bells() {
    if (!window.W || START) return; const prev = {}, T0 = Date.now();
    const chk = () => { const n = Date.now(); W.EX.forEach(e => { const s = W.state(e, n), k = s.open ? 'open' : s.lunch ? 'lunch' : 'closed'; if (prev[e.k] && prev[e.k] !== k && n - T0 > 4000) bellToast(e, prev[e.k], k, s); prev[e.k] = k; }); };
    chk(); setInterval(() => { if (!document.hidden) chk(); }, 15000);
  }
  function bellToast(e, from, to, s) {
    let box = $('#btoast'); if (!box) { box = document.createElement('div'); box.id = 'btoast'; box.className = 'btoast'; box.setAttribute('aria-live', 'polite'); document.body.append(box); }
    const p = W.parts(e.tz, Date.now()), verb = to === 'open' ? (from === 'lunch' ? 'is back from lunch' : 'just opened') : to === 'lunch' ? 'stopped for lunch' : 'just closed', nx = s.until ? (to === 'open' ? 'closes in ' : 'opens in ') + W.dur(s.until - Date.now()) : '';
    const el = document.createElement('div'); el.className = 'bti ' + to; el.innerHTML = `<i></i><div><b>${esc(e.city)} ${verb}</b><small>${esc(e.name)} · ${String(p.h).padStart(2, '0')}:${String(p.mi).padStart(2, '0')} there${nx ? ' · ' + nx : ''}</small></div><button type="button" aria-label="Dismiss">×</button>`;
    box.append(el); while (box.children.length > 3) box.firstChild.remove(); requestAnimationFrame(() => el.classList.add('in'));
    const off = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 300); }; el.querySelector('button').onclick = off; setTimeout(off, 9000);
  }
  addEventListener('DOMContentLoaded', () => { words(); reveal(); hover(); if (!START) progress(); bells(); });
  return { kpOpen, bellToast, logo, logoIn, conn, setConn, provider, cxOpen, venue, session, zone, funding, DEXNAME, ws, live: () => LIVE, $, $$, esc, RM, info, markets, mids, candles, book, trades, account, top, px, pct, usd, short, cls, roll, countTo, flash, reveal, spark, mark, NAMES };
})();
