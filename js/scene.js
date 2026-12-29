/* ฉากหลัง 5 ธีม + การวาดด่าน + ภาพลวงตา */
(function (G) {
  'use strict';
  const A = G.art, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TILE = 768, LH = 190;
  const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];

  const THEMES = {
    dawn:   { sky: ['#5f7fc4', '#93a9dc', '#f3b9b0', '#ffd9a0', '#fff0c4'], sun: [0.72, 0.62, 17, '#fff6cf', '#ffe08a'], cloud: ['#ffffff', '#f7cfd0'], hill: ['#a9a5cf', '#8d92c0'], leaf: ['#3f7a5c', '#5fa06a', '#93c878'], bloom: '#ffd23f', wall: ['#f6e8cf', '#d9c0a4', '#b0584a'], win: '#7fa3cf', path: ['#d9cdbd', '#c4b5a4', '#efe6d8'], grass: ['#6fae5f', '#4c8a50'] },
    noon:   { sky: ['#2f8fd8', '#58b0ea', '#8fd0f5', '#c6ebfb'], sun: [0.2, 0.2, 13, '#fffbe0', '#ffe98f'], cloud: ['#ffffff', '#cfe6f7'], hill: ['#8cc3dd', '#6fa9c4'], leaf: ['#2f7d4b', '#4aa356', '#86cf62'], bloom: '#ffd23f', wall: ['#ffffff', '#cbd5e4', '#7a8093'], win: '#5b8ec4', path: ['#b9bfcc', '#a3aabb', '#d8dde8'], grass: ['#5cb45a', '#3d8c4c'] },
    market: { sky: ['#4aa6c9', '#86cbd6', '#d6ebc9', '#ffeeb0'], sun: [0.5, 0.14, 15, '#fffdf0', '#fff0a3'], cloud: ['#ffffff', '#f2ecd2'], hill: ['#b4cfae', '#94b797'], leaf: ['#3b7f47', '#5da34d', '#a2cc5c'], bloom: '#ff8f5a', wall: ['#ffe3b8', '#e3b98a', '#3d8f8a'], win: '#8c6a56', path: ['#dba877', '#c78f60', '#eec59a'], grass: ['#c58d5c', '#9e6b46'] },
    field:  { sky: ['#4b3f7f', '#9a4f8c', '#e8705f', '#ffa65a', '#ffd987'], sun: [0.62, 0.74, 24, '#fff0b0', '#ffc65c'], cloud: ['#ffb38a', '#c96a7d'], hill: ['#a45a7e', '#7f4a77'], leaf: ['#3d3a5c', '#5a4a66', '#8a5f69'], bloom: '#ffb04a', wall: ['#a8636a', '#7a4660', '#4a3358'], win: '#ffd987', path: ['#b5744f', '#985a45', '#d69665'], grass: ['#c9973c', '#8d6a3a'] },
    night:  { sky: ['#120f2e', '#1d1a4a', '#332a68', '#57397d'], sun: [0.78, 0.2, 13, '#fff9dc', '#e4dcc0'], cloud: ['#3b3470', '#2a2558'], hill: ['#241f50', '#1c1841'], leaf: ['#17243f', '#20374f', '#2f5560'], bloom: '#ffc94d', wall: ['#5a4a82', '#413566', '#8a4a5c'], win: '#ffd76b', path: ['#e9e4f2', '#3a3357', '#8b86a3'], grass: ['#2b2550', '#1d1940'] }
  };

  function sky(th, w, h) {
    const c = A.canvas(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data, col = th.sky.map(hex), n = col.length - 1;
    for (let y = 0; y < h; y++) {
      const v = Math.min(n - 0.001, y / h * n * 1.05), i = Math.floor(v), f = v - i;
      for (let q = 0; q < w; q++) {
        const p = f * 16 > BAYER[(y & 3) * 4 + (q & 3)] + 0.5 ? col[i + 1] : col[i], o = (y * w + q) * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    x.putImageData(im, 0, 0);
    const R = A.rect(x), [sx, sy, r, c1, c2] = th.sun, X = Math.round(sx * w), Y = Math.round(sy * h);
    if (th === THEMES.night) { const r0 = G.rng(7); for (let i = 0; i < w * h / 900; i++) { const X0 = r0() * w, Y0 = r0() * h * 0.75; R(X0, Y0, 1, 1, r0() < 0.3 ? '#fff' : '#a9a0dd'); if (r0() < 0.08) { R(X0 - 1, Y0, 3, 1, '#cfc8ff'); R(X0, Y0 - 1, 1, 3, '#cfc8ff'); } } }
    x.globalAlpha = 0.25; disc(R, X, Y, r + 7, c2); x.globalAlpha = 0.35; disc(R, X, Y, r + 3, c2); x.globalAlpha = 1; disc(R, X, Y, r, c1);
    if (th === THEMES.night) { disc(R, X - 4, Y - 2, 3, c2); disc(R, X + 4, Y + 4, 2, c2); disc(R, X + 3, Y - 6, 1, c2); }
    if (th === THEMES.field) for (let i = 0; i < 5; i++) R(X - r, Y + 4 + i * 4, r * 2, 1 + (i >> 1), th.sky[3]);
    return c;
  }
  function disc(R, cx, cy, r, c) { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r + r * 0.8 - y * y)); R(cx - w, cy + y, w * 2 + 1, 1, c); } }

  // วาดซ้ำที่ขอบเพื่อให้ต่อกันสนิท
  const wrap = (x, w, f) => { f(x); if (x + w > TILE) f(x - TILE); if (x < 0) f(x + TILE); };

  function clouds(th) {
    const c = A.canvas(TILE, 110), R = A.rect(c.getContext('2d')), r = G.rng(21);
    for (let i = 0; i < 9; i++) {
      const X = i * TILE / 9 + r() * 40, Y = 18 + r() * 70, n = 3 + Math.floor(r() * 3), seeds = Array.from({ length: n }, () => 5 + Math.floor(r() * 7));
      wrap(X, 90, q => {
        seeds.forEach((s, k) => disc(R, q + 10 + k * 11, Y + 2, s, th.cloud[1]));
        seeds.forEach((s, k) => disc(R, q + 10 + k * 11, Y - 1, s - 1, th.cloud[0]));
        const cx = c.getContext('2d'); cx.globalCompositeOperation = 'source-atop'; R(q - 6, Y + 4, n * 11 + 28, 5, th.cloud[1]); cx.globalCompositeOperation = 'source-over'; c.getContext('2d').clearRect(Math.round(q) - 4, Math.round(Y) + 8, n * 11 + 24, 8);
      });
    }
    return c;
  }

  function hills(th) {
    const c = A.canvas(TILE, LH), R = A.rect(c.getContext('2d')), k = Math.PI * 2 / TILE;
    for (let x = 0; x < TILE; x++) {
      const a = 62 + Math.sin(x * k * 3) * 14 + Math.sin(x * k * 7 + 1) * 6, b = 40 + Math.sin(x * k * 4 + 2) * 10 + Math.sin(x * k * 11) * 4;
      R(x, LH - a, 1, a, th.hill[0]); R(x, LH - b, 1, b, th.hill[1]);
    }
    if (th === THEMES.noon || th === THEMES.dawn || th === THEMES.night) { // เมืองไกล ๆ
      const r = G.rng(5);
      for (let i = 0; i < 26; i++) { const X = i * 30 + r() * 10, h = 40 + r() * 42, w = 14 + r() * 14; if (X + w > TILE) continue; R(X, LH - h, w, h, th.hill[1]); if (th === THEMES.night) for (let j = 0; j < 7; j++) R(X + 2 + r() * (w - 5), LH - h + 4 + r() * (h - 30), 2, 2, r() < 0.5 ? '#ffd76b' : '#6d5fae'); }
    }
    return c;
  }

  function tree(R, x, base, s, th, r, bloom) {
    const [d, m, l] = th.leaf, tr = th === THEMES.night ? '#2a2145' : th === THEMES.field ? '#33284a' : '#7a5138';
    R(x - 3, base - s * 1.1, 6, s * 1.1, tr); R(x - 5, base - 3, 10, 3, tr); R(x - 1, base - s * 1.1, 2, s, th === THEMES.night ? '#3b3060' : '#99694a');
    const y = base - s * 1.7, blobs = [[-0.75, 0.25, 0.55], [0.75, 0.25, 0.55], [-0.35, -0.3, 0.6], [0.4, -0.3, 0.6], [0, 0.2, 0.75]];
    blobs.forEach(b => disc(R, Math.round(x + b[0] * s), Math.round(y + b[1] * s + 3), Math.round(b[2] * s), d));
    blobs.forEach(b => disc(R, Math.round(x + b[0] * s - 1), Math.round(y + b[1] * s), Math.round(b[2] * s - 3), m));
    blobs.forEach(b => disc(R, Math.round(x + b[0] * s - 3), Math.round(y + b[1] * s - 4), Math.round(b[2] * s * 0.45), l));
    if (bloom) for (let i = 0; i < s * 1.7; i++) { // ช่อดอกคูน
      const a = r() * 6.28, q = Math.sqrt(r()) * s * 1.05, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q * 0.72 + 2;
      R(X, Y, 2, 3 + r() * 4, th.bloom); R(X, Y, 1, 1, '#fff3b0');
    }
  }
  function sugarPalm(R, x, base, h, c) {
    R(x - 2, base - h, 4, h, c);
    for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28; for (let q = 0; q < 14; q++) R(x + Math.cos(a) * q, base - h + Math.sin(a) * q + q * q * 0.02, 3 - (q > 9 ? 1 : 0), 2, c); }
  }
  function building(R, x, base, w, h, th, style) {
    const [a, b, roof] = th.wall, lit = th === THEMES.night;
    R(x, base - h, w, h, a); R(x + w - 6, base - h, 6, h, b); R(x, base - 5, w, 5, b);
    if (style) { // หลังคาจั่วซ้อนแบบอาคารไทย
      for (let i = 0; i < 16; i++) R(x - 8 + i * 2.2, base - h - i, w + 16 - i * 4.4, 1, roof);
      const cx = x + w / 2; for (let i = 0; i < 20; i++) R(cx - 21 + i, base - h - i - 5, 42 - i * 2, 1, i < 2 ? '#f7c331' : roof); for (let i = 0; i < 12; i++) R(cx - 12 + i, base - h - i - 6, 24 - i * 2, 1, b);
      R(cx - 1, base - h - 31, 2, 8, '#f7c331');
    } else { R(x - 3, base - h - 4, w + 6, 5, roof); R(x + 8, base - h - 11, 16, 7, b); }
    for (let y = base - h + 9; y < base - 24; y += 17) {
      R(x, y + 12, w - 6, 1, b);
      for (let q = x + 6; q < x + w - 14; q += 13) { const on = !lit || (q * 7 + y * 3) % 5 > 1; R(q, y, 8, 10, on ? th.win : '#2a2450'); R(q, y, 8, 1, b); if (on) { R(q + 1, y + 2, 2, 5, '#ffffff'); } R(q + 4, y, 1, 10, b); }
    }
    R(x + w / 2 - 8, base - 19, 16, 19, b); R(x + w / 2 - 6, base - 17, 5, 17, th.win); R(x + w / 2 + 1, base - 17, 5, 17, th.win);
  }
  function label(x, text, size, fill, cx, y, line) { const t = A.pixelText(text, size, fill, { line }); x.drawImage(t, Math.round(cx - t.width / 2), Math.round(y - t.height / 2)); }

  function mid(name, th) {
    const c = A.canvas(TILE, LH), x = c.getContext('2d'), R = A.rect(x), r = G.rng(11), B = LH;
    if (name === 'dawn') {
      building(R, 70, B, 130, 74, th, true); building(R, 470, B, 110, 88, th, false);
      R(268, B - 78, 12, 78, '#8b8fa3'); R(400, B - 78, 12, 78, '#8b8fa3'); R(268, B - 78, 3, 78, '#b9bdce'); R(400, B - 78, 3, 78, '#b9bdce'); R(258, B - 92, 164, 24, '#6b7086'); R(258, B - 92, 164, 3, '#f7c331'); R(258, B - 71, 164, 3, '#f7c331');
      label(x, 'มมส', 16, '#ffe15a', 340, B - 83); [[264, 98], [396, 98]].forEach(q => { R(q[0], B - q[1], 20, 6, '#f7c331'); R(q[0] + 6, B - q[1] - 7, 8, 7, '#f7c331'); });
      [30, 235, 445, 610, 690].forEach((X, i) => tree(R, X, B, 21 + (i % 3) * 4, th, r, true));
    } else if (name === 'noon') {
      building(R, 20, B, 150, 104, th, false); building(R, 262, B, 170, 78, th, true); building(R, 540, B, 140, 118, th, false);
      [205, 238, 470, 510, 720].forEach((X, i) => tree(R, X, B, 20 + (i % 3) * 5, th, r, i % 2 === 0));
      label(x, 'คณะ', 14, '#ffffff', 347, B - 66, '#7a8093');
    } else if (name === 'market') {
      const cols = [['#d8433b', '#fff4e0'], ['#2f9a8f', '#fff4e0'], ['#f2a02c', '#fff4e0'], ['#4c74b8', '#fff4e0'], ['#c2508a', '#fff4e0'], ['#5f9a45', '#fff4e0']];
      const names = ['ส้มตำ', 'ลูกชิ้น', 'ชานม', 'ไก่ย่าง', 'น้ำปั่น', 'หมูปิ้ง'];
      building(R, 90, B, 150, 110, th, false); building(R, 480, B, 160, 100, th, false);
      for (let i = 0; i < 6; i++) {
        const X = 8 + i * 128, [a, b] = cols[i];
        R(X + 4, B - 58, 3, 58, '#7b4f2a'); R(X + 97, B - 58, 3, 58, '#7b4f2a'); R(X + 7, B - 48, 90, 30, '#8a5a3c'); R(X + 7, B - 48, 90, 8, '#6a4230');
        for (let q = 0; q < 13; q++) { R(X + q * 8, B - 66, 8, 13, q % 2 ? b : a); R(X + 1 + q * 8, B - 53, 6, 2, q % 2 ? b : a); }
        R(X + 2, B - 70, 100, 4, a); R(X, B - 22, 104, 22, '#d39a5c'); R(X, B - 22, 104, 3, '#efc084'); R(X, B - 6, 104, 6, '#a9743f');
        for (let q = 0; q < 8; q++) { const cc = ['#d8433b', '#ffd23f', '#5f9a45', '#ff8f5a'][Math.floor(r() * 4)]; disc(R, X + 10 + q * 12, B - 26, 4, cc); R(X + 8 + q * 12, B - 28, 2, 1, '#fff'); }
        label(x, names[i], 13, '#fff4e0', X + 52, B - 40, '#3d2430');
      }
    } else if (name === 'field') {
      [40, 78, 250, 430, 462, 640].forEach((X, i) => sugarPalm(R, X, B - 14, 62 + (i * 17) % 34, i % 2 ? '#4a3358' : '#3a2a4e'));
      R(310, B - 44, 70, 30, '#5b3a5e'); for (let i = 0; i < 22; i++) R(300 + i * 2, B - 44 - i, 90 - i * 4, 1, '#3f2a4c'); R(318, B - 38, 10, 10, '#ffd987'); R(350, B - 38, 10, 10, '#ffd987'); [312, 340, 374].forEach(X => R(X, B - 14, 3, 14, '#3f2a4c'));
      tree(R, 540, B - 10, 27, th, r, false); tree(R, 180, B - 10, 23, th, r, false);
      for (let X = 0; X < TILE; X += 2) { const h = 15 + Math.sin(X * 0.4) * 2 + (X * 7 % 5); R(X, B - h, 2, h, X % 4 ? '#d99b3a' : '#b87a35'); R(X, B - h, 1, 2, '#ffd987'); }
    } else {
      const X = 250; R(X - 20, B - 12, 300, 12, '#8b7bb0'); R(X - 12, B - 20, 284, 8, '#6d5f96');
      building(R, X, B - 18, 260, 84, th, true); for (let i = 0; i < 9; i++) { R(X + 14 + i * 28, B - 98, 7, 80, '#c9b8e8'); R(X + 14 + i * 28, B - 98, 2, 80, '#efe6ff'); }
      [40, 120, 195, 570, 640, 720].forEach((q, i) => tree(R, q, B, 21 + (i % 3) * 5, th, r, i % 2 === 0));
      for (let i = 0; i <= 96; i++) { const q = i * 8, y = B - 118 + Math.sin((i % 12) / 12 * Math.PI) * 15; R(q, y, 8, 1, '#6d5f96'); if (i % 3 === 1) { const k = ['#ffd76b', '#ff8f7a', '#8fe3d0'][Math.floor(i / 3) % 3]; R(q, y + 1, 6, 7, k); R(q + 1, y + 2, 2, 3, '#fff'); } }
      label(x, 'หอประชุม', 15, '#ffe15a', X + 130, B - 106, '#241f50');
    }
    return c;
  }
  function near(name, th) {
    const c = A.canvas(TILE, 80), R = A.rect(c.getContext('2d')), r = G.rng(3), B = 80, [d, m, l] = th.leaf;
    for (let i = 0; i < 26; i++) { const X = i * TILE / 26 + r() * 8, s = 6 + r() * 6; wrap(X, 30, q => { disc(R, q + 8, B + 1, Math.round(s + 2), d); disc(R, q + 7, B - 1, Math.round(s), m); disc(R, q + 5, B - 4, Math.round(s * 0.4), l); if (i % 2 && name !== 'field') { R(q + 5, B - s, 2, 2, th.bloom); R(q + 11, B - s + 3, 2, 2, th.bloom); } }); }
    for (let i = 0; i < 4; i++) { // เสาไฟ + ธงเหลืองเทา
      const X = 60 + i * 192; R(X, B - 76, 3, 76, '#4a4a63'); R(X, B - 76, 1, 76, '#7c7f9c'); R(X - 8, B - 76, 19, 2, '#4a4a63'); R(X - 9, B - 74, 5, 4, '#ffe891'); R(X + 7, B - 74, 5, 4, '#ffe891');
      R(X + 4, B - 62, 11, 22, '#f7c331'); R(X + 4, B - 51, 11, 11, '#7d8296'); R(X + 4, B - 40, 4, 3, '#7d8296'); R(X + 11, B - 40, 4, 3, '#7d8296');
    }
    return c;
  }
  function ground(name, th) {
    const c = A.canvas(TILE, 64), R = A.rect(c.getContext('2d')), [a, b, l] = th.path;
    R(0, 0, TILE, 64, a);
    if (name === 'night') { // Café wall illusion: เส้นขนานที่ดูเอียง
      R(0, 0, TILE, 64, '#8b86a3');
      for (let y = 0; y < 5; y++) { const o = [0, 4, 8, 4, 0][y]; for (let X = -16; X < TILE; X += 32) wrap(X + o, 16, q => R(q, 4 + y * 12, 16, 11, '#2b2550')), wrap(X + o + 16, 16, q => R(q, 4 + y * 12, 16, 11, '#efeaf7')); }
      R(0, 0, TILE, 4, '#f7c331'); R(0, 3, TILE, 1, '#b57f17');
    } else if (name === 'field') {
      const r = G.rng(9); R(0, 0, TILE, 4, th.grass[0]); R(0, 4, TILE, 2, th.grass[1]); for (let i = 0; i < 380; i++) R(r() * TILE, 7 + r() * 55, 2 + r() * 5, 1, r() < 0.5 ? b : l); for (let X = 0; X < TILE; X += 6) R(X, -1 + (X % 4), 1, 3, '#ffd987');
    } else {
      R(0, 0, TILE, 3, th.grass[0]); R(0, 3, TILE, 2, th.grass[1]);
      for (let y = 0; y < 5; y++) { R(0, 5 + y * 12, TILE, 1, b); for (let X = 0; X < TILE; X += 32) { R(X + (y % 2 ? 16 : 0), 5 + y * 12, 1, 12, b); R(X + (y % 2 ? 17 : 1), 6 + y * 12, 14, 1, l); } }
    }
    return c;
  }

  const packs = {};
  const pack = n => packs[n] || (packs[n] = { th: THEMES[n], cloud: clouds(THEMES[n]), hill: hills(THEMES[n]), mid: mid(n, THEMES[n]), near: near(n, THEMES[n]), ground: ground(n, THEMES[n]), sky: {} });
  G.clearPacks = () => Object.keys(packs).forEach(k => delete packs[k]);

  /* ---------- Scene ---------- */
  G.Scene = function (canvas) {
    const x = canvas.getContext('2d'), S = { W: 384, H: 216, gy: 176, calm: false };
    let buf, bx, fogTile, spiralMap, spiralCv, parts = [], pops = [], shake = 0, bgPos = 0;

    S.size = function (w, h) {
      S.W = Math.max(200, Math.round(w)); S.H = Math.max(180, Math.round(h));
      canvas.width = S.W; canvas.height = S.H; x.imageSmoothingEnabled = false;
      S.gy = S.H - Math.round(Math.min(62, Math.max(34, S.H * 0.17))); S.px = Math.round(Math.max(44, S.W * 0.19));
      buf = A.canvas(S.W, S.H); bx = buf.getContext('2d');
      const mw = Math.ceil(S.W / 2), mh = Math.ceil(S.H / 2), cx = mw * 0.62, cy = mh * 0.42; spiralCv = A.canvas(mw, mh);
      spiralMap = new Float32Array(mw * mh); for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) { const dx = i - cx, dy = j - cy; spiralMap[j * mw + i] = Math.atan2(dy, dx) * 3 + Math.log(4 + Math.hypot(dx, dy)) * 7; }
      if (!fogTile) { fogTile = A.canvas(256, 256); const f = fogTile.getContext('2d'), r = G.rng(8), bl = Array.from({ length: 60 }, () => [r() * 256, r() * 256, 14 + r() * 24]); f.fillStyle = '#eee6f4'; for (let j = 0; j < 256; j += 1) for (let i = 0; i < 256; i += 1) { let v = 0; for (const b of bl) { let dx = Math.abs(i - b[0]), dy = Math.abs(j - b[1]); dx = Math.min(dx, 256 - dx); dy = Math.min(dy, 256 - dy); const q = 1 - (dx * dx + dy * dy) / (b[2] * b[2]); if (q > 0) v += q; } if (v * 14 + 7 > BAYER[(j & 3) * 4 + (i & 3)]) f.fillRect(i, j, 1, 1); } }
    };

    const tile = (img, off, y) => { const w = img.width; let q = -(((off % w) + w) % w); for (q = Math.round(q); q < S.W; q += w) x.drawImage(img, q, y); };

    function background(name, dist, t) {
      const p = pack(name), key = S.W + 'x' + S.gy; if (!p.sky[key]) p.sky = { [key]: sky(p.th, S.W, S.gy) };
      x.drawImage(p.sky[key], 0, 0);
      tile(p.cloud, dist * 0.05 + t * 3, Math.max(4, S.gy - 200));
      tile(p.hill, dist * 0.12, S.gy - LH + 6); tile(p.mid, dist * 0.35, S.gy - LH); tile(p.near, dist * 0.7, S.gy - 78);
    }
    const drawGround = (name, dist) => { const g = pack(name).ground; tile(g, dist, S.gy); for (let y = S.gy + 53; y < S.H - 11; y += 48) for (let q = -(((Math.round(dist) % TILE) + TILE) % TILE); q < S.W; q += TILE) x.drawImage(g, 0, 5, TILE, 48, q, y, TILE, 48);
      if (S.H - S.gy > 64) for (let i = 0; i < 4; i++) { x.fillStyle = name === 'night' ? 'rgba(20,15,45,.34)' : 'rgba(40,25,50,.09)'; x.fillRect(0, S.gy + 53 + i * 24, S.W, S.H); } };

    function spiral(t, a) {
      const w = spiralCv.width, h = spiralCv.height, c = spiralCv.getContext('2d'), im = c.createImageData(w, h), d = im.data, o = S.calm ? 0 : t * 3.2;
      for (let i = 0; i < w * h; i++) { const on = Math.sin(spiralMap[i] - o) > 0, k = i * 4; d[k] = on ? 247 : 40; d[k + 1] = on ? 195 : 28; d[k + 2] = on ? 49 : 84; d[k + 3] = 255; }
      c.putImageData(im, 0, 0); x.globalAlpha = 0.62 * a; x.save(); x.beginPath(); x.rect(0, 0, S.W, S.gy); x.clip(); x.drawImage(spiralCv, 0, 0, S.W, S.H); x.restore(); x.globalAlpha = 1;
    }

    function item(e, X, run) {
      const t = run.t, lead = e.t - t;
      if (e.kind !== 'bubble') { const im = A.obstacle(e); x.drawImage(im, Math.round(X - im.width / 2), S.gy - im.height + 2); return; }
      const cy = S.gy - e.h - G.bobAt(e, t) * 1;
      let type = e.type, variant = e.variant || 0, real = true;
      if (e.disguise) {
        const flick = ((t + e.phase) % 0.8) < 0.13;
        if (lead > G.revealLead(run.idx) && !flick) { type = e.disguise; variant = 0; real = false; }
        else if (lead <= G.revealLead(run.idx) && !e.shown) { e.shown = true; S.puff(X, cy, ['#ffffff', '#c9b8ff', '#ff8fa0'], 12); G.sfx && G.sfx('reveal'); }
      }
      if (!e.ghost) { x.fillStyle = 'rgba(20,14,40,.38)'; const w = e.lane === 'high' ? 8 : e.lane === 'mid' ? 11 : 14; x.fillRect(Math.round(X - w), S.gy + 3, w * 2, 2); x.fillRect(Math.round(X - w + 3), S.gy + 2, w * 2 - 6, 4); }
      const rim = run.lv.rim ? (e.good ? 'good' : 'bad') : 'plain';
      let s = e.pulse ? 1 + Math.sin(t * 5 + e.phase) * 0.28 : 1; // ขนาดหลอกตา แต่กรอบชนเท่าเดิม
      const b = Math.round(17 * s), n = Math.round(12 * s), GX = e.ghost ? X + Math.sin(t * 11 + e.phase) * 2.5 : X;
      if (e.ghost) x.globalAlpha = 0.66;
      x.drawImage(A.bubble(rim), Math.round(GX - b), Math.round(cy - b), b * 2, b * 2);
      const im = A.item(type, variant, run.lv.rim && !e.good);
      if (e.disguise && !real && ((t + e.phase) % 0.8) < 0.2) { for (let q = 0; q < 24; q += 4) x.drawImage(im, 0, q, 24, 4, Math.round(GX - n + (q % 8 ? 2 : -2)), Math.round(cy - n + q * s), n * 2, Math.ceil(4 * s)); }
      else x.drawImage(im, Math.round(GX - n), Math.round(cy - n), n * 2, n * 2);
      if (run.lv.rim && e.good) { const g = A.tag(G.GOOD[type].pts); x.drawImage(g, Math.round(GX + 17 - g.width + 3), Math.round(cy + 10)); }
      x.globalAlpha = 1;
    }

    S.puff = (X, Y, cols, n, up = 0) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 20 + Math.random() * 70; parts.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, l: 0.35 + Math.random() * 0.4, c: cols[i % cols.length], s: Math.random() < 0.4 ? 3 : 2 }); } };
    S.pop = (text, X, Y, fill) => pops.push({ im: A.pixelText(text, 15, fill, { line: A.NAVY, thick: true }), x: X, y: Y, l: 0.9 });
    S.shake = v => { if (!S.calm) shake = v; };
    S.reset = () => { parts = []; pops = []; shake = 0; bgPos = 0; };
    S.screenY = h => S.gy - h;

    function fx(dt) {
      for (const p of parts) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; if (p.l > 0) { x.fillStyle = p.c; x.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); } }
      parts = parts.filter(p => p.l > 0);
      for (const p of pops) { p.l -= dt; p.y -= 34 * dt; x.globalAlpha = Math.min(1, Math.max(0, p.l * 3)); x.drawImage(p.im, Math.round(p.x - p.im.width / 2), Math.round(p.y - p.im.height / 2)); }
      x.globalAlpha = 1; pops = pops.filter(p => p.l > 0);
    }

    // ฉากเมนู: วิ่งเล่นไปเรื่อย ๆ
    S.menu = function (name, t, dt, gender) {
      background(name, t * 60, t); drawGround(name, t * 60);
      if (gender) { x.fillStyle = 'rgba(20,14,40,.35)'; x.fillRect(S.px - 11, S.gy + 5, 22, 3); x.drawImage(A.runner(gender, Math.floor(t * 11) % 8), S.px - A.RUN.x, S.gy - A.RUN.y); }
      fx(dt);
    };

    S.play = function (run, dt, count) {
      const th = run.lv.theme, dist = G.travel(run.lv, run.t), sp = G.speedAt(run.lv, run.t), t = run.t, calm = S.calm ? 0.35 : 1;
      const rev = run.illusion('reverse'); bgPos += (count ? 0 : sp * dt) * (1 - 2.6 * rev);
      background(th, bgPos, t);
      const sv = run.illusion('spiral'); if (sv) spiral(t, sv);
      drawGround(th, dist);
      for (const e of run.items) { if (e.gone) continue; const X = S.px + e.d - dist; if (X > S.W + 40) { if (X > S.W + 400) break; continue; } if (X > -40) item(e, X, run); }
      // ผู้เล่น
      const b = run.body, hurt = run.safe > 0.45, pose = hurt ? 'hurt' : b.jumps ? (b.vy > 0 ? 'up' : 'down') : Math.floor(dist / 9.5) % 8;
      const sw = Math.max(5, 12 - b.y * 0.06); x.fillStyle = 'rgba(20,14,40,.38)'; x.fillRect(Math.round(S.px - sw), S.gy + 5, Math.round(sw * 2), 3);
      if (!b.jumps && !hurt && !count && Math.random() < dt * 14) parts.push({ x: S.px - 8, y: S.gy + 4, vx: -30 - Math.random() * 40, vy: -20 - Math.random() * 20, l: 0.3, c: pack(th).th.path[2], s: 2 });
      if (!(run.safe > 0 && Math.floor(run.safe * 14) % 2)) x.drawImage(A.runner(run.gender, count ? 1 : pose), S.px - A.RUN.x, Math.round(S.gy - A.RUN.y - b.y));
      // หมอก
      const fog = run.illusion('fog');
      if (fog) { const from = S.px + sp * 0.95, step = 4; for (let i = 0; from + i * step < S.W; i++) { x.globalAlpha = Math.min(0.97, 0.08 + i * 0.05) * fog; const X = Math.round(from + i * step), sx = (X + Math.floor(t * 22)) & 255; for (const sx2 of [sx]) for (let y = 0; y < S.gy + 8; y += 256) { const w1 = Math.min(step, 256 - sx2); x.drawImage(fogTile, sx2, 0, w1, 256, X, y, w1, 256); if (w1 < step) x.drawImage(fogTile, 0, 0, step - w1, 256, X + w1, y, step - w1, 256); } } x.globalAlpha = 1; }
      // ไฟดับ
      const dark = run.illusion('dark');
      if (dark) {
        bx.globalCompositeOperation = 'source-over'; bx.clearRect(0, 0, S.W, S.H); bx.fillStyle = `rgba(8,5,26,${0.95 * dark})`; bx.fillRect(0, 0, S.W, S.H);
        bx.globalCompositeOperation = 'destination-out'; const R = sp * 0.88, cx = S.px + 18, cy = S.gy - 52;
        [[1, 0.35], [0.88, 0.5], [0.76, 1]].forEach(([k, a]) => { bx.globalAlpha = a; disc((X, Y, W, H) => { bx.fillStyle = '#000'; bx.fillRect(X, Y, W, H); }, cx, cy, Math.round(R * k), 0); }); bx.globalAlpha = 1;
        x.drawImage(buf, 0, 0);
        for (const e of run.items) { const X = S.px + e.d - dist; if (e.gone || X < cx + R * 0.8 || X > S.W) continue; const y = S.gy - (e.kind === 'bubble' ? e.h : 12); x.fillStyle = `rgba(255,232,145,${dark * (0.55 + 0.45 * Math.sin(t * 8 + e.phase))})`; x.fillRect(Math.round(X) - 2, y, 5, 1); x.fillRect(Math.round(X), y - 2, 1, 5); }
      }
      fx(dt);
      // ไอแดด: เลื่อนทีละแถว
      const wave = run.illusion('wave') * calm;
      if (wave > 0) { bx.globalCompositeOperation = 'copy'; bx.drawImage(canvas, 0, 0); bx.globalCompositeOperation = 'source-over'; for (let y = 0; y < S.H; y += 2) { const o = Math.round((Math.sin(y * 0.085 + t * 4) * 4 + Math.sin(y * 0.21 - t * 3) * 2) * wave); if (o) { x.drawImage(buf, 0, y, S.W, 2, o, y, S.W, 2); } } x.fillStyle = `rgba(255,190,90,${0.13 * wave})`; x.fillRect(0, 0, S.W, S.H); }
      if (shake > 0) { shake -= dt; bx.globalCompositeOperation = 'copy'; bx.drawImage(canvas, 0, 0); bx.globalCompositeOperation = 'source-over'; x.drawImage(buf, Math.round((Math.random() - 0.5) * 7), Math.round((Math.random() - 0.5) * 5)); }
    };
    return S;
  };
})(window.G = window.G || {});
