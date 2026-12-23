/* world-kit.js: procedural textures, materials and props used by every 3D scene. */
const Kit = (() => {
  const T = THREE; T.ColorManagement.legacyMode = false; // treat hex colours as sRGB
  const SMALL = matchMedia('(pointer: coarse)').matches; let seed = 7;
  const srand = s => { seed = s; };
  const R = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
  const pick = a => a[Math.floor(R(a.length))];

  /* ---------- textures ---------- */
  const cache = {};
  function canvas(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d', { willReadFrequently: true }), w, h); return c;
  }
  function tex(key, w, h, draw, rx = 1, ry = 1, srgb = true) {
    if (!cache[key]) cache[key] = canvas(w, h, draw);
    const t = new T.CanvasTexture(cache[key]);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = SMALL ? 4 : 8;
    if (srgb) t.encoding = T.sRGBEncoding;
    return t;
  }
  function grain(g, w, h, amt) {
    const d = g.getImageData(0, 0, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const n = (Math.random() - .5) * amt; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
    g.putImageData(d, 0, 0);
  }
  const shade = (hex, k) => { const c = new T.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };

  function drawWood(base, planks) {
    return (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      const pw = w / planks;
      for (let i = 0; i < planks; i++) {
        g.save(); g.beginPath(); g.rect(i * pw, 0, pw, h); g.clip();
        g.fillStyle = shade(base, R(.72, 1.25)); g.fillRect(i * pw, 0, pw, h);
        const wob = R(6), f = R(.004, .012), cx = i * pw + R(pw);
        for (let k = 0; k < 46; k++) {
          const x0 = i * pw + R(pw);
          g.strokeStyle = `rgba(${R() > .5 ? '20,8,2' : '255,210,150'},${R(.03, .15)})`; g.lineWidth = R(.5, 2.4);
          g.beginPath();
          for (let y = 0; y <= h; y += 16) g.lineTo(x0 + Math.sin(y * f + wob) * 7 + (x0 - cx) * .18 * Math.sin(y * Math.PI * 2 / h), y);
          g.stroke();
        }
        g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(i * pw, 0, 2.5, h);
        const jy = R(h); g.fillRect(i * pw, jy, pw, 2.5);
        g.restore();
      }
      grain(g, w, h, 14);
    };
  }
  const wood = (base = '#5a3219', planks = 6, rx = 1, ry = 1) => tex('wood' + base + planks, 1024, 1024, drawWood(base, planks), rx, ry);

  const plaster = (base = '#8a8378', rx = 1, ry = 1) => tex('pl' + base, 512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const x = R(w), y = R(h), r = R(20, 110), q = g.createRadialGradient(x, y, 0, x, y, r);
      const d = R() > .5; q.addColorStop(0, d ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.05)'); q.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    grain(g, w, h, 22);
  }, rx, ry);

  const damask = (base = '#1f3d38', ink = '#2f5a50', rx = 1, ry = 1) => tex('dm' + base, 512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const motif = (cx, cy, s) => {
      g.save(); g.translate(cx, cy); g.scale(s, s); g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = 3;
      for (const m of [1, -1]) {
        g.save(); g.scale(m, 1);
        g.beginPath(); g.moveTo(0, -100); g.bezierCurveTo(50, -70, 55, -20, 8, 4); g.bezierCurveTo(26, -24, 24, -58, 0, -100); g.fill();
        g.beginPath(); g.moveTo(4, 10); g.bezierCurveTo(40, 0, 78, 22, 66, 56); g.bezierCurveTo(58, 34, 34, 28, 6, 44); g.fill();
        g.beginPath(); g.moveTo(0, 50); g.bezierCurveTo(26, 58, 30, 84, 0, 108); g.fill();
        g.beginPath(); g.arc(70, -56, 13, 0, 5); g.stroke(); g.beginPath(); g.arc(44, 78, 9, 0, 6.3); g.fill();
        g.restore();
      }
      g.restore();
    };
    motif(128, 128, 1); motif(384, 384, 1); g.globalAlpha = .55; motif(384, 128, .55); motif(128, 384, .55); g.globalAlpha = 1;
    grain(g, w, h, 16);
  }, rx, ry);

  const concrete = (base = '#59625f', rx = 1, ry = 1) => tex('cc' + base, 1024, 1024, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(${R() > .5 ? '0,0,0' : '255,255,255'},${R(.01, .05)})`; g.beginPath(); g.ellipse(R(w), R(h), R(20, 160), R(10, 90), R(6), 0, 7); g.fill(); }
    for (let i = 0; i < 26; i++) { const x = R(w), l = R(100, 600), q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, 'rgba(10,20,15,.24)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x, 0, R(4, 34), l); }
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
    for (const [x, y] of [[60, 60], [w - 60, 60], [60, h - 60], [w - 60, h - 60]]) { g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
    grain(g, w, h, 26);
  }, rx, ry);

  const brick = (rx = 1, ry = 1, base = '#6b3b2e') => tex('br' + base, 1024, 1024, (g, w, h) => {
    g.fillStyle = '#3a322d'; g.fillRect(0, 0, w, h);
    const bh = 64, bw = 170.67;
    for (let y = 0, r = 0; y < h; y += bh, r++) for (let x = -bw; x < w + bw; x += bw) {
      g.fillStyle = shade(base, R(.6, 1.3)); g.fillRect(x + (r % 2 ? bw / 2 : 0) + 4, y + 4, bw - 8, bh - 8);
    }
    grain(g, w, h, 40);
  }, rx, ry);

  const cobble = (rx = 1, ry = 1) => tex('cob', 1024, 1024, (g, w, h) => {
    g.fillStyle = '#0c0f10'; g.fillRect(0, 0, w, h);
    for (let y = 0, r = 0; y < h; y += 64, r++) for (let x = -90; x < w; x += 85.33) {
      const v = R(38, 78); g.fillStyle = `rgb(${v},${v + 4},${v + 6})`; g.beginPath(); g.roundRect(x + (r % 2 ? 42 : 0) + 5, y + 5, 75, 54, 16); g.fill();
      g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.roundRect(x + (r % 2 ? 42 : 0) + 11, y + 9, 58, 20, 10); g.fill();
    }
    grain(g, w, h, 20);
  }, rx, ry);

  const rug = (a = '#5e1420', b = '#132a33', c = '#c49a5a') => tex('rug' + a, 1024, 700, (g, w, h) => {
    const box = (m, col) => { g.fillStyle = col; g.fillRect(m, m, w - 2 * m, h - 2 * m); };
    box(0, c); box(12, b); box(76, c); box(84, a); box(124, c); box(130, b); box(150, a);
    g.fillStyle = c;
    const flower = (x, y, s, col) => { g.fillStyle = col; for (let k = 0; k < 8; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * .785) * s, y + Math.sin(k * .785) * s, s * .7, s * .3, k * .785, 0, 7); g.fill(); } g.fillStyle = b; g.beginPath(); g.arc(x, y, s * .45, 0, 7); g.fill(); };
    for (let x = 44; x < w; x += 58.5) { flower(x, 44, 13, c); flower(x, h - 44, 13, c); }
    for (let y = 102; y < h - 60; y += 56) { flower(44, y, 13, c); flower(w - 44, y, 13, c); }
    g.save(); g.translate(w / 2, h / 2);
    for (const [s, col] of [[1, c], [.95, b], [.72, c], [.68, a], [.4, c], [.36, b]]) { g.fillStyle = col; g.beginPath(); for (let k = 0; k <= 48; k++) { const q = k / 48 * 6.283, r = 1 + .1 * Math.cos(q * 12); g.lineTo(Math.cos(q) * 250 * s * r, Math.sin(q) * 160 * s * r); } g.fill(); }
    for (let k = 0; k < 14; k++) flower(Math.cos(k * .4488) * 205, Math.sin(k * .4488) * 130, 13, c); flower(0, 0, 36, c); g.restore();
    for (let i = 0; i < 60; i++) { const x = 180 + R(w - 360), y = 170 + R(h - 340); if (Math.hypot((x - w / 2) / 280, (y - h / 2) / 185) > 1) flower(x, y, R(5, 11), pick([c, '#7d9a8c', '#a44a3a'])); }
    g.globalAlpha = .12; g.fillStyle = '#000'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1); g.globalAlpha = 1;
    grain(g, w, h, 34);
  });

  /* Paint a simple picture, then rebuild it from thousands of brush strokes. */
  function painting(kind, s = 1) {
    return tex('art' + kind + s, 640, 480, (g, w, h) => {
      srand(s * 991 + 3);
      const lg = (stops, y0 = 0, y1 = h) => { const q = g.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c)); return q; };
      if (kind === 'sea') {
        g.fillStyle = lg(['#34525e', '#8a8f7a', '#e2b36c'], 0, 290); g.fillRect(0, 0, w, 290);
        const q = g.createRadialGradient(420, 250, 5, 420, 250, 210); q.addColorStop(0, '#fff0c0'); q.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = q; g.fillRect(0, 0, w, 290);
        for (let i = 0; i < 26; i++) { g.fillStyle = pick(['rgba(60,70,80,.5)', 'rgba(240,215,170,.4)']); g.beginPath(); g.ellipse(R(w), R(30, 190), R(40, 130), R(8, 28), 0, 0, 7); g.fill(); }
        g.fillStyle = lg(['#94906c', '#23464c', '#0d2025'], 290, h); g.fillRect(0, 290, w, 190);
        for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,225,160,${R(.1, .5)})`; g.fillRect(420 + R(-90, 90), 292 + R(180), R(8, 50), 2); }
        const ship = (x, y, k) => { g.fillStyle = '#1c1a18'; g.beginPath(); g.moveTo(x - 60 * k, y); g.lineTo(x + 66 * k, y - 6 * k); g.lineTo(x + 46 * k, y + 20 * k); g.lineTo(x - 44 * k, y + 20 * k); g.fill(); for (const m of [-30, 4, 34]) { g.fillRect(x + m * k, y - 100 * k, 3 * k, 100 * k); g.fillStyle = '#d9c39a'; g.beginPath(); g.moveTo(x + m * k, y - 96 * k); g.quadraticCurveTo(x + (m + 38) * k, y - 60 * k, x + (m + 26) * k, y - 12 * k); g.lineTo(x + (m - 16) * k, y - 14 * k); g.fill(); g.fillStyle = '#1c1a18'; } };
        ship(210, 312, 1.2); ship(520, 292, .4);
      } else if (kind === 'portrait') {
        g.fillStyle = '#231a12'; g.fillRect(0, 0, w, h); const q = g.createRadialGradient(230, 170, 10, 300, 230, 340); q.addColorStop(0, '#6d5333'); q.addColorStop(1, 'rgba(20,12,8,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
        g.fillStyle = '#15110f'; g.beginPath(); g.moveTo(130, h); g.quadraticCurveTo(170, 310, 320, 300); g.quadraticCurveTo(480, 310, 510, h); g.fill();
        g.fillStyle = '#e5dcc6'; g.beginPath(); g.ellipse(320, 312, 86, 30, 0, 0, 7); g.fill();
        g.fillStyle = pick(['#3a2114', '#171212']); g.beginPath(); g.ellipse(322, 170, 90, 104, 0, 0, 7); g.fill();
        const f = g.createRadialGradient(290, 170, 8, 320, 200, 105); f.addColorStop(0, '#f0c9a0'); f.addColorStop(1, '#8a5a3c'); g.fillStyle = f; g.beginPath(); g.ellipse(316, 206, 62, 86, 0, 0, 7); g.fill();
        g.fillStyle = '#2a1710'; for (const x of [290, 342]) { g.beginPath(); g.ellipse(x, 192, 10, 5, 0, 0, 7); g.fill(); g.fillRect(x - 13, 176, 27, 4); } g.fillStyle = '#9c5b44'; g.beginPath(); g.ellipse(317, 250, 20, 5, 0, 0, 7); g.fill(); g.fillStyle = '#a5714f'; g.fillRect(314, 196, 10, 34);
      } else if (kind === 'valley') {
        g.fillStyle = lg(['#7fa3a8', '#e6d9b0'], 0, 260); g.fillRect(0, 0, w, 260);
        [['#8ba39a', 210], ['#64826e', 250], ['#3f5f42', 300], ['#273f27', 360]].forEach(([c, y], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 20) g.lineTo(x, y + Math.sin(x * .011 * (i + 1) + i * 2 + s) * 34); g.lineTo(w, h); g.fill(); });
        g.fillStyle = '#c9d2c0'; g.beginPath(); g.moveTo(330, 300); g.bezierCurveTo(460, 350, 170, 390, 330, h); g.lineTo(460, h); g.bezierCurveTo(300, 400, 520, 350, 345, 300); g.fill();
        for (let i = 0; i < 16; i++) { const x = i < 8 ? R(150) : R(500, w), y = R(330, 430); g.fillStyle = pick(['#1b2c18', '#5d5a22', '#7c4a1e']); g.beginPath(); g.ellipse(x, y - 40, R(24, 44), R(36, 60), 0, 0, 7); g.fill(); }
      } else if (kind === 'heron') {
        g.fillStyle = lg(['#3f6266', '#a9b093', '#dfc58c', '#47605a', '#16292a']); g.fillRect(0, 0, w, h);
        g.fillStyle = 'rgba(255,238,190,.8)'; g.beginPath(); g.arc(450, 190, 32, 0, 7); g.fill();
        g.strokeStyle = '#dfe0d0'; g.lineCap = 'round'; g.lineWidth = 17; g.beginPath(); g.moveTo(286, 280); g.bezierCurveTo(200, 240, 300, 180, 244, 130); g.stroke();
        g.fillStyle = '#9db0b4'; g.beginPath(); g.ellipse(335, 290, 84, 38, .35, 0, 7); g.fill(); g.fillStyle = '#51666e'; g.beginPath(); g.ellipse(368, 300, 72, 22, .45, 0, 7); g.fill();
        g.fillStyle = '#e8e6d6'; g.beginPath(); g.ellipse(238, 126, 20, 12, 0, 0, 7); g.fill(); g.fillStyle = '#c78a3a'; g.beginPath(); g.moveTo(222, 120); g.lineTo(150, 136); g.lineTo(222, 133); g.fill();
        g.strokeStyle = '#3a3023'; g.lineWidth = 5; for (const x of [325, 352]) { g.beginPath(); g.moveTo(x, 322); g.lineTo(x - 6, 430); g.stroke(); }
        for (let i = 0; i < 80; i++) { const x = R() > .5 ? R(130) : R(480, w); g.strokeStyle = pick(['#26382a', '#6b6a34', '#8a7a40']); g.lineWidth = 3; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + R(-10, 10), 380, x + R(-40, 40), R(200, 340)); g.stroke(); }
      } else {
        g.fillStyle = '#2a211a'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a4326'; g.fillRect(0, 330, w, 150); g.fillStyle = '#cfc3a5'; g.beginPath(); g.moveTo(60, 340); g.lineTo(330, 330); g.lineTo(390, 440); g.lineTo(120, h); g.fill();
        g.fillStyle = '#4b6d6b'; g.beginPath(); g.ellipse(430, 260, 72, 100, 0, 0, 7); g.fill(); g.fillRect(400, 110, 60, 80);
        for (const [x, y, r, c] of [[210, 340, 48, '#b23a22'], [290, 360, 44, '#d08a2c'], [250, 300, 42, '#8f9a35'], [350, 380, 30, '#4a1f33'], [150, 370, 36, '#c4622a']]) { const q = g.createRadialGradient(x - r * .4, y - r * .4, 2, x, y, r); q.addColorStop(0, '#ffe0b0'); q.addColorStop(.25, c); q.addColorStop(1, '#1b0d08'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      }
      const d = g.getImageData(0, 0, w, h).data; g.lineCap = 'round';
      for (let i = 0; i < 9000; i++) {
        const k = i / 9000, x = R(w), y = R(h), o = ((y | 0) * w + (x | 0)) * 4, j = R(-16, 16), a = Math.sin(x * .012) + Math.cos(y * .015 + s), l = (1 - k) * 15 + 5;
        g.strokeStyle = `rgba(${d[o] + j | 0},${d[o + 1] + j | 0},${d[o + 2] + j | 0},.8)`; g.lineWidth = (1 - k) * 6 + 1.6;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
      }
      const v = g.createRadialGradient(w / 2, h / 2, 120, w / 2, h / 2, 430); v.addColorStop(0, 'rgba(60,35,5,.05)'); v.addColorStop(1, 'rgba(15,8,2,.55)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
    });
  }

  function doc(key, title, lines, o = {}) {
    return tex('doc' + key, 512, 680, (g, w, h) => {
      g.fillStyle = o.paper || '#e9e0c9'; g.fillRect(0, 0, w, h);
      g.fillStyle = o.ink || '#1d1a16'; g.font = '700 30px Georgia'; let y = 64;
      const wrap = (t, f, lh, x = 40) => { g.font = f; let l = ''; for (const wd of t.split(' ')) { if (g.measureText(l + wd).width > w - x * 2) { g.fillText(l, x, y); y += lh; l = ''; } l += wd + ' '; } g.fillText(l, x, y); y += lh; };
      wrap(title, '700 32px Georgia', 38); g.fillRect(40, y - 18, w - 80, 3); y += 22;
      for (const l of lines) { wrap(l.replace('*', ''), (l.startsWith('*') ? '700 ' : '') + '22px Georgia', 32); y += 6; }
      if (o.stamp) { g.save(); g.translate(350, 585); g.rotate(-.2); g.strokeStyle = g.fillStyle = '#b3261e'; g.lineWidth = 5; g.strokeRect(-120, -32, 240, 60); g.font = '700 30px Georgia'; g.textAlign = 'center'; g.fillText(o.stamp, 0, 10); g.restore(); }
      grain(g, w, h, 12);
    });
  }

  const soft = () => tex('soft', 64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.4, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });

  /* ---------- materials ---------- */
  const mat = (color, rough = .8, metal = 0, o = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...o });
  const glow = (color, k = 2) => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k) });
  const M = {
    brass: () => mat('#b98a3e', .28, 1), iron: () => mat('#22262a', .5, .8), bronze: () => mat('#7a5230', .34, .95), steel: () => mat('#9aa5a8', .35, .9),
    dark: () => mat('#241510', .5), gold: () => mat('#c79a45', .36, 1), leather: c => mat(c || '#4a1c14', .48), black: () => mat('#0c0d0e', .6), white: () => mat('#d8d4c8', .7),
  };

  /* ---------- mesh helpers ---------- */
  function add(p, geo, m, x = 0, y = 0, z = 0, o = {}) {
    const e = new T.Mesh(geo, m); e.position.set(x, y, z); if (o.r) e.rotation.set(...o.r); if (o.s) e.scale.set(...o.s);
    e.castShadow = o.cast !== false; e.receiveShadow = true; p.add(e); return e;
  }
  const box = (p, w, h, d, m, x, y, z, o) => add(p, new T.BoxGeometry(w, h, d), m, x, y, z, o);
  const cyl = (p, r1, r2, h, m, x, y, z, o = {}) => add(p, new T.CylinderGeometry(r1, r2, h, o.seg || 24, 1, !!o.open), m, x, y, z, o);
  const sph = (p, r, m, x, y, z, o) => add(p, new T.SphereGeometry(r, 28, 18), m, x, y, z, o);
  const lathe = (p, pts, m, x, y, z, o) => add(p, new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), 32), m, x, y, z, o);
  const plane = (p, w, h, m, x, y, z, o) => add(p, new T.PlaneGeometry(w, h), m, x, y, z, { cast: false, ...o });
  const group = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };

  function taper(p, pts, radii, m, seg = 40) {
    const c = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), n = 12, fr = c.computeFrenetFrames(seg), v = [], ix = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, a = c.getPointAt(u), f = u * (radii.length - 1), k = Math.min(Math.floor(f), radii.length - 2), r = radii[k] + (radii[k + 1] - radii[k]) * (f - k);
      for (let j = 0; j < n; j++) { const q = j / n * 6.2832; const d = fr.normals[i].clone().multiplyScalar(Math.cos(q) * r).addScaledVector(fr.binormals[i], Math.sin(q) * r).add(a); v.push(d.x, d.y, d.z); if (i < seg) { const A = i * n + j, B = i * n + (j + 1) % n; ix.push(A, B, A + n, B, B + n, A + n); } }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals();
    m.side = T.DoubleSide; return add(p, g, m);
  }

  /* wall with real openings, so light coming from outside makes true window pools */
  function wall(p, w, h, holes, m, x, z, ry) {
    const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
    for (const [cx, y, hw, hh] of holes) { const q = new T.Path(); q.moveTo(cx - hw / 2, y); q.lineTo(cx - hw / 2, y + hh); q.lineTo(cx + hw / 2, y + hh); q.lineTo(cx + hw / 2, y); q.closePath(); s.holes.push(q); }
    const g = group(p, x, 0, z, ry); add(g, new T.ExtrudeGeometry(s, { depth: .24, bevelEnabled: false }), m, 0, 0, -.24); g.userData.w = w; return g;
  }
  function trim(g, w, h, m, o = {}) {
    if (o.wains) {
      const segs = o.segs || [[-w / 2, w / 2]];
      for (const [a, b] of segs) {
        const L = b - a, c = (a + b) / 2; box(g, L, o.wains, .05, m, c, o.wains / 2, .025); box(g, L, .07, .1, m, c, o.wains, .05); box(g, L, .17, .08, m, c, .085, .04);
        const n = Math.max(1, Math.round(L / .8)), pw = L / n; for (let i = 0; i < n; i++) { const px = a + pw * (i + .5); box(g, pw - .2, .03, .03, m, px, o.wains - .14, .06); box(g, pw - .2, .03, .03, m, px, .28, .06); box(g, .03, o.wains - .4, .03, m, px - pw / 2 + .11, o.wains / 2 + .07, .06); box(g, .03, o.wains - .4, .03, m, px + pw / 2 - .11, o.wains / 2 + .07, .06); }
      }
    }
    box(g, w, .1, .14, m, 0, h - .05, .07); box(g, w, .07, .08, m, 0, h - .14, .04);
  }

  /* rain running down glass in front of an out-of-focus world */
  const glassMats = [];
  function glassMat(top, bot, lights = 0, rain = 1) {
    const m = new T.ShaderMaterial({
      uniforms: { t: { value: 0 }, top: { value: new T.Color(top) }, bot: { value: new T.Color(bot) }, li: { value: lights }, rn: { value: rain }, fl: { value: 0 }, asp: { value: 1 } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;uniform float t,li,rn,fl,asp;uniform vec3 top,bot;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      vec3 bg(vec2 p){vec3 c=mix(bot,top,smoothstep(0.,1.,p.y));
        for(int k=0;k<2;k++){float s=k==0?6.:10.;vec2 q=p*vec2(asp,1.)*s+float(k)*3.7;vec2 i=floor(q),f=fract(q)-.5;f-=(vec2(h(i),h(i+9.))-.5)*.5;
          float r=.14+.2*h(i+2.);float m=smoothstep(r,r-.07,length(f))*(.55+.45*smoothstep(r-.1,r,length(f)))*step(.52,h(i+4.))*smoothstep(.75,.1,p.y);
          vec3 lc=mix(vec3(1.,.62,.25),vec3(.35,.75,.8),step(.7,h(i+6.)));lc=mix(lc,vec3(1.,.18,.1),step(.93,h(i+7.)));c+=lc*m*li*(.35+.5*h(i+8.));}
        return c;}
      vec3 drop(vec2 p,float s){vec2 a=vec2(2.,1.),g=p*vec2(asp,1.)*s*a;vec2 i0=floor(g);g.y+=t*.22*(.6+h(vec2(i0.x,3.)))+h(vec2(i0.x,1.))*9.;vec2 i=floor(g);float n=h(i);vec2 f=fract(g)-.5;
        float tt=t*(.5+n)+n*6.28;float x=(n-.5)*.7;float y=-sin(tt+sin(tt+sin(tt)*.5))*.42;y-=(f.x-x)*(f.x-x);
        vec2 dp=(f-vec2(x,y))/a;float d=smoothstep(.07,.03,length(dp));
        vec2 tp=(f-vec2(x,-t*.0));tp.y=(fract(f.y*7.)-.5)/7.;float tr=smoothstep(.028,.01,length(tp/a))*smoothstep(-.05,.05,f.y-y)*smoothstep(.5,y,f.y);
        float fog=smoothstep(.05,.02,abs(dp.x))*smoothstep(-.05,.05,f.y-y)*smoothstep(.5,y,f.y);
        return vec3(d*dp+tr*tp,fog)*step(.35,n);}
      void main(){vec3 a=drop(u,2.2)+drop(u*1.3+7.,3.4)+drop(u*1.7+1.5,5.);vec2 o=a.xy*-5.*rn;vec3 c=bg(u+o);float e=clamp(length(a.xy)*22.,0.,1.)*rn;
        c+=vec3(.5,.6,.62)*e*.12*(length(top)+.4);c*=1.-.18*(1.-min(a.z,1.))*rn;c+=vec3(.75,.88,1.)*fl*(.7+u.y);gl_FragColor=vec4(c,1.);}`,
    });
    glassMats.push(m); return m;
  }
  function windowUnit(g, cx, y, w, h, fm, gm, cols = 2, rows = 4) {
    box(g, .09, h + .16, .2, fm, cx - w / 2 - .02, y + h / 2, 0); box(g, .09, h + .16, .2, fm, cx + w / 2 + .02, y + h / 2, 0); box(g, w + .2, .1, .22, fm, cx, y + h + .03, 0); box(g, w + .32, .07, .34, fm, cx, y - .03, .07);
    for (let i = 1; i < cols; i++) box(g, .045, h, .05, fm, cx - w / 2 + w * i / cols, y + h / 2, -.1);
    for (let i = 1; i < rows; i++) box(g, w, .04, .05, fm, cx, y + h * i / rows, -.1);
    if (gm) { gm.uniforms.asp.value = w / h; plane(g, w, h, gm, cx, y + h / 2, -.13); }
  }
  function shaft(p, x, y, z, w, len, color, op, rot) {
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(color) }, o: { value: op } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 c;uniform float o;void main(){float e=smoothstep(0.,.3,u.x)*smoothstep(1.,.7,u.x);gl_FragColor=vec4(c,o*e*pow(max(u.y,0.),1.3)*smoothstep(1.,.95,u.y));}' });
    const e = plane(p, w, len, m, x, y, z, { r: rot }); e.receiveShadow = false; return e;
  }
  function cone(p, x, y, z, r, h, color, op) {
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(color) }, o: { value: op } }, vertexShader: 'varying vec2 u;varying float f;void main(){u=uv;vec4 v=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=abs(dot(n,normalize(-v.xyz)));gl_Position=projectionMatrix*v;}', fragmentShader: 'varying vec2 u;varying float f;uniform vec3 c;uniform float o;void main(){gl_FragColor=vec4(c,o*f*f*pow(max(u.y,0.),1.6));}' });
    const e = cyl(p, .1, r, h, m, x, y - h / 2, z, { open: true, seg: 40, cast: false }); e.receiveShadow = false; return e;
  }
  function dust(p, n, w, h, d, color = '#ffe9c4', size = .018) {
    const v = []; for (let i = 0; i < n; i++) v.push(R(-w / 2, w / 2), R(h), R(-d / 2, d / 2));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    const e = new T.Points(g, new T.PointsMaterial({ map: soft(), color, size, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending })); p.add(e);
    e.userData.tick = t => { e.position.set(Math.sin(t * .07) * .3, Math.sin(t * .1) * .12, Math.cos(t * .05) * .3); }; return e;
  }
  function rainfall(p, n, w, h, d, op = .32) {
    const v = [], e = []; for (let i = 0; i < n; i++) { const x = R(-w / 2, w / 2), y = R(h), z = R(-d / 2, d / 2); v.push(x, y, z, x, y, z); e.push(0, 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('e', new T.Float32BufferAttribute(e, 1));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, o: { value: op } }, vertexShader: `attribute float e;uniform float t;varying float a;void main(){vec3 q=position;q.y=mod(q.y-t*(9.+fract(q.x*7.)*4.),${h.toFixed(1)});q.x+=q.y*.09+e*.045;q.y+=e*.5;a=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`, fragmentShader: 'varying float a;uniform float o;void main(){gl_FragColor=vec4(.36,.5,.55,o*(1.-a*.8));}' });
    const l = new T.LineSegments(g, m); l.frustumCulled = false; l.userData.tick = t => { m.uniforms.t.value = t; }; p.add(l); return l;
  }
  function mirror(p, w, d, o = {}) {
    const r = new T.Reflector(new T.PlaneGeometry(w, d), {
      textureWidth: SMALL ? 512 : 1024, textureHeight: SMALL ? 512 : 1024, clipBias: .003,
      shader: {
        uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, s: { value: 0 }, t: { value: 0 }, w: { value: 0 }, b: { value: 0 } },
        vertexShader: 'uniform mat4 textureMatrix;varying vec4 q;varying vec3 wp;varying vec3 vd;void main(){q=textureMatrix*vec4(position,1.);vec4 a=modelMatrix*vec4(position,1.);wp=a.xyz;vd=cameraPosition-a.xyz;gl_Position=projectionMatrix*viewMatrix*a;}',
        fragmentShader: `uniform sampler2D tDiffuse;uniform float s,t,w,b;varying vec4 q;varying vec3 wp;varying vec3 vd;
          float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
          void main(){vec2 uv=q.xy/q.w;vec2 rp=vec2(n(wp.xz*vec2(1.1,3.)+t*.5)-.5,n(wp.xz*vec2(1.4,4.)-t*.6+8.)-.5)+.4*vec2(n(wp.xz*6.+t)-.5,n(wp.xz*7.-t)-.5);uv+=rp*w;
          vec3 c=vec3(0.);float a=0.;for(int i=-5;i<=5;i++){float k=1.-abs(float(i))/6.;c+=min(texture2D(tDiffuse,uv+vec2((h(gl_FragCoord.xy+float(i))-.5)*b*.5,float(i)*b)).rgb,vec3(6.))*k;a+=k;}c/=a;
          float f=pow(1.-max(dot(normalize(vd),vec3(0.,1.,0.)),0.),2.2);float pd=mix(1.,smoothstep(.3,.62,n(wp.xz*.8)),step(.0001,w)*.55);gl_FragColor=vec4(c,clamp(s*(.25+f)*pd,0.,1.));}`,
      },
    });
    r.getRenderTarget().stencilBuffer = true; const u = r.material.uniforms; u.s.value = o.s ?? .5; u.w.value = o.w ?? 0; u.b.value = o.b ?? .004; r.material.transparent = true; r.material.depthWrite = false;
    r.rotation.x = -Math.PI / 2; r.position.set(o.x || 0, o.y ?? .006, o.z || 0); r.userData.tick = t => { u.t.value = t; }; r.receiveShadow = false; p.add(r); return r;
  }

  /* ---------- furniture and props ---------- */
  function bookcase(p, x, z, ry, w, h, m, n = 5, fill = .92) {
    const g = group(p, x, 0, z, ry), d = .34; box(g, .06, h, d, m, -w / 2, h / 2, 0); box(g, .06, h, d, m, w / 2, h / 2, 0); box(g, w, h, .03, m, 0, h / 2, -d / 2 + .02); box(g, w + .16, .1, d + .08, m, 0, h, 0); box(g, w + .1, .14, d + .04, m, 0, .07, 0);
    const col = ['#5b1a1a', '#1d3b35', '#3b2a17', '#7a5a2a', '#1f2c3d', '#8a7a5c', '#40212e', '#2c3a22', '#6b3318'], bk = [], sh = (h - .2) / n;
    for (let i = 0; i < n; i++) {
      const y = .14 + sh * i; box(g, w, .035, d, m, 0, y, 0); let q = -w / 2 + .06;
      while (q < w / 2 - .1) { const bw = R(.022, .062), bh = sh * R(.6, .87); if (R() < fill) bk.push([q + bw / 2, y + .02 + bh / 2, R(-.02, .05), bw, bh, .2, R() > .95 ? R(-.18, .18) : 0]); else q += R(.05, .2); q += bw + .003; }
    }
    const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat('#fff', .62), bk.length), o = new T.Object3D(), c = new T.Color();
    bk.forEach((b, i) => { o.position.set(b[0], b[1], b[2]); o.scale.set(b[3], b[4], b[5]); o.rotation.z = b[6]; o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(pick(col)).multiplyScalar(R(.7, 1.3))); });
    im.castShadow = im.receiveShadow = true; g.add(im); return g;
  }
  function framed(p, kind, s, w, h, x, y, z, ry = 0, o = {}) {
    const g = group(p, x, y, z, ry); const S = new T.Shape(), f = o.f || .11; const rc = (q, a, b) => { q.moveTo(-a, -b); q.lineTo(a, -b); q.lineTo(a, b); q.lineTo(-a, b); q.closePath(); }; rc(S, w / 2 + f, h / 2 + f); const hole = new T.Path(); rc(hole, w / 2, h / 2); S.holes.push(hole);
    add(g, new T.ExtrudeGeometry(S, { depth: .03, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }), M.gold(), 0, 0, .03); plane(g, w, h, mat('#fff', .5, 0, { map: painting(kind, s) }), 0, 0, .035);
    if (o.lamp) { cyl(g, .02, .02, w * .5, M.brass(), 0, h / 2 + .24, .2, { r: [0, 0, 1.5708] }); box(g, .02, .02, .2, M.brass(), 0, h / 2 + .22, .1); const L = new T.SpotLight(o.lampColor || '#ffd9a0', o.lamp, 6, .95, .8, 1.2); L.position.set(0, h / 2 + .42, .75); L.target.position.set(0, -h * .1, 0); g.add(L, L.target); }
    return g;
  }
  function deskLamp(p, x, y, z, on = true) {
    const g = group(p, x, y, z), br = M.brass(); lathe(g, [[0, 0], [.1, 0], [.1, .015], [.03, .03], [.014, .06], [.014, .3], [0, .3]], br); box(g, .26, .015, .015, br, 0, .31, 0);
    const sh = new T.MeshStandardMaterial({ color: '#0f5a3e', roughness: .15, emissive: on ? '#1c9a62' : '#000', emissiveIntensity: on ? .9 : 0, side: T.DoubleSide });
    add(g, new T.CylinderGeometry(.085, .085, .34, 24, 1, true, Math.PI * .5, Math.PI), sh, 0, .3, 0, { r: [Math.PI / 2, 0, Math.PI / 2], cast: false }).rotation.set(0, 0, Math.PI / 2);
    if (on) { cyl(g, .022, .022, .26, glow('#ffd28a', 5), 0, .33, 0, { r: [0, 0, 1.5708], cast: false }); const l = new T.PointLight('#ffb765', 1.5, 6, 1.6); l.position.set(0, .22, .05); g.add(l); }
    return g;
  }
  function sconce(p, x, y, z, ry, on = true, k = .8) {
    const g = group(p, x, y, z, ry), b = M.brass(); box(g, .08, .24, .03, b, 0, 0, .015); taper(g, [[0, -.05, .02], [0, -.1, .1], [0, -.02, .15]], [.01, .01, .01], b, 12); lathe(g, [[.02, 0], [.05, .03], [.075, .14], [.07, .14]], on ? glow('#ffbe73', 2.4) : mat('#cbbd9d', .4), 0, 0, .15, { cast: false });
    if (on) { const l = new T.PointLight('#ff9f4d', k, 4.5, 1.7); l.position.set(0, .14, .28); g.add(l); } return g;
  }
  function chair(p, x, z, ry, m, seat, arms) {
    const g = group(p, x, 0, z, ry); for (const [a, b] of [[-.21, .2], [.21, .2], [-.21, -.2], [.21, -.2]]) cyl(g, .02, .016, .46, m, a, .23, b, { seg: 10 }); box(g, .5, .07, .48, seat, 0, .48, 0); for (const a of [-.21, .21]) box(g, .04, .62, .04, m, a, .8, -.22, { r: [-.08, 0, 0] }); add(g, new T.BoxGeometry(.4, .42, .05), seat, 0, .85, -.23, { r: [-.08, 0, 0] }); box(g, .5, .07, .05, m, 0, 1.12, -.25);
    if (arms) for (const a of [-.25, .25]) { box(g, .05, .04, .42, m, a, .72, -.02); cyl(g, .018, .018, .24, m, a, .6, .16, { seg: 8 }); } return g;
  }
  function armchair(p, x, z, ry, m) {
    const g = group(p, x, 0, z, ry), rb = (w, h, d, a, b, c, r) => { const s = new T.Shape(), q = .07; s.moveTo(-w / 2 + q, -h / 2); s.lineTo(w / 2 - q, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + q); s.lineTo(w / 2, h / 2 - q); s.quadraticCurveTo(w / 2, h / 2, w / 2 - q, h / 2); s.lineTo(-w / 2 + q, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - q); s.lineTo(-w / 2, -h / 2 + q); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + q, -h / 2); return add(g, new T.ExtrudeGeometry(s, { depth: d - .08, bevelSize: .04, bevelThickness: .04, bevelSegments: 4 }), m, a, b, c - d / 2 + .04, { r: r || [0, 0, 0] }); };
    rb(.8, .26, .78, 0, .3, 0); rb(.6, .13, .6, 0, .48, .08); rb(.8, .8, .16, 0, .82, -.34, [-.12, 0, 0]); rb(.15, .34, .72, -.4, .56, .02); rb(.15, .34, .72, .4, .56, .02); for (const [a, b] of [[-.3, .3], [.3, .3], [-.3, -.3], [.3, -.3]]) cyl(g, .025, .018, .16, M.dark(), a, .08, b); return g;
  }
  function person(p, x, y, z, ry, c = '#16181a', skin = '#6e4b38', hair = '#120d0a') {
    const g = group(p, x, y, z, ry), m = mat(c, .9); add(g, new T.CapsuleGeometry(.17, .3, 6, 14), m, 0, .3, 0, { s: [1.15, 1, .75] }); sph(g, .1, mat(skin, .7), 0, .74, .01, { s: [.86, 1.1, .95] }); sph(g, .108, mat(hair, .9), 0, .77, -.022, { s: [.92, 1.06, .95] }); cyl(g, .045, .055, .1, mat(skin, .7), 0, .62, 0); for (const a of [-1, 1]) add(g, new T.CapsuleGeometry(.05, .26, 4, 8), m, a * .22, .34, .04, { r: [.2, 0, a * .12] }); return g;
  }
  function tent(p, n, x, y, z, ry = 0) {
    const g = group(p, x, y, z, ry), t = tex('tent' + n, 128, 160, (c, w, h) => { c.fillStyle = '#f0c419'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '700 104px Arial'; c.textAlign = 'center'; c.fillText(n, 64, 118); }); const m = mat('#fff', .5, 0, { map: t, side: T.DoubleSide }); plane(g, .1, .125, m, 0, .058, .022, { r: [-.36, 0, 0], cast: true }); plane(g, .1, .125, m, 0, .058, -.022, { r: [.36, Math.PI, 0] , cast: true }); return g;
  }
  function heron(p, x = 0, y = 0, z = 0, r = [0, 0, 0], k = 1) {
    const g = group(p, x, y, z); g.rotation.set(...r); g.scale.setScalar(k); const b = M.bronze();
    lathe(g, [[0, 0], [.085, 0], [.09, .012], [.078, .035], [.05, .05], [0, .055]], b); cyl(g, .005, .006, .16, b, -.012, .125, 0, { seg: 8 }); cyl(g, .005, .006, .16, b, .014, .125, .012, { seg: 8 });
    sph(g, .05, b, .012, .22, 0, { s: [1.55, .8, .72], r: [0, 0, -.32] }); taper(g, [[.04, .215, 0], [.1, .185, 0], [.135, .155, 0]], [.034, .022, .003], b, 14); taper(g, [[-.04, .235, 0], [-.085, .27, 0], [-.05, .325, 0], [-.028, .37, 0], [-.055, .405, 0]], [.027, .016, .012, .012, .014], b); sph(g, .017, b, -.06, .407, 0, { s: [1.35, .9, .9] }); add(g, new T.ConeGeometry(.007, .085, 10), b, -.115, .398, 0, { r: [0, 0, 1.68] }); taper(g, [[-.045, .413, 0], [-.015, .41, 0], [.012, .395, 0]], [.004, .003, .001], b, 8); return g;
  }
  function deskClock(p, x, y, z, ry = 0) {
    const g = group(p, x, y, z, ry), t = tex('clk942', 256, 256, (c) => { c.fillStyle = '#efe5cc'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#1b1815'; c.font = '700 27px Georgia'; c.textAlign = 'center'; for (let i = 1; i < 13; i++) { const a = i * .5236 - 1.5708; c.fillText(['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i], 128 + Math.cos(a) * 94, 138 + Math.sin(a) * 94); } const hand = (a, l, w) => { c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); c.stroke(); }; hand((9 + 42 / 60) * .5236, 52, 8); hand(42 * .10472, 78, 5); c.strokeStyle = '#a3261c'; hand(.3, 82, 2); c.beginPath(); c.arc(128, 128, 7, 0, 7); c.fill(); });
    const w = mat('#3a1d10', .3); cyl(g, .1, .1, .07, w, 0, .115, 0, { r: [1.5708, 0, 0], seg: 48 }); box(g, .24, .035, .1, w, 0, .018, 0); add(g, new T.TorusGeometry(.088, .008, 10, 48), M.brass(), 0, .115, .036); add(g, new T.CircleGeometry(.085, 48), mat('#fff', .5, 0, { map: t }), 0, .115, .0365); return g;
  }
  function matchbook(p, x, y, z, r = [0, 0, 0], k = 1) {
    const g = group(p, x, y, z); g.rotation.set(...r); g.scale.setScalar(k); const t = tex('mb', 256, 300, (c) => { c.fillStyle = '#10302b'; c.fillRect(0, 0, 256, 300); c.strokeStyle = c.fillStyle = '#e0b45c'; c.lineWidth = 5; c.strokeRect(14, 14, 228, 272); c.beginPath(); c.arc(128, 118, 58, 0, 7); c.stroke(); c.beginPath(); c.ellipse(128, 118, 24, 58, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(70, 118); c.lineTo(186, 118); c.stroke(); c.font = '700 22px Georgia'; c.textAlign = 'center'; c.fillText('THE MERIDIAN', 128, 222); c.font = 'italic 22px Georgia'; c.fillText('members only', 128, 256); });
    box(g, .05, .058, .008, mat('#10302b', .5), 0, .029, 0); plane(g, .05, .058, mat('#fff', .45, 0, { map: t }), 0, .029, .0045); box(g, .05, .012, .011, mat('#4a2018', .9), 0, .006, 0); return g;
  }
  function burntMatch(p, x, y, z, ry) { const g = group(p, x, y, z, ry); box(g, .045, .002, .003, mat('#cdb383', .9), 0, 0, 0); box(g, .014, .0025, .0032, mat('#0b0908', 1), .026, 0, 0); return g; }
  function vase(p, x, y, z, c, k = 1, v = 0) { const sh = [[[0, 0], [.08, 0], [.07, .02], [.15, .16], [.17, .28], [.1, .42], [.055, .48], [.09, .55], [.08, .55]], [[0, 0], [.1, 0], [.13, .1], [.13, .3], [.05, .4], [.04, .58], [.07, .62], [.06, .62]]][v]; return lathe(p, sh.map(([a, b]) => [a * k, b * k]), mat(c, .16, .05), x, y, z); }
  function plinth(p, x, z, h = 1, m) { box(p, .44, h, .44, m, x, h / 2, z); box(p, .52, .06, .52, m, x, h, z); box(p, .52, .1, .52, m, x, .05, z); }
  function tree(p, x, z, h, m) {
    const S = []; const go = (o, d, l, r, k) => { const e = o.clone().addScaledVector(d, l); S.push([o, e, r]); if (k) for (let i = 0; i < (k > 3 ? 2 : 3); i++) go(e, d.clone().add(new T.Vector3(R(-.75, .75), R(-.1, .5), R(-.75, .75))).normalize(), l * R(.62, .82), r * .62, k - 1); };
    go(new T.Vector3(x, 0, z), new T.Vector3(R(-.1, .1), 1, 0).normalize(), h * .3, h * .025, 5); const im = new T.InstancedMesh(new T.CylinderGeometry(.62, 1, 1, 5), m, S.length), o = new T.Object3D(), up = new T.Vector3(0, 1, 0);
    S.forEach(([a, b, r], i) => { o.position.copy(a).lerp(b, .5); o.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize()); o.scale.set(r, a.distanceTo(b), r); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = true; im.frustumCulled = false; p.add(im);
  }
  function streetLamp(p, x, z, on = true, k = 2.4) {
    const g = group(p, x, 0, z), i = M.iron(); lathe(g, [[0, 0], [.16, 0], [.16, .12], [.09, .2], [.07, .6], [.045, .7], [.04, 3], [.07, 3.05], [0, 3.08]], i); cyl(g, .16, .1, .36, on ? glow('#ffc47a', 3.2) : mat('#33383a', .2), 0, 3.26, 0, { seg: 6, cast: false }); cyl(g, .03, .2, .16, i, 0, 3.52, 0, { seg: 6 }); sph(g, .04, i, 0, 3.63, 0);
    if (on) { const l = new T.PointLight('#ffa552', k, 11, 1.5); l.position.set(0, 3.1, 0); g.add(l); const s = new T.Sprite(new T.SpriteMaterial({ map: soft(), color: '#ff9b45', transparent: true, opacity: .32, depthWrite: false, blending: T.AdditiveBlending })); s.scale.setScalar(3.4); s.position.y = 3.26; g.add(s); } return g;
  }
  function house(p, x, z, k, lit) {
    const g = group(p, x, 0, z); g.scale.setScalar(k); const st = mat('#6a6f6c', .95, 0, { map: plaster('#7c807a', .3, .3) }), rf = mat('#1a2022', .55), tr = mat('#98998d', .8), dk = mat('#0c1214', .12, .4), wl = glow('#ffb45e', 1.5);
    box(g, 11, 6.4, 6, st, 0, 3.2, 0); const gable = (w, h, d, gx, gy, gz, ry) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); return add(g, new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), rf, gx, gy, gz, { r: [0, ry, 0] }); };
    gable(6.9, 2.9, 11.6, -5.8, 6.4, 0, 1.5708); for (const s of [-3.7, 3.7]) { box(g, 3, 6.9, 1.4, st, s, 3.45, 3.2); gable(3.5, 2.5, 4.2, s, 6.9, -.1, 0); }
    const win = (a, b, c, w = .85, h = 1.5) => { box(g, w + .24, h + .24, .1, tr, a, b, c); plane(g, w, h, lit && lit(a, b) ? wl : dk, a, b, c + .06); box(g, .05, h, .04, tr, a, b, c + .08); box(g, w, .05, .04, tr, a, b + .2, c + .08); };
    for (const s of [-3.7, 3.7]) for (const y of [1.9, 5]) for (const o of [-.7, .7]) win(s + o, y, 3.9); for (const a of [-1.4, 0, 1.4]) win(a, 5, 3.02); for (const a of [-1.5, 1.5]) win(a, 1.9, 3.02); win(-3.7, 7.9, 4.14, .6, .8); win(3.7, 7.9, 4.14, .6, .8);
    box(g, 1.1, 2.2, .12, mat('#1c0f0c', .4), 0, 1.3, 3.04); box(g, 2.4, .2, 1.4, tr, 0, 2.75, 3.6); for (const s of [-1, 1]) cyl(g, .1, .12, 2.6, tr, s, 1.4, 4.1); for (let i = 0; i < 3; i++) box(g, 2.6 + i * .4, .14, 1.5 + i * .4, tr, 0, .32 - i * .14, 3.7); for (const s of [-4.6, 4.6]) { box(g, .8, 2.6, .8, st, s, 9.2, -.6); box(g, .96, .14, .96, tr, s, 10.5, -.6); } return g;
  }
  return { T, srand, R, pick, tex, shade, wood, plaster, damask, concrete, brick, cobble, rug, painting, doc, soft, mat, glow, M, add, box, cyl, sph, lathe, plane, group, taper, wall, trim, glassMat, glassMats, windowUnit, shaft, cone, dust, rainfall, mirror, bookcase, framed, deskLamp, sconce, chair, armchair, person, tent, heron, deskClock, matchbook, burntMatch, vase, plinth, tree, streetLamp, house };
})();
