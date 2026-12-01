// world: the live night Earth. WebGL draws real land, city lights where the big cities really are, the day/night line
// where the sun is right now, and a thin green airglow ring. A 2D layer on top carries the exchange cities and live trades.
window.Earth = function (cv, ov, opt = {}) {
  const rad = Math.PI / 180, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const O = Object.assign({ lat: 26, lon: 20, spin: 1.1, fit: g => ({ cx: g.w / 2, cy: g.h / 2, R: Math.min(g.w, g.h) * .4 }), labels: true, drag: true, clear: false, clouds: false, aurora: false, ring: true }, opt);
  const CITIES = '40.71,-74.01,1;34.05,-118.24,.9;41.88,-87.63,.8;29.76,-95.37,.6;32.78,-96.8,.6;33.45,-112.07,.45;39.95,-75.17,.55;32.72,-117.16,.4;37.77,-122.42,.6;47.61,-122.33,.45;39.74,-104.99,.4;33.75,-84.39,.55;25.76,-80.19,.55;42.36,-71.06,.5;38.9,-77.04,.55;42.33,-83.05,.45;44.98,-93.27,.35;43.65,-79.38,.6;45.5,-73.57,.45;49.28,-123.12,.35;19.43,-99.13,.9;20.67,-103.35,.4;25.69,-100.32,.4;36.17,-115.14,.3;39.1,-94.58,.3;38.63,-90.2,.3;36.16,-86.78,.3;35.23,-80.84,.3;28.54,-81.38,.3;29.95,-90.07,.25;23.11,-82.37,.3;51.05,-114.07,.25;45.52,-122.68,.3;40.44,-80,.3;41.5,-81.69,.3;39.96,-83,.3;39.29,-76.61,.35;14.63,-90.51,.3;8.98,-79.52,.25;4.71,-74.07,.7;6.24,-75.58,.4;10.48,-66.9,.45;-12.05,-77.04,.7;-0.18,-78.47,.3;-33.45,-70.67,.65;-34.6,-58.38,.85;-23.55,-46.63,1;-22.91,-43.17,.8;-19.92,-43.94,.5;-15.79,-47.88,.4;-12.97,-38.5,.4;-8.05,-34.88,.4;-3.73,-38.52,.35;-30.03,-51.23,.4;-25.43,-49.27,.4;-34.9,-56.16,.3;18.49,-69.93,.3;51.5,-.1,1;48.86,2.35,1;40.4,-3.7,.8;41.4,2.17,.6;41.9,12.5,.7;45.46,9.19,.7;52.52,13.4,.8;53.55,10,.5;48.14,11.58,.5;50.11,8.68,.5;51.45,7,.85;52.37,4.9,.6;50.85,4.35,.5;48.2,16.37,.5;50.08,14.43,.4;52.23,21,.5;47.5,19.04,.45;47.37,8.54,.35;45.76,4.84,.4;43.3,5.37,.4;40.85,14.27,.45;55.68,12.57,.35;59.33,18.07,.35;59.91,10.75,.3;60.17,24.94,.3;50.45,30.52,.5;55.75,37.62,1;59.94,30.31,.6;44.8,20.46,.3;44.43,26.1,.4;42.7,23.32,.25;37.98,23.73,.4;41,28.97,.9;38.72,-9.14,.4;53.35,-6.26,.3;53.5,-2.2,.6;52.48,-1.9,.4;55.86,-4.25,.3;48.78,9.18,.35;51.92,4.48,.35;53.9,27.56,.3;49.99,36.23,.3;56.3,44,.3;47.23,39.7,.3;55.8,49.1,.3;30.04,31.24,1;31.2,29.92,.5;6.52,3.38,.85;9.06,7.5,.4;12,8.52,.4;5.6,-.19,.35;5.36,-4,.35;14.7,-17.45,.3;-4.32,15.31,.5;-8.84,13.23,.35;-26.2,28.05,.6;-25.75,28.19,.35;-33.92,18.42,.35;-29.86,31.02,.3;-1.29,36.82,.4;9.03,38.74,.4;15.5,32.56,.35;-6.79,39.21,.3;33.57,-7.59,.4;36.75,3.06,.4;36.8,10.18,.3;.35,32.58,.3;-17.83,31.05,.25;4.05,9.77,.25;32.08,34.78,.4;31.95,35.93,.3;33.89,35.5,.25;33.31,44.36,.5;35.69,51.39,.8;24.71,46.68,.5;21.49,39.19,.4;25.2,55.27,.5;24.45,54.38,.3;25.29,51.53,.3;29.38,47.99,.3;39.93,32.86,.5;24.86,67,.8;31.55,74.34,.6;28.61,77.21,1;19.08,72.88,1;22.57,88.36,.8;12.97,77.59,.6;13.08,80.27,.6;17.39,78.49,.5;23.02,72.57,.4;18.52,73.86,.35;23.81,90.41,.8;26.85,80.95,.35;27.72,85.32,.2;6.93,79.86,.25;41.3,69.24,.4;43.24,76.89,.3;13.76,100.5,.85;16.87,96.2,.35;21.03,105.85,.5;10.82,106.63,.6;3.14,101.69,.55;1.35,103.82,.6;-6.21,106.85,.9;-7.25,112.75,.45;14.6,120.98,.8;22.32,114.17,.8;22.54,114.06,.8;23.13,113.26,.85;31.23,121.47,1;39.9,116.4,.95;39.34,117.36,.6;29.56,106.55,.6;30.57,104.07,.6;30.59,114.31,.6;34.34,108.94,.5;30.27,120.16,.6;32.06,118.8,.55;41.8,123.43,.45;45.8,126.53,.4;36.07,120.38,.45;34.75,113.62,.5;25.03,121.57,.65;37.57,126.98,.95;35.18,129.08,.5;35.68,139.69,1;34.69,135.5,.75;35.18,136.91,.55;33.59,130.4,.4;43.06,141.35,.35;55.03,82.92,.3;56.84,60.6,.3;43.12,131.89,.2;-33.87,151.21,.7;-37.81,144.96,.65;-27.47,153.03,.45;-31.95,115.86,.4;-34.93,138.6,.35;-36.85,174.76,.35'
    .split(';').map(s => s.split(',').map(Number));
  const vec = (la, lo) => [Math.cos(la * rad) * Math.cos(lo * rad), Math.cos(la * rad) * Math.sin(lo * rad), Math.sin(la * rad)];
  // ---- textures: the land mask (from the 1-degree equal-area grid) and the city lights, both equirectangular
  function landTex() {
    const L = window.LAND, w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), im = x.createImageData(w, h);
    for (let j = 0; j < h; j++) { const lat = 90 - (j + .5) * 180 / h, r = Math.round(L.lat0 - lat); if (r < 0 || r >= L.n.length) continue;
      const n = L.n[r], hx = L.rows[r];
      for (let i = 0; i < w; i++) { const lon = -180 + (i + .5) * 360 / w, cI = Math.min(n - 1, Math.floor((lon + 180) / 360 * n));
        if ((cI >> 2) < hx.length && parseInt(hx[cI >> 2], 16) & (8 >> (cI & 3))) { const k = (j * w + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; } }
      for (let i = 0; i < w; i++) im.data[(j * w + i) * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); const b = document.createElement('canvas'); b.width = w; b.height = h; const bx = b.getContext('2d'); bx.filter = 'blur(2.6px)'; bx.drawImage(c, 0, 0); return b;
  }
  function lightTex(land) {
    const w = 2048, h = 1024, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
    let s = 9; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, gau = () => { let u = 0; for (let i = 0; i < 4; i++) u += rnd(); return (u - 2) / .58; };
    const dot = (la, lo, r, a) => { const px = (lo + 180) / 360 * w, py = (90 - la) / 180 * h; x.fillStyle = `rgba(255,255,255,${a})`; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };
    const lx = land.getContext('2d').getImageData(0, 0, land.width, land.height).data, isLand = (la, lo) => lx[((Math.floor((90 - la) / 180 * land.height) * land.width) + Math.floor((lo + 180) / 360 * land.width)) * 4] > 120;
    for (let i = 0; i < 26000; i++) { const la = -56 + rnd() * 130, lo = -180 + rnd() * 360; if (isLand(la, lo) && rnd() < Math.cos(la * rad)) dot(la, lo, .8, .05 + rnd() * .09); }
    CITIES.forEach(([la, lo, wt]) => { const n = Math.round(14 + 70 * wt), sp = .25 + .85 * wt;
      for (let i = 0; i < n; i++) { const q = rnd(); dot(la + gau() * sp * q, lo + gau() * sp * q / Math.max(.3, Math.cos(la * rad)), .7 + rnd() * 1.1, (.10 + .30 * wt) * (1.1 - q * .6)); }
      dot(la, lo, 1.6 + 1.8 * wt, .55 + .4 * wt); });
    return c;
  }
  // ---- WebGL
  const gl = cv.getContext('webgl', { antialias: false, alpha: !!O.clear, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) { cv.dataset.fail = 1; return null; }
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;uniform vec2 uRes,uC;uniform float uR,uT,uClear,uCl,uAu,uRing;uniform mat3 uRot;uniform vec3 uSun;uniform sampler2D uLand,uLights;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
void main(){vec2 f=gl_FragCoord.xy;vec2 p=(f-uC)/uR;float r=length(p);
 vec3 sky=mix(vec3(.012,.018,.040),vec3(.003,.005,.013),clamp(f.y/uRes.y,0.,1.));
 vec2 cl=floor(f/3.);float h=hash(cl);if(h>.9968){float b=(h-.9968)/.0032;vec2 fp=fract(f/3.)-.5;sky+=vec3(.8,.86,1.)*b*.6*smoothstep(.55,0.,length(fp))*(.7+.3*sin(uT*1.1+h*60.));}
 sky*=1.-uClear;vec3 col=sky;float d=r-1.;
 vec3 nl=uRot*vec3(normalize(p+1e-6),0.);float lamL=dot(nl,uSun);float dl=smoothstep(-.25,.35,lamL);
 if(d>0.){col+=vec3(.27,.90,.63)*.55*exp(-pow((d-.012)/.0055,2.))*(1.-dl)*uRing;col+=vec3(.2,.4,1.)*.20*exp(-d/.03);
  col+=vec3(.45,.66,1.)*.85*dl*exp(-d/.045);col+=vec3(1.,.55,.22)*.8*exp(-pow(lamL/.14,2.))*exp(-pow((d-.004)/.007,2.));}
 if(r<1.+2./uR){float z=sqrt(max(0.,1.-r*r));vec3 n=uRot*vec3(p,z);
  float lat=asin(clamp(n.z,-1.,1.)),lon=atan(n.y,n.x);vec2 uv=vec2(lon/6.2831853+.5,.5-lat/3.1415926);
  float land=texture2D(uLand,uv).r,lit=texture2D(uLights,uv).r;float lam=dot(n,uSun);float day=smoothstep(-.10,.14,lam);
  float cl=0.,tw=1.;if(uCl>.5){float a=uT*.006,ca=cos(a),sa=sin(a);vec3 q=vec3(n.x*ca-n.y*sa,n.x*sa+n.y*ca,n.z);float bnd=.62+.38*cos(lat*3.6);
   cl=smoothstep(.5,.75,fbm(q*2.7+vec3(0.,0.,uT*.008))*(.8+.28*bnd));tw=.78+.22*sin(uT*2.4+h3(floor(n*320.))*60.);}
  vec3 night=mix(vec3(.006,.010,.024),vec3(.024,.030,.052),land)+vec3(1.,.74,.42)*lit*1.45*tw*(1.-cl*.78)*(1.-smoothstep(-.14,.05,lam))+vec3(.045,.055,.08)*cl*.55;
  vec3 dayc=mix(vec3(.035,.10,.24),vec3(.21,.21,.16),land)*(.16+.84*max(lam,0.))*1.5;dayc=mix(dayc,vec3(.9,.93,.97)*(.1+.9*max(lam,0.)),cl*.86);
  vec3 g=mix(night,dayc,day);g+=vec3(1.,.5,.2)*.035*exp(-pow(lam/.09,2.));g+=vec3(.2,.4,1.)*pow(1.-z,3.)*.32;
  if(uAu>.5){float la=abs(lat)*57.2958,ov=exp(-pow((la-67.)/4.2,2.)),nt=1.-smoothstep(-.2,.02,lam),ck=n3(n*vec3(9.,9.,3.)+vec3(0.,0.,uT*.21)),ck2=n3(n*vec3(21.,21.,6.)-vec3(uT*.15,0.,0.));
   float cur=smoothstep(.42,.9,ck*.62+ck2*.52);g+=(vec3(.12,1.,.5)+vec3(.5,.18,.9)*.3*ck2)*cur*ov*nt*.4;}
  col=mix(col,g,smoothstep(1.+1.5/uR,1.-.5/uR,r));}
 col=(1.-exp(-1.45*col))/(1.-exp(-1.45));gl_FragColor=vec4(col,mix(1.,smoothstep(1.+1.5/uR,1.-.5/uR,r),uClear));}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const tex = (img, unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, img); };
  const LT = landTex(); tex(LT, 0); tex(lightTex(LT), 1); gl.uniform1i(U('uLand'), 0); gl.uniform1i(U('uLights'), 1); gl.uniform1f(U('uClear'), O.clear ? 1 : 0); gl.uniform1f(U('uCl'), O.clouds ? 1 : 0); gl.uniform1f(U('uAu'), O.aurora ? 1 : 0); gl.uniform1f(U('uRing'), O.ring ? 1 : 0);
  // NPOT textures need CLAMP on both axes in WebGL1; 1024 and 2048 are powers of two, so REPEAT is fine
  // ---- view
  let TG = null, FK = null, ARC = null, lat0 = O.lat, lon0 = O.lon, vLon = 0, vLat = 0, drag = null, g = { w: 0, h: 0, dpr: 1 }, F = { cx: 0, cy: 0, R: 1 }, ax = null;
  function axes() { const Z = vec(lat0, lon0), N = [0, 0, 1], dt = Z[2], Y0 = [N[0] - dt * Z[0], N[1] - dt * Z[1], N[2] - dt * Z[2]], yl = Math.hypot(...Y0), Y = Y0.map(v => v / yl);
    const X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]]; return { X, Y, Z }; }
  const dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function project(v) { const x = dotp(v, ax.X), y = dotp(v, ax.Y), z = dotp(v, ax.Z); return { x: F.cx + F.R * x, y: F.cy - F.R * y, z, nx: x, ny: -y }; }
  function size() { const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 1.75);
    g = { w: r.width, h: r.height, dpr }; F = O.fit(g); for (const c of [cv, ov]) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); } gl.viewport(0, 0, cv.width, cv.height); }
  size(); addEventListener('resize', size);
  // ---- overlay: exchange cities, live trades rising off their city, crypto trades as shooting stars
  const ox = ov.getContext('2d'), EXS = (window.W ? W.EX : []), SP = [], MT = [];
  let st = {}; const stx = () => { const now = Date.now(); EXS.forEach(e => { st[e.k] = W.state(e, now); }); }; stx(); setInterval(stx, 15000);
  function overlay(t) {
    ox.setTransform(g.dpr, 0, 0, g.dpr, 0, 0); ox.clearRect(0, 0, g.w, g.h);
    for (let i = MT.length - 1; i >= 0; i--) { const m = MT[i], u = (t - m.t0) / m.d; if (u >= 1) { MT.splice(i, 1); continue; }
      const hx = m.x + m.vx * u, hy = m.y + m.vy * u, tl = Math.min(1, u * 3), a = (1 - u) * .9;
      const gr = ox.createLinearGradient(hx, hy, hx - m.vx * .28 * tl, hy - m.vy * .28 * tl); gr.addColorStop(0, m.c.replace('A', a)); gr.addColorStop(1, m.c.replace('A', 0));
      ox.strokeStyle = gr; ox.lineWidth = m.w; ox.lineCap = 'round'; ox.beginPath(); ox.moveTo(hx, hy); ox.lineTo(hx - m.vx * .28 * tl, hy - m.vy * .28 * tl); ox.stroke(); }
    const boxes = [], hit = (a) => boxes.some(b => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]);
    EXS.map(e => [e, project(e.v)]).sort((a, b) => b[1].z - a[1].z).forEach(([e, p]) => { if (p.z < .06) return; const s = st[e.k] || {}, a = Math.min(1, (p.z - .06) * 5);
      const col = s.open ? '69,230,160' : s.lunch ? '255,176,102' : '233,238,246';
      if (FK === e.k) { const k = (((t / 1300) % 1) + 1) % 1; ox.strokeStyle = `rgba(255,213,154,${.9 * (1 - k)})`; ox.lineWidth = 1.6; ox.beginPath(); ox.arc(p.x, p.y, 8 + k * 26, 0, 7); ox.stroke(); ox.strokeStyle = 'rgba(255,213,154,.95)'; ox.lineWidth = 1.5; ox.beginPath(); ox.arc(p.x, p.y, 8, 0, 7); ox.stroke(); }
      if (s.open && !RM) { const k = (((t / 1600 + e.lat) % 1) + 1) % 1; ox.strokeStyle = `rgba(${col},${.5 * (1 - k) * a})`; ox.lineWidth = 1.2; ox.beginPath(); ox.arc(p.x, p.y, 4 + k * 14, 0, 7); ox.stroke(); }
      ox.fillStyle = `rgba(${col},${(s.open ? .95 : .6) * a})`; ox.beginPath(); ox.arc(p.x, p.y, s.open ? 3.4 : 2.6, 0, 7); ox.fill();
      const bx = [p.x + 8, p.y - 13, p.x + 14 + e.city.length * 7.4, p.y + 13];
      if (O.labels && p.z > .22 && !hit(bx)) { boxes.push(bx); const lt = s.local ? W.hhmm(s.local) : '', tag = s.open ? 'OPEN' : s.lunch ? 'LUNCH' : 'CLOSED', la = Math.min(1, (p.z - .22) * 4) * a;
        ox.font = '600 11px Inter, system-ui, sans-serif'; ox.textBaseline = 'middle'; const lx = p.x + 10;
        ox.fillStyle = `rgba(233,238,246,${.92 * la})`; ox.fillText(e.city.toUpperCase(), lx, p.y - 6);
        ox.font = '500 10px JBM, ui-monospace, monospace'; ox.fillStyle = `rgba(${col},${.85 * la})`; ox.fillText(`${lt} ${tag}`, lx, p.y + 7); } });
    if (ARC) { const u = Math.min(1, (t - ARC.t0) / 1500), a = ARC.a, b = ARC.b, om = Math.acos(Math.max(-1, Math.min(1, dotp(a, b)))), so = Math.sin(om) || 1, N = 48, pts = [];
      for (let i = 0; i <= N; i++) { const f = i / N, k1 = Math.sin((1 - f) * om) / so, k2 = Math.sin(f * om) / so, lift = 1 + .22 * Math.sin(Math.PI * f) * Math.min(1, om), v = [(a[0] * k1 + b[0] * k2) * lift, (a[1] * k1 + b[1] * k2) * lift, (a[2] * k1 + b[2] * k2) * lift];
        const pz = dotp(v, ax.Z), px = F.cx + F.R * dotp(v, ax.X), py = F.cy - F.R * dotp(v, ax.Y), behind = pz < 0 && Math.hypot(px - F.cx, py - F.cy) < F.R; pts.push([px, py, behind, f]); }
      const head = Math.min(1, u * 1.15), fade = u >= 1 ? Math.max(0, 1 - (t - ARC.t0 - 1500) / 2500) : 1;
      ox.lineWidth = 1.6; ox.setLineDash([]); for (let i = 1; i < pts.length; i++) { const [x0, y0, b0, f0] = pts[i - 1], [x1, y1, b1] = pts[i]; if (f0 > head || b0 || b1) continue;
        ox.strokeStyle = `rgba(255,213,154,${(.25 + .7 * f0 / Math.max(head, .01)) * fade})`; ox.beginPath(); ox.moveTo(x0, y0); ox.lineTo(x1, y1); ox.stroke(); }
      const hp = pts[Math.round(head * N)]; if (hp && !hp[2] && fade > 0) { ox.fillStyle = `rgba(255,236,200,${fade})`; ox.beginPath(); ox.arc(hp[0], hp[1], 3.2, 0, 7); ox.fill(); }
      if (fade <= 0) ARC = null; }
    for (let i = SP.length - 1; i >= 0; i--) { const s = SP[i], u = (t - s.t0) / s.d; if (u >= 1) { SP.splice(i, 1); continue; }
      const p = project(s.v); if (p.z < .05) continue; const len = Math.hypot(p.nx, p.ny) || 1, ux = p.nx / len, uy = p.ny / len, e = 1 - Math.pow(1 - u, 2);
      const lift = (16 + 70 * s.k) * e, hx = p.x + ux * lift + (1 - p.z) * 0, hy = p.y + uy * lift - (10 + 50 * s.k) * e, a = (1 - u) * .95;
      ox.strokeStyle = `rgba(${s.c},${a * .55})`; ox.lineWidth = 1 + 1.4 * s.k; ox.beginPath(); ox.moveTo(p.x, p.y); ox.lineTo(hx, hy); ox.stroke();
      ox.fillStyle = `rgba(${s.c},${a})`; ox.beginPath(); ox.arc(hx, hy, 1.6 + 2.6 * s.k, 0, 7); ox.fill();
      if (s.lab && u > .12 && u < .85) { ox.font = '600 10.5px JBM, ui-monospace, monospace'; ox.fillStyle = `rgba(233,238,246,${Math.min(1, (u - .12) * 6, (1 - u) * 1.6) * .95})`; ox.fillText(s.lab, hx + 7, hy - 4); }
      if (u < .5) { ox.strokeStyle = `rgba(${s.c},${(1 - u * 2) * .7})`; ox.lineWidth = 1; ox.beginPath(); ox.arc(p.x, p.y, 3 + u * 26 * (.5 + s.k), 0, 7); ox.stroke(); } }
  }
  // ---- loop
  let last = performance.now(), sunv = (window.W ? W.sun() : { v: [1, 0, 0] }).v, sunAt = 0, alive = true, vis = true;
  const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; }); io.observe(cv);
  function frame(t) {
    if (!alive) return; requestAnimationFrame(frame); if (!vis || document.hidden) { last = t; return; }
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (TG) { const k = RM ? 1 : Math.min(1, dt * 5), dl = ((TG.lon - lon0 + 540) % 360) - 180; lon0 += dl * k; lat0 += (TG.lat - lat0) * k; }
    else if (!drag) { lon0 -= (RM ? 0 : O.spin) * dt + vLon * dt; lat0 += vLat * dt; vLon *= Math.pow(.05, dt); vLat *= Math.pow(.05, dt); }
    lat0 = Math.max(-25, Math.min(60, lat0)); ax = axes();
    if (t - sunAt > 30000 && window.W) { sunv = W.sun().v; sunAt = t; }
    gl.uniform2f(U('uRes'), cv.width, cv.height); gl.uniform2f(U('uC'), F.cx * g.dpr, (g.h - F.cy) * g.dpr); gl.uniform1f(U('uR'), F.R * g.dpr); gl.uniform1f(U('uT'), t / 1000);
    gl.uniformMatrix3fv(U('uRot'), false, new Float32Array([...ax.X, ...ax.Y, ...ax.Z])); gl.uniform3f(U('uSun'), ...sunv);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); overlay(t);
  }
  ax = axes(); requestAnimationFrame(frame);
  if (O.drag) {
    ov.style.touchAction = 'pan-y'; ov.style.cursor = 'grab';
    ov.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, t: performance.now() }; ov.setPointerCapture(e.pointerId); ov.style.cursor = 'grabbing'; });
    ov.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, k = 180 / (Math.PI * F.R), dtt = Math.max(8, performance.now() - drag.t) / 1000;
      lon0 -= dx * k; lat0 += dy * k; vLon = -dx * k / dtt * .5; vLat = dy * k / dtt * .5; drag = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    const up = () => { drag = null; ov.style.cursor = 'grab'; }; ov.addEventListener('pointerup', up); ov.addEventListener('pointercancel', up);
  }
  return {
    // a trade rising off its city: k = 0..1 by size, side 'B' or 'A', optional label
    pulse(v, k, side, lab) { if (RM || SP.length > 70) return; SP.push({ v, k, c: side === 'B' ? '69,230,160' : '255,107,120', t0: performance.now(), d: 1500 + 900 * k, lab }); },
    meteor(k, side) { if (RM || MT.length > 18) return; const a = (200 + Math.random() * 40) * rad, sp = (260 + 300 * k);
      MT.push({ x: g.w * (.15 + Math.random() * .85), y: g.h * Math.random() * .4, vx: Math.cos(a) * sp, vy: -Math.sin(a) * sp * .5 + sp * .35, w: 1 + 1.6 * k, d: 900 + 600 * k, t0: performance.now(), c: side === 'B' ? 'rgba(180,255,220,A)' : 'rgba(255,190,200,A)' }); },
    project: v => project(v), view: () => ({ lat: lat0, lon: lon0 }),
    // the point on the planet under a screen position (a unit vector), or null off the disc
    unproject(sx, sy) { const a = (sx - F.cx) / F.R, b = -(sy - F.cy) / F.R, q = a * a + b * b; if (q > 1) return null; const c = Math.sqrt(1 - q);
      return [a * ax.X[0] + b * ax.Y[0] + c * ax.Z[0], a * ax.X[1] + b * ax.Y[1] + c * ax.Z[1], a * ax.X[2] + b * ax.Y[2] + c * ax.Z[2]]; }, set(la, lo) { lat0 = la; lon0 = lo; }, aim(la, lo) { TG = { lat: la, lon: lo }; }, free() { TG = null; }, focus(k) { if (k && FK && k !== FK && window.W) ARC = { a: W.BYK[FK].v, b: W.BYK[k].v, t0: performance.now() }; FK = k; }, spin(v) { O.spin = v; }, place(cx, cy, R) { F = { cx, cy, R }; }, labels(v) { O.labels = v; }, refit() { size(); }, vec,
    stop() { alive = false; io.disconnect(); }
  };
};
