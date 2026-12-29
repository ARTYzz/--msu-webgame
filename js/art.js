/* ภาพ Pixel ทั้งหมดวาดด้วยโค้ด: ไอเทม ตัวละคร */
(function (G) {
  'use strict';
  const INK = '#241f33';
  const A = G.art = { INK };

  A.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rect = (x, s = 1) => (X, Y, W, H, c) => { x.fillStyle = c; x.fillRect(Math.round(X) * s, Math.round(Y) * s, Math.round(W) * s, Math.round(H) * s); };
  A.rect = rect;

  function outline(c, color) {
    const x = c.getContext('2d'), w = c.width, h = c.height;
    const im = x.getImageData(0, 0, w, h), d = im.data, src = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) src[i] = d[i * 4 + 3] > 40 ? 1 : 0;
    x.fillStyle = color;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (src[j * w + i]) continue;
      if ((i && src[j * w + i - 1]) || (i < w - 1 && src[j * w + i + 1]) || (j && src[(j - 1) * w + i]) || (j < h - 1 && src[(j + 1) * w + i])) x.fillRect(i, j, 1, 1);
    }
    return c;
  }
  function spr(w, h, fn, line = INK) {
    const c = A.canvas(w, h), x = c.getContext('2d');
    fn(rect(x), x);
    return line ? outline(c, line) : c;
  }
  A.spr = spr;

  /* ---------- ไอเทม 24x24: รูปทรงอ้างอิงภาพต้นแบบ (พิกัด 800x800) แล้วลดเป็นพิกเซล ---------- */
  const NAVY = '#1c2759', COAL = '#2d2c36', LINE = '#77758a';
  A.NAVY = NAVY;
  function pen(x, cx, cy, k, sy = 1) { // sy = ยืดแนวตั้งให้อ่านออกในขนาดเล็ก
    const tx = X => 12 + (X - cx) * k, ty = Y => 12 + (Y - cy) * k * sy, dot = (X, Y, c) => { x.fillStyle = c; x.fillRect(X, Y, 1, 1); };
    const area = (inside, c) => { for (let j = 1; j < 23; j++) for (let i = 1; i < 23; i++) if (inside((i + 0.5 - 12) / k + cx, (j + 0.5 - 12) / k / sy + cy)) dot(i, j, c); };
    return {
      poly: (p, c) => area((X, Y) => { let q = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > Y) !== (p[j][1] > Y) && X < (p[j][0] - p[i][0]) * (Y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) q = !q; return q; }, c),
      oval: (X0, Y0, rx, ry, c) => area((X, Y) => ((X - X0) / rx) ** 2 + ((Y - Y0) / ry) ** 2 <= 1, c),
      line: (p, c) => { for (let i = 1; i < p.length; i++) { const x0 = tx(p[i - 1][0]), y0 = ty(p[i - 1][1]), x1 = tx(p[i][0]), y1 = ty(p[i][1]), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let q = 0; q <= n; q++) dot(Math.floor(x0 + (x1 - x0) * q / n), Math.floor(y0 + (y1 - y0) * q / n), c); } }
    };
  }
  // ซุ้มและยอดแหลมของตรา ใช้ทั้งเข็มกลัดและตุ้งติ้ง
  function emblem(p, m, c, hi) {
    const f = a => a.map(m);
    p.poly(f([[240, 300], [270, 220], [330, 160], [400, 88], [470, 160], [530, 220], [560, 300], [560, 540], [240, 540]]), c);
    p.poly(f([[292, 300], [325, 225], [400, 150], [475, 225], [508, 300], [508, 540], [292, 540]]), NAVY);
    p.poly(f([[400, 185], [425, 330], [432, 395], [462, 420], [468, 445], [452, 475], [430, 485], [455, 540], [345, 540], [370, 485], [348, 475], [332, 445], [338, 420], [368, 395], [375, 330]]), c);
    p.poly(f([[205, 535], [595, 535], [612, 590], [188, 590]]), c); p.poly(f([[165, 590], [635, 590], [655, 655], [145, 655]]), c);
    if (hi) { p.line(f([[235, 562], [510, 562]]), hi); p.line(f([[205, 622], [545, 622]]), hi); }
  }
  const draw = {
    shirt(R, v, x) {
      const p = pen(x, 400, 385, 0.044);
      p.poly([[320, 190], [480, 190], [600, 240], [650, 370], [565, 405], [540, 345], [540, 580], [260, 580], [260, 345], [235, 405], [150, 370], [200, 240]], '#ffffff');
      R(5, 11, 1, 1, NAVY); R(18, 11, 1, 1, NAVY); R(7, 19, 10, 1, '#d5dbee'); // รักแร้ + เงาชายเสื้อ
      R(9, 3, 6, 1, '#d5dbee'); R(8, 4, 1, 1, NAVY); R(15, 4, 1, 1, NAVY); R(9, 4, 1, 1, NAVY); R(14, 4, 1, 1, NAVY); R(10, 5, 1, 1, NAVY); R(13, 5, 1, 1, NAVY); R(11, 6, 2, 1, NAVY); // ปก
      R(8, 6, 1, 1, NAVY); R(9, 7, 1, 1, NAVY); R(10, 7, 1, 1, NAVY); R(15, 6, 1, 1, NAVY); R(14, 7, 1, 1, NAVY); R(13, 7, 1, 1, NAVY);
      R(11, 7, 1, 13, NAVY); [9, 12, 15, 18].forEach(y => R(11, y, 1, 1, '#c3c8de')); // สาบและกระดุม
      R(14, 10, 3, 3, NAVY); R(15, 11, 1, 1, '#ffffff');
    },
    slacks(R, v, x) {
      const p = pen(x, 400, 392, 0.048);
      p.poly([[265, 165], [535, 165], [580, 625], [440, 625], [402, 330], [398, 330], [360, 625], [220, 625]], COAL);
      p.line([[272, 215], [528, 215]], LINE); p.line([[400, 215], [400, 330]], LINE); p.line([[300, 255], [285, 570]], '#565466'); p.line([[495, 255], [510, 570]], '#565466');
    },
    skirt(R, v, x) {
      const p = pen(x, 400, 392, 0.047);
      p.poly([[293, 168], [507, 168], [507, 215], [637, 580], [520, 602], [400, 612], [280, 602], [163, 580], [293, 215]], COAL);
      p.line([[290, 222], [505, 222]], NAVY); p.line([[350, 245], [280, 585]], LINE); p.line([[400, 245], [400, 600]], LINE); p.line([[450, 245], [520, 585]], LINE);
    },
    belt(R, v, x) {
      const p = pen(x, 400, 383, 0.0405), b = '#7b4a32';
      p.poly([[130, 345], [300, 315], [300, 425], [130, 452]], b); p.poly([[670, 345], [500, 315], [500, 425], [670, 452]], b);
      p.line([[165, 375], [285, 352]], '#b98563'); p.line([[515, 352], [635, 375]], '#b98563');
      R(7, 7, 10, 10, NAVY); R(8, 8, 8, 8, '#e3bd57'); R(9, 10, 6, 4, NAVY); R(10, 11, 4, 2, '#fbefb6');
    },
    shoesM(R, v, x) {
      const p = pen(x, 405, 482, 0.0405, 1.3);
      p.poly([[140, 385], [200, 372], [290, 388], [360, 350], [420, 415], [480, 440], [590, 465], [650, 490], [678, 535], [678, 600], [300, 600], [285, 575], [235, 575], [228, 612], [140, 612]], COAL);
      p.line([[140, 548], [675, 548]], NAVY); p.line([[365, 405], [332, 450]], '#cdd3e6'); p.line([[410, 428], [378, 470]], '#cdd3e6'); p.line([[545, 478], [610, 492], [640, 515]], '#8f8da0');
    },
    shoesF(R, v, x) {
      const p = pen(x, 412, 470, 0.0425, 1.45);
      p.poly([[155, 440], [182, 370], [235, 340], [252, 345], [290, 410], [350, 442], [400, 446], [470, 420], [570, 450], [640, 495], [672, 528], [600, 548], [500, 552], [420, 545], [330, 525], [243, 510], [238, 598], [166, 598]], COAL);
      p.line([[190, 430], [200, 395], [230, 372]], '#8f8da0'); p.line([[505, 463], [575, 480], [625, 505]], '#8f8da0');
    },
    tie(R, v, x) {
      const p = pen(x, 400, 392, 0.047), c = '#9aa0ae';
      p.poly([[350, 160], [450, 160], [430, 235], [488, 520], [400, 632], [312, 520], [370, 235]], c);
      p.line([[372, 236], [425, 236]], NAVY); p.line([[388, 280], [355, 505]], '#cfd4e0');
    },
    tungting(R, v, x) {
      const p = pen(x, 415, 382, 0.0425), c = '#dfe2ee', ch = [[262, 430], [272, 330], [300, 230], [345, 165], [392, 142], [440, 165], [490, 230], [520, 290], [535, 345]];
      p.line(ch, '#b9bed2'); p.line(ch.map(q => [q[0] + 23, q[1]]), c);
      p.oval(262, 535, 108, 108, c); p.oval(262, 535, 62, 62, NAVY);
      const m = q => [540 + (q[0] - 400) * 0.56, 640 + (q[1] - 655) * 0.56]; emblem(p, m, c);
      R(17, 13, 1, 7, c); // ยอดแหลมให้เห็นชัดในขนาดเล็ก
    },
    pin(R, v, x) { emblem(pen(x, 400, 372, 0.0385), q => q, '#f4c63f', '#fff0a8'); R(5, 19, 14, 1, NAVY); },
    tshirt(R, v, x) {
      const p = pen(x, 400, 398, 0.0365), c = v ? '#ffffff' : '#7cc5e0', s = v ? '#d5dbee' : '#5aa9c9';
      p.poly([[262, 125], [310, 178], [400, 198], [490, 178], [538, 125], [702, 235], [635, 378], [552, 342], [552, 670], [248, 670], [248, 342], [165, 378], [98, 235]], c);
      R(7, 21, 10, 1, s); R(16, 11, 1, 10, s); R(9, 5, 1, 1, s); R(10, 6, 4, 1, s); R(14, 5, 1, 1, s);
    },
    jeans(R, v, x) {
      const p = pen(x, 400, 392, 0.0355), c = v ? '#33343f' : '#5b87c9', o = '#ffab4a';
      p.poly([[233, 83], [567, 83], [635, 702], [467, 702], [402, 290], [398, 290], [333, 702], [165, 702]], c);
      p.line([[232, 183], [568, 183]], NAVY); p.line([[400, 183], [400, 300]], NAVY);
      if (v) { p.line([[250, 215], [205, 660]], o); p.line([[545, 215], [590, 660]], o); R(7, 13, 3, 2, '#f0c09a'); R(7, 13, 3, 1, '#ffffff'); } // จุดจับผิดของยีนส์ดำ
      else { p.line([[262, 225], [222, 660]], '#83a9df'); p.line([[480, 330], [525, 660]], '#83a9df'); }
    },
    flipflop(R, v, x) {
      const p = pen(x, 400, 400, 0.0335), c = v ? COAL : '#f4c27c', s = v ? '#8f8da0' : NAVY, l = v ? '#454452' : '#ffdca6';
      p.oval(400, 400, 212, 330, c); p.line([[330, 130], [400, 105], [460, 125]], l);
      [0, 32].forEach(d => { p.line([[225, 425 + d], [265, 335 + d], [330, 265 + d], [400, 205 + d], [470, 265 + d], [535, 335 + d], [575, 425 + d]], s); });
    }
  };
  A.gender = 'm'; // รองเท้าต่างกันตามเพศ
  const itemCache = {};
  A.item = function (type, variant = 0, struck = false) {
    const t = type === 'shoes' ? 'shoes' + A.gender.toUpperCase() : type, key = t + variant + (struck ? 'x' : '');
    if (itemCache[key]) return itemCache[key];
    if (!struck) return (itemCache[key] = spr(24, 24, (R, x) => draw[t](R, variant, x), NAVY));
    const c = A.canvas(24, 24), x = c.getContext('2d'); x.drawImage(A.item(type, variant), 0, 0);
    for (let i = 0; i < 20; i++) { x.fillStyle = '#d31f4d'; x.fillRect(1 + i, 20 - i, 3, 3); } // ขีดแดงห้าม
    return (itemCache[key] = c);
  };
  A.itemURL = (type, variant = 0, struck = false) => { const c = A.item(type, variant, struck); return c.url || (c.url = c.toDataURL()); };

  // ป้ายคะแนนเล็กติดมุมฟอง
  const GL = { '+': ['...', '.#.', '###', '.#.', '...'], 1: ['##.', '.#.', '.#.', '.#.', '###'], 0: ['###', '#.#', '#.#', '#.#', '###'], 5: ['###', '#..', '###', '..#', '###'] }, tags = {};
  A.tag = n => tags[n] || (tags[n] = spr(String(n).length * 4 + 5, 7, R => ('+' + n).split('').forEach((ch, i) => GL[ch].forEach((r, y) => r.split('').forEach((q, k) => { if (q === '#') R(1 + i * 4 + k, 1 + y, 1, 1, '#ffd23f'); }))), NAVY));

  /* ---------- ฟอง ---------- */
  const bubbles = {};
  A.bubble = function (kind) { // good | bad | plain
    if (bubbles[kind]) return bubbles[kind];
    const col = { good: ['#f2a7cb', '#ffffff', 'rgba(230,237,253,.82)'], bad: ['#d31f4d', '#ffd0da', 'rgba(255,214,222,.78)'], plain: ['#f2a7cb', '#ffffff', 'rgba(230,237,253,.82)'] }[kind];
    const c = A.canvas(34, 34), x = c.getContext('2d');
    for (let j = 0; j < 34; j++) for (let i = 0; i < 34; i++) {
      const r = Math.hypot(i - 16.5, j - 16.5);
      if (r > 16.4) continue;
      const a = Math.atan2(j - 16.5, i - 16.5);
      x.fillStyle = r > 14.6 ? col[0] : r > 13.6 ? col[1] : col[2];
      x.fillRect(i, j, 1, 1);
    }
    x.fillStyle = '#fff'; x.fillRect(7, 9, 2, 4); x.fillRect(9, 7, 3, 2);
    return (bubbles[kind] = c);
  };

  /* ---------- อุปสรรคบนพื้น ---------- */
  const props = {};
  A.obstacle = function (e) {
    const k = e.kind + e.type;
    if (props[k]) return props[k];
    if (e.kind === 'pile') return (props[k] = spr(34, 20, R => {
      const one = (x, y, c, s) => { R(x, y, 13, 3, c); R(x + 1, y + 3, 11, 1, '#ffffff'); R(x + 6, y - 3, 5, 1, s); R(x + 4, y - 2, 3, 1, s); R(x + 10, y - 2, 2, 2, s); };
      one(2, 15, '#f4c27c', NAVY); one(18, 15, '#7cc5e0', NAVY); one(10, 9, '#f4c27c', NAVY); one(11, 4, '#f2a7cb', NAVY);
    }));
    const c = spr(38, 34, (R, x) => {
      R(3, 4, 2, 29, '#a9743f'); R(33, 4, 2, 29, '#a9743f'); R(1, 31, 6, 2, '#7b4f2a'); R(31, 31, 6, 2, '#7b4f2a'); R(2, 4, 34, 2, '#d39a5c');
      x.drawImage(A.item(e.type, 0), 0, 0, 24, 24, 3, 5, 24, 24); x.drawImage(A.item(e.type, e.type === 'tshirt' ? 1 : 0), 0, 0, 24, 24, 16, 7, 20, 24);
      R(12, 3, 2, 4, '#ffe15a'); R(26, 3, 2, 4, '#ffe15a');
    });
    return (props[k] = c);
  };

  /* ---------- ตัววิ่ง 48x52 (เท้าอยู่ที่ y=50, กลางตัว x=22) ---------- */
  const SK = '#f4c79d', SKd = '#d99c72';
  function limb(R, x, y, a, len, th, c) {
    const dx = Math.sin(a), dy = Math.cos(a);
    for (let i = 0; i <= len; i += 0.5) R(x + dx * i - th / 2, y + dy * i - th / 2, th, th, c);
    return [x + dx * len, y + dy * len];
  }
  /* ---------- ชิ้นส่วนตัวละครจาก chars.js ---------- */
  const CH = '.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', SKIN = '#fde3e0', SKIN2 = '#efb3ae', HAIR = '#4e3c3e', HAIR2 = '#7d565c', WHITE = '#fbf9ff', LILAC = '#cfc8e6', BLACK = '#3a373d', BLACK2 = '#29272c', MOUTH = '#b5545a';
  // map(ความสว่าง 0-255, x, y) คืนสีใหม่ หรือ null เพื่อใช้สีเดิม
  function layer(x, name, ox, oy, map) {
    const [lx, ly, pal, rows] = G.CHAR[name], cols = pal.split(' '), lum = cols.map(c => (parseInt(c.slice(0, 2), 16) + parseInt(c.slice(2, 4), 16) + parseInt(c.slice(4), 16)) / 3);
    rows.split('/').forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = CH.indexOf(r[i]) - 1; if (k < 0) continue; const X = ox + lx + i, Y = oy + ly + j; x.fillStyle = (map && map(lum[k], X, Y)) || '#' + cols[k]; x.fillRect(X, Y, 1, 1); } });
  }
  const cloth = (c, d) => l => l < 90 ? INK : l < 226 ? d : c;            // ย้อมจากเสื้อขาว
  const denim = (c, d) => l => l < 30 ? INK : l < 52 ? d : c;             // ย้อมจากกางเกงดำ
  const PJ = { m: ['#4fb0ae', '#358889', '#d6f3e6'], f: ['#a78be0', '#7f63bd', '#f0e4ff'] };

  const runners = {};
  A.RUN = { x: 29, y: 45 }; // จุดเท้าในภาพนักวิ่ง
  // pose: 0-7 วิ่ง, 'up', 'down', 'hurt'
  A.runner = function (gender, pose) {
    const key = gender + pose;
    if (runners[key]) return runners[key];
    const m = gender === 'm', run = typeof pose === 'number', p = run ? pose / 8 * Math.PI * 2 : 0;
    const y = 1 - (run ? Math.round(Math.abs(Math.cos(p)) * 2) : 0), cx = 28;
    const c = spr(60, 56, R => {
      const hx = cx, hy = 37 + y;
      const leg = (q, near) => {
        let a, k;
        if (run) { a = 0.95 * Math.sin(q) + 0.1; k = 0.2 + 1.35 * Math.max(0, Math.cos(q)); }
        else if (pose === 'up') { a = q ? 1.25 : -0.25; k = q ? 1.7 : 0.7; }
        else if (pose === 'down') { a = q ? 0.7 : -0.5; k = q ? 0.5 : 0.6; }
        else { a = q ? 0.9 : 0.3; k = 0.1; }
        const kn = limb(R, hx, hy, a, 6, m ? 6 : 4, m ? (near ? BLACK : BLACK2) : near ? SKIN : SKIN2), ft = limb(R, kn[0], kn[1], a - k, 6, m ? 6 : 4, m ? (near ? BLACK : BLACK2) : near ? '#ffffff' : LILAC);
        const f = a - k > -0.7;
        R(ft[0] - 2, ft[1] - 1, f ? 7 : 4, 3, m ? '#ffffff' : BLACK); R(ft[0] - 2, ft[1] + 1, f ? 7 : 4, 1, m ? LILAC : '#ffffff');
      };
      const arm = (q, near) => {
        let a, b; const c = near ? WHITE : LILAC;
        if (run) { a = -1.0 * Math.sin(q); b = 1.3; } else if (pose === 'up') { a = q ? 1.35 : -0.9; b = 0.45; }
        else if (pose === 'down') { a = q ? 1.2 : -1.7; b = 0.3; } else { a = q ? 1.3 : -2.0; b = 0.2; }
        const el = limb(R, near ? cx - 3 : cx + 2, 28 + y, a, 5, 5, c), hd = limb(R, el[0], el[1], a + b, 4, 4, m ? c : SKIN);
        if (near && m) R(el[0] - 1, el[1], 3, 1, LILAC);
        R(hd[0] - 2, hd[1] - 1, 4, 4, SKIN); R(hd[0] - 2, hd[1] + 2, 4, 1, SKIN2);
      };
      if (!m) { // ผมยาวปลิว
        const w = run ? Math.round(Math.sin(p * 2) * 1.5) : pose === 'up' ? 4 : pose === 'down' ? -5 : 0;
        R(15, 12 + y, 14, 18, HAIR); R(11, 18 + y, 12, 13 + w / 2, HAIR); R(7, 22 + y + w, 12, 10, HAIR); R(4, 27 + y + w, 9, 7, HAIR); R(2, 31 + y + w, 6, 4, HAIR);
        R(12, 20 + y, 1, 9, HAIR2); R(8, 25 + y + w, 1, 6, HAIR2); R(14, 26 + y + w, 1, 5, '#3a2b2e'); R(5, 30 + y + w, 1, 3, HAIR2);
      }
      const far = run ? p + Math.PI : 0, near = run ? p : 1;
      arm(far, false); leg(far, false); if (m) leg(near, true); else leg(near, true);
      if (m) { R(22, 25 + y, 12, 12, WHITE); R(22, 25 + y, 3, 12, LILAC); R(22, 36 + y, 12, 2, BLACK2); R(31, 36 + y, 2, 1, '#d9dbe6'); }
      else { R(23, 25 + y, 10, 11, WHITE); R(23, 25 + y, 2, 11, LILAC); for (let j = 0; j < 8; j++) R(22 - j * 0.6, 35 + j + y, 12 + j * 1.2, 1, j ? BLACK : BLACK2); R(24, 37 + y, 1, 6, BLACK2); R(28, 37 + y, 1, 6, BLACK2); R(32, 37 + y, 1, 6, BLACK2); R(30, 35 + y, 2, 1, '#e3bd57'); }
      if (m) { const s = run ? Math.round(Math.sin(p * 2)) : pose === 'down' ? 2 : 0; R(30, 25 + y, 2, 3, '#6d6d72'); R(30, 28 + y, 3, 6, '#8f8f94'); R(30 + (s > 0 ? 1 : 0), 34 + y, 2, 1, '#6d6d72'); }
      else R(30, 27 + y, 1, 7, LILAC);
      arm(near, true);
    }, '#17120f');
    const x = c.getContext('2d'), R = rect(x), hy = y + 1, h = 14;
    layer(x, m ? 'boyMini' : 'girlMini', h, hy);
    const e1 = m ? 11 : 11, ey = hy + (m ? 16 : 15), e2 = m ? 19 : 19;
    if (pose === 'hurt') {
      [e1, e2].forEach(q => { R(h + q, ey - 1, 4, 5, SKIN); R(h + q, ey, 1, 1, INK); R(h + q + 2, ey, 1, 1, INK); R(h + q + 1, ey + 1, 1, 1, INK); R(h + q, ey + 2, 1, 1, INK); R(h + q + 2, ey + 2, 1, 1, INK); });
      R(h + 16, ey + 4, 3, 2, MOUTH);
    } else {
      [e1, e2].forEach(q => { R(h + q, ey - 1, 4, 1, '#17120f'); R(h + q, ey, 4, 3, '#ffffff'); R(h + q + 1, ey, 3, 3, '#4a3230'); R(h + q + 1, ey + 2, 3, 1, '#94685f'); R(h + q + 1, ey, 1, 1, '#ffffff'); });
      if (m && pose !== 'up') R(h + 16, ey + 5, 2, 1, MOUTH); else R(h + 16, ey + 4, 2, 2, MOUTH);
    }
    return (runners[key] = c);
  };

  /* ---------- ตัวใหญ่สำหรับแต่งตัว 66x118 ---------- */
  // outfit: {top,bottom,shoes,belt,pin,acc} ค่า = ชื่อไอเทม หรือ 'tshirt:1' / belt:'plain' = เข็มขัดตามภาพต้นแบบ
  // mood: smile | sad | happy | own (สีหน้าตามภาพต้นแบบ)
  A.doll = function (gender, o = {}, mood = 'smile') {
    const m = gender === 'm', pj = PJ[gender], c = A.canvas(66, 118), x = c.getContext('2d'), R = rect(x), g = m ? 'boy' : 'girl', ox = m ? 4 : 2, oy = m ? 3 : 12;
    const part = s => { const [n, v] = (o[s] || '').split(':'); return [n, +v || 0]; }, put = (n, map) => layer(x, g + n, ox, oy, map);
    const [top, tv] = part('top'), [bot, bv] = part('bottom'), [sh, sv] = part('shoes');
    const dots = (list, col) => list.forEach(q => R(q[0], q[1], 2, 2, col));
    if (!m) { put('Hair'); put('Legs', bot === 'skirt' && !sh ? (l, X, Y) => (Y > 100 && l > 200 ? SKIN : null) : null); }
    // เท้า
    if (sh === 'flipflop') {
      const col = sv ? BLACK : '#f4c27c', st = sv ? '#8f8da0' : NAVY;
      const f = spr(66, 118, r => (m ? [[12, 16], [31, 17]] : [[25, 11], [38, 11]]).forEach(([X, w]) => { r(X + 1, 106, w - 3, 7, SKIN); r(X, 112, w, 3, col); r(X + w - 6, 108, 2, 2, st); r(X + w - 8, 110, 2, 2, st); r(X + w - 4, 110, 2, 2, st); r(X + w - 3, 111, 1, 1, SKIN2); }));
      x.drawImage(f, 0, 0);
    } else if (m) put('Shoes', sh === 'shoes' ? l => (l < 90 ? INK : l < 190 ? '#6d6a78' : BLACK) : null);
    else put('Shoes', sh === 'shoes' ? null : l => (l < 25 ? INK : l < 45 ? LILAC : l < 110 ? '#ffffff' : LILAC));
    // แขน/มือ
    const sleeve = top === 'shirt' || top === 'tshirt' ? null : (l, X, Y) => (Y < 77 ? (l < 90 ? INK : l < 210 ? pj[1] : pj[0]) : null);
    if (m) { put('HandL'); put('HandR'); } else { put('ArmL', sleeve); put('ArmR', sleeve); }
    // ท่อนล่าง
    const bx = m ? [16, 41] : [26, 44], by = m ? 80 : 78;
    if (bot === 'skirt') put('Skirt');
    else if (bot === 'slacks') put('Pants');
    else if (bot === 'jeans') {
      put('Pants', bv ? denim('#3b3c48', '#24242c') : denim('#5b87c9', '#33589a'));
      if (bv) { for (let i = 0; i < 22; i++) { R(bx[0] - (m ? i / 6 : i / 7), by + i, 1, 1, '#ffab4a'); R(bx[1] + i / 9, by + i, 1, 1, '#ffab4a'); } R(bx[0] + 2, by + 11, 6, 4, SKIN); R(bx[0] + 2, by + 12, 6, 1, '#fff'); R(bx[1] - 6, by + 15, 5, 3, SKIN); R(bx[1] - 6, by + 16, 5, 1, '#fff'); }
      else { R(bx[0] + 3, by + 3, 1, 18, '#83a9df'); R(bx[1] - 4, by + 3, 1, 18, '#83a9df'); }
    } else { put('Pants', denim(pj[0], pj[1])); dots([[bx[0] + 2, by + 3], [bx[0] + 5, by + 11], [bx[0], by + 18], [bx[1] - 6, by + 4], [bx[1] - 3, by + 12], [bx[1] - 5, by + 20]], pj[2]); }
    // เสื้อ
    if (top === 'shirt') put('Shirt');
    else {
      const tee = top === 'tshirt', col = tee ? (tv ? ['#ffffff', '#cdd6ea'] : ['#7cc5e0', '#5aa9c9']) : pj, dye = cloth(col[0], col[1]);
      put('Shirt', (l, X, Y) => { if (Y < (m ? 50 : 57) && X > (m ? 29 : 33) && X < (m ? 37 : 39)) return null; if (m && tee && Y > 63 && (X < 20 || X > 41)) return l < 110 ? '#8a4a47' : l < 200 ? '#f3c4be' : SKIN; return dye(l); });
      if (m) { R(23, 52, 17, 20, col[0]); R(26, 49, 12, 3, col[0]); R(29, 48, 7, 2, SKIN); R(30, 50, 5, 1, SKIN); R(29, 51, 7, 1, col[1]); R(23, 60, 1, 12, col[1]); }
      else { R(30, 57, 13, 14, col[0]); R(33, 54, 6, 3, SKIN); R(34, 57, 4, 1, SKIN); R(33, 58, 6, 1, col[1]); R(30, 63, 1, 8, col[1]); }
      if (!tee) { R(m ? 19 : 28, m ? 73 : 70, m ? 23 : 15, bot ? 1 : 4, col[0]); R(m ? 32 : 36, m ? 52 : 59, 1, m ? 20 : 12, col[1]); dots(m ? [[26, 55], [28, 65], [36, 57], [37, 67], [14, 61], [45, 63]] : [[32, 61], [33, 68], [39, 62], [40, 68]], pj[2]); }
    }
    // เข็มขัดและเครื่องประดับ
    if (o.belt === 'plain') { if (m) R(31, 74, 4, 3, '#dfe1ea'); }
    else if (o.belt) { const X = m ? 19 : 28, w = m ? 23 : 16, Y = m ? 74 : 71, b = m ? 29 : 34; R(X, Y, w, 3, '#7b4a32'); R(X, Y, w, 1, '#b98563'); R(b, Y - 1, 7, 5, NAVY); R(b + 1, Y, 5, 3, '#e3bd57'); R(b + 2, Y + 1, 3, 1, '#fbefb6'); }
    if (o.acc === 'tie') put('Tie');
    x.save(); x.translate(m ? 1 : 4, m ? 16 : 17);
    if (o.acc === 'tungting') { R(27, 42, 5, 5, NAVY); R(28, 43, 3, 3, '#dfe2ee'); R(29, 44, 1, 1, NAVY); R(31, 41, 3, 1, '#8f96b5'); R(34, 42, 1, 4, '#8f96b5'); R(32, 46, 5, 6, NAVY); R(33, 47, 3, 3, '#dfe2ee'); R(34, 46, 1, 1, '#dfe2ee'); R(34, 48, 1, 2, NAVY); R(32, 50, 5, 1, '#dfe2ee'); }
    if (o.pin) { R(36, 40, 7, 8, NAVY); R(37, 42, 1, 4, '#f4c63f'); R(41, 42, 1, 4, '#f4c63f'); R(38, 41, 3, 1, '#f4c63f'); R(39, 40, 1, 1, '#f4c63f'); R(39, 43, 1, 3, '#f4c63f'); R(36, 46, 7, 1, '#f4c63f'); R(37, 46, 3, 1, '#fff0a8'); }
    x.restore();
    // หัวและสีหน้า
    put('Head');
    const ex = m ? [26, 41] : [27, 42], ey = m ? 34 : 41, mx = m ? 33 : 36, my = m ? 42 : 48;
    if (mood !== 'own' && (m || mood !== 'smile')) R(mx - 1, my, 7, 4, SKIN);
    if (mood === 'smile' && m) { R(mx, my + 1, 1, 1, MOUTH); R(mx + 1, my + 2, 3, 1, MOUTH); R(mx + 4, my + 1, 1, 1, MOUTH); }
    if (mood === 'sad') { R(mx + 1, my + 1, 3, 1, MOUTH); R(mx, my + 2, 1, 1, MOUTH); R(mx + 4, my + 2, 1, 1, MOUTH); R(ex[0], ey + 7, 2, 3, '#7cc5e0'); }
    if (mood === 'happy') {
      ex.forEach(X => { R(X - 1, ey - 1, 8, 7, SKIN); R(X + 1, ey + 1, 4, 1, INK); R(X, ey + 2, 1, 2, INK); R(X + 5, ey + 2, 1, 2, INK); });
      R(mx, my, 5, 1, MOUTH); R(mx, my + 1, 5, 1, '#f08a8a'); R(mx + 1, my + 2, 3, 1, '#f08a8a');
    }
    return c;
  };
  A.look = g => ({ top: 'shirt', bottom: G.goodFor('bottom', g), shoes: g === 'm' ? '' : 'shoes', belt: 'plain', acc: g === 'm' ? 'tie' : '' }); // ชุดตามภาพต้นแบบ
  A.fullOutfit = g => ({ top: 'shirt', bottom: G.goodFor('bottom', g), shoes: 'shoes', belt: 'belt', pin: 'pin', acc: G.goodFor('acc', g) });

  /* ---------- ตัวอักษรไทยแบบ Pixel: วาดเล็กแล้วตัดขอบให้คม ---------- */
  A.pixelText = function (text, size, fill, opt = {}) {
    const f = `${opt.weight || 700} ${size}px "Chakra Petch","Leelawadee UI","Noto Sans Thai",Tahoma,sans-serif`;
    let c = A.canvas(8, 8), x = c.getContext('2d'); x.font = f;
    const w = Math.ceil(x.measureText(text).width) + 10, h = Math.ceil(size * 1.75) + 6;
    c = A.canvas(w, h); x = c.getContext('2d', { willReadFrequently: true });
    x.font = f; x.textBaseline = 'alphabetic'; x.fillStyle = '#000'; x.fillText(text, 5, Math.round(size * 1.3) + 2);
    const im = x.getImageData(0, 0, w, h), d = im.data, on = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) on[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    x.clearRect(0, 0, w, h);
    const base = Math.round(size * 1.3) + 2;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on[j * w + i]) {
      x.fillStyle = Array.isArray(fill) ? (j < base - size * 0.36 ? fill[0] : fill[1]) : fill; x.fillRect(i, j, 1, 1);
    }
    if (opt.line) { outline(c, opt.line); if (opt.thick) outline(c, opt.line); }
    return c;
  };
})(window.G = window.G || {});
