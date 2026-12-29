/* บทคลิปสั้นแนวตั้ง: ไล่ความยากด่าน 1 → 5 */
(function (G) {
  'use strict';
  const app = G.app, S = G.SHORT, A = G.art, W = 270, H = 480, GY = 316;
  const st = document.createElement('style');
  st.textContent = `#hud{top:58px;padding:0 14px}.hud-btns{display:none!important}.bar{width:120px}#toast{top:112px;font-size:19px}
  #strip{position:fixed;left:14px;right:auto;width:352px!important;max-width:none!important;top:534px;height:auto!important;min-height:72px;z-index:40;padding:9px 12px;font-size:16px}
  #strip:not(.bad):not(.info){display:none!important}
  #fx{position:fixed;inset:0;z-index:50;pointer-events:none;overflow:hidden}#fx>*{position:absolute}#fx canvas{width:100%;height:100%;left:0;top:0;image-rendering:pixelated}
  #ban{left:0;right:0;top:150px;text-align:center}#ban img{display:block;margin:0 auto;image-rendering:pixelated;max-width:96%}
  #combo{right:16px;top:176px;transform-origin:100% 50%}#combo img{display:block;image-rendering:pixelated;height:62px}
  #cap{left:0;right:0;top:74px;text-align:center}#cap img{image-rendering:pixelated;max-width:96%}
  .title{margin:60px auto auto!important}.title .row{display:none!important}
  .reward{margin-top:205px!important}.reward .row,.reward .field{display:none}.result{margin-top:200px!important}`;
  document.head.append(st);
  const fx = document.createElement('div'); fx.id = 'fx'; fx.innerHTML = '<canvas width="270" height="480"></canvas><div id="ban"></div><div id="combo"></div><div id="cap"></div>'; document.body.append(fx);
  const g = fx.firstChild.getContext('2d'), $ = i => document.getElementById(i), stage = $('stage');
  const txt = (t, s, c, h) => { const k = A.pixelText(t, s, c, { line: A.INK, thick: true }); return `<img src="${k.toDataURL()}" style="height:${h || k.height * 1.6}px">`; };
  const Y = ['#ffe891', '#f7c331'], RED = ['#ffb3a8', '#ff5b52'], WH = ['#ffffff', '#d8dde8'];
  G.shortStory = function* (c) {
    c.hideCursor(); const fr = G.rng(5), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    let wipe = -9, ban = -9, banDur = 1.5, comboN = 0, comboAt = -9, punch = -9, speed = 0, capAt = -9, lines = [];
    const sfx0 = G.sfx, play0 = G.audio.play; G.sfx = n => { if (!c.ffwd) sfx0(n); }; G.audio.play = l => play0(l + 3); // จังหวะเพลงเร็วกว่าในเกมเล็กน้อย
    const banner = (html, d) => { $('ban').innerHTML = html; ban = c.t; banDur = d; };
    const cap = (t, s, col, h) => { $('cap').innerHTML = t ? txt(t, s, col, h) : ''; capAt = c.t; };
    c.after = () => {
      const t = c.t; g.clearRect(0, 0, W, H);
      if (speed) { if (fr() < speed) lines.push({ x: W, y: 40 + fr() * 250, l: 30 + fr() * 70, v: 14 + fr() * 12 }); lines.forEach(q => { q.x -= q.v; R(q.x, q.y, q.l, 1, 'rgba(255,255,255,.55)'); }); lines = lines.filter(q => q.x > -120); } else lines = [];
      const w = (t - wipe) / 0.5; // แถบพิกเซลกวาดเปลี่ยนด่าน
      if (w >= 0 && w < 1) for (let i = 0; i < 12; i++) { const p = w * 1.5 - i * 0.035, y = i * 40, a = p < 0.5 ? 0 : (p - 0.5) * 2, b = Math.min(1, Math.max(0, p * 2)); if (b > a) { R(a * W, y, (b - a) * W, 40, i % 2 ? '#f7c331' : '#241f33'); } }
      const q = (t - ban) / 0.22, out = (t - ban - banDur) / 0.2, e = $('ban'); e.style.display = out < 1 ? '' : 'none'; if (out < 1) { const k = q < 1 ? 2.4 - 1.4 * q * q : 1 + Math.max(0, 0.08 - (t - ban - 0.22)) * 1.2; e.style.transform = out > 0 ? `translateX(${-460 * out * out}px)` : `scale(${k})`; e.style.opacity = Math.min(1, q * 1.5); }
      const r = app.run, n = r && app.mode === 'play' ? r.combo : 0;
      if (n !== comboN) { if (n >= 3 && n > comboN) { comboAt = t; $('combo').innerHTML = txt(`คอมโบ x${n}`, 15, n >= 10 ? RED : Y, 62); } if (n < comboN && !c.ffwd && comboN > 0 && n === 0) punch = t; comboN = n; }
      const cb = $('combo'), ca = t - comboAt; cb.style.display = n >= 3 && ca < 1.6 && out >= 1 ? '' : 'none'; cb.style.transform = `scale(${1 + Math.max(0, 0.18 - ca) * 2.5}) rotate(-4deg)`;
      const p = Math.max(0, 1 - (t - punch) / 0.3); stage.style.transform = p ? `scale(${1 + p * 0.07}) rotate(${Math.sin(t * 60) * p}deg)` : ''; stage.style.transformOrigin = '20% 60%';
      const cp = $('cap'); cp.style.transform = `scale(${1 + Math.max(0, 0.2 - (t - capAt)) * 3})`;
    };
    const fix = () => { stage.className = 'full'; stage.style.width = stage.style.height = ''; app.scene.size(W, H); app.scene.gy = GY; };
    /* เปิดเรื่อง */
    app.menuGender = 'f'; app.save.gender = 'f'; const sub = document.querySelector('.title p'); sub.textContent = 'ตื่นสาย! วิ่งเก็บชุดนิสิตให้ครบ'; fix(); c.rate = 1.25; speed = 0.25; play0(3); sfx0('go');
    yield* c.wait(2.5);
    const HEAD = [['ด่าน 1', 'ชิล ๆ', Y], ['ด่าน 2', 'เริ่มมีของปลอม', Y], ['ด่าน 3', 'ของแปลงร่าง!', WH], ['ด่าน 4', 'อย่าเชื่อสายตา', RED], ['ด่าน 5', 'โหมดนรก!!', RED]];
    for (let i = 0; i < 5; i++) {
      const s = S.seeds[i], [a, b, rate] = S.win[i];
      wipe = c.t; sfx0('reveal'); yield* c.wait(0.25);
      const seed = (G.rng(s * 101 + i)() * 1e9) | 0; app.start(i, seed); fix(); const run = app.run, h = G.Human(run, s, S.opt); let miss = 0;
      const act = () => { if (!$('count').hidden || app.mode !== 'play' || !h.act()) return; if (!c.ffwd) c.touch(300 + fr() * 14, 640 + fr() * 12); run.jump(); };
      c.ffwd = true; while (run.t < a) { act(); app.tick(c.D); if (++miss > 9000) throw new Error('ffwd'); } c.ffwd = false; app.scene.reset(); $('strip').className = ''; $('toast').hidden = true;
      $('ban').innerHTML = ''; banner(txt(HEAD[i][0], 20, WH, 62) + txt(HEAD[i][1], 26, HEAD[i][2], 92) + `<div style="display:flex;gap:5px;justify-content:center;margin-top:2px">${[0, 1, 2, 3, 4].map(k => `<i style="width:30px;height:13px;border:3px solid #241f33;background:${k <= i ? ['#5fc27a', '#b9d64a', '#f7c331', '#ff9a3d', '#ff5b52'][k] : '#6b6684'}"></i>`).join('')}</div>`, i ? 1.35 : 1.6); sfx0('go');
      c.rate = rate; speed = [0, 0.06, 0.12, 0.25, 0.4][i];
      (G.clipLogS = G.clipLogS || []).push([c.t, 'ด่าน ' + (i + 1)]);
      while (app.mode === 'play' && (i === 4 || run.t < b)) { act(); yield; }
      if (app.mode === 'play') { c.ffwd = true; while (app.mode === 'play') { act(); app.tick(c.D); } c.ffwd = false; app.go.title(); document.getElementById('screen').className = ''; document.getElementById('screen').innerHTML = ''; app.menuGender = null; app.theme = run.lv.theme; }
      G.clipLogS.push([c.t, `คะแนน ${run.score} จบ ${G.stars(run.lv, run.score)} ดาว`]);
    }
    /* ผลด่าน 5 */
    speed = 0; c.rate = 1; fix(); play0(2); yield* c.wait(2.5);
    /* แต่งตัวแบบตัดเร็ว */
    wipe = c.t; sfx0('reveal'); yield* c.wait(0.25); app.save.bad = { 'tshirt:1': true }; app.go.dress(); fix(); play0(2); yield* c.wait(0.4);
    const put = function* (n) { const e = c.cloth(n)(); if (!e) throw new Error('ไม่มี ' + n); const r = e.getBoundingClientRect(); c.touch(r.x + r.width / 2, r.y + r.height / 2); e.click(); punch = -9; yield* c.wait(0.36); };
    for (const n of ['เสื้อนิสิต', 'กระโปรงนิสิต', 'เข็มขัด', 'รองเท้าหนังหุ้มส้น', 'ตุ้งติ้ง', 'เข็มกลัดตรามหาลัย']) yield* put(n);
    yield* c.wait(0.45); document.getElementById('check').click(); fix(); play0(4); cap('แต่งเป๊ะ!', 30, Y, 118); G.clipLogS.push([c.t, 'reward']);
    yield* c.wait(2); cap('คุณจะได้กี่ดาว?', 24, WH, 100); sfx0('star'); yield* c.wait(2.4);
  };
  G.clipLogGet = 1;
})(window.G);
