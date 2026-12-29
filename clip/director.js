/* เล่นเกมทั้งเรื่องแบบคน โดยเดินเวลาเองทีละเฟรม (60 fps) เพื่อให้ภาพและเสียงตรงกันทุกครั้ง */
(function (G) {
  'use strict';
  const FPS = 60, D = 1 / FPS, app = G.app; let vt = 0; app.manual = true;
  /* ---------- นาฬิกาจำลอง ---------- */
  let rng = G.rng(2024); Math.random = () => rng(); performance.now = () => vt * 1000;
  let raf = [], ivs = new Map(), id = 1; window.requestAnimationFrame = f => { raf.push(f); return id++; };
  window.setInterval = (f, ms) => { ivs.set(++id, { f, ms: ms / 1000, n: vt + ms / 1000 }); return id; }; window.clearInterval = i => ivs.delete(i);
  // เก็บโน้ตที่เกมสั่งเล่น แล้วค่อยสร้างเสียงจริงทีละช่วง
  const Off = window.OfflineAudioContext, notes = [];
  const param = () => { const ev = []; return { ev, value: 1, setValueAtTime: (v, t) => ev.push(['setValueAtTime', v, t]), exponentialRampToValueAtTime: (v, t) => ev.push(['exponentialRampToValueAtTime', v, t]) }; };
  window.AudioContext = function () { return { get currentTime() { return vt; }, state: 'running', destination: {}, resume() {}, createGain: () => ({ gain: param(), connect() {} }), createOscillator: () => { const n = { type: 'square', frequency: param(), connect(g) { n.g = g; }, start(t) { n.t = t; }, stop(t) { n.end = t; notes.push(n); } }; return n; } }; };
  const anim = new Map();
  function syncAnim() { for (const a of document.getAnimations()) { if (!anim.has(a)) { anim.set(a, vt); a.pause(); } a.currentTime = (vt - anim.get(a)) * 1000; const e = a.effect.getComputedTiming().endTime; if (a.currentTime >= e) a.finish(); } }
  /* ---------- เคอร์เซอร์ ---------- */
  const cur = document.createElement('div'); cur.style.cssText = 'position:fixed;left:0;top:0;width:30px;height:30px;z-index:99999;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.45))';
  cur.innerHTML = '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M4 2l16 9.5-7 1.6-3.6 6.9z" fill="#fff" stroke="#241f33" stroke-width="1.8" stroke-linejoin="round"/></svg>'; document.documentElement.append(cur);
  let cx = 900, cy = 560, press = -9; const rips = [], hr = G.rng(77);
  function ripple() { const r = document.createElement('div'); r.style.cssText = 'position:fixed;width:46px;height:46px;margin:-23px;border-radius:50%;border:4px solid #fff;background:rgba(247,195,49,.45);z-index:99998;pointer-events:none'; r.style.left = cx + 'px'; r.style.top = cy + 'px'; document.documentElement.append(r); rips.push({ r, t: vt }); press = vt; }
  function paintCursor() { const jx = Math.sin(vt * 1.7) * 1.2 + Math.sin(vt * 4.1) * 0.5, jy = Math.cos(vt * 1.3) * 1.2, k = vt - press < 0.1 ? 0.86 : 1; cur.style.transform = `translate(${cx + jx - 4}px,${cy + jy - 3}px) scale(${k})`; for (const q of rips) { const a = (vt - q.t) / 0.35; if (a >= 1) { q.r.remove(); q.dead = 1; } else { q.r.style.transform = `scale(${0.4 + a})`; q.r.style.opacity = 1 - a; } } for (let i = rips.length; i--;) if (rips[i].dead) rips.splice(i, 1); }
  const wait = function* (s) { for (let i = 0; i < s * FPS; i++) yield; };
  function* move(x, y) { const x0 = cx, y0 = cy, d = Math.hypot(x - x0, y - y0), T = 0.28 + d / 1500 + hr() * 0.12, bend = (hr() - 0.5) * d * 0.16, n = Math.ceil(T * FPS); for (let i = 1; i <= n; i++) { const k = i / n, e = k * k * k * (10 - 15 * k + 6 * k * k), b = Math.sin(Math.PI * e) * bend; cx = x0 + (x - x0) * e - (y - y0) / (d || 1) * b; cy = y0 + (y - y0) * e + (x - x0) / (d || 1) * b; yield; } }
  const scr = document.getElementById('screen'), find = q => typeof q === 'function' ? q() : document.querySelector(q);
  function* click(q, think = 0.3) {
    let e = find(q); if (!e) throw new Error('ไม่พบปุ่ม ' + q); let r = e.getBoundingClientRect();
    const over = r.bottom - innerHeight + 24; if (over > 0) { const s0 = scr.scrollTop; for (let i = 1; i <= 36; i++) { const k = i / 36; scr.scrollTop = s0 + over * k * k * (3 - 2 * k); yield; } r = find(q).getBoundingClientRect(); }
    yield* move(r.x + r.width * (0.35 + hr() * 0.3), r.y + r.height * (0.4 + hr() * 0.25)); yield* wait(think); ripple(); e = find(q); if (!G.shortStory && document.elementFromPoint(cx, cy)?.closest('button,input') !== e) throw new Error('คลิกไม่โดน ' + q); e.click(); yield* wait(0.12);
  }
  const cloth = n => () => [...document.querySelectorAll('.cloth')].find(b => b.textContent.replace(/[\u2060\u200b]/g, '').trim() === n);
  /* ---------- บทการเล่น ---------- */
  const RUNS = [20, 11, 17, 8, 7], log = []; G.clipLog = log;
  function* level(i) {
    const s = RUNS[i], seed = (G.rng(s * 101 + i)() * 1e9) | 0;
    yield* move(660 + hr() * 60, 330 + hr() * 60); yield* wait(i ? 2.6 : 3.2); // อ่านหน้าสรุป
    const keep = rng; rng = () => (seed + 0.5) / 1e9; yield* (function* () { const g = click(`[data-go="play:${i}"]`, 0.35); for (const _ of g) { yield; } })(); rng = keep;
    const run = app.run, h = G.Human(run, s), st = document.getElementById('stage').getBoundingClientRect(); log.push([vt, 'level ' + (i + 1)]);
    const go = move(st.x + st.width * 0.63, st.y + st.height * 0.9);
    while (app.mode === 'play') { go.next(); if (document.getElementById('count').hidden && h.act()) { ripple(); const v = document.getElementById('view'); v.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse', button: 0, clientX: cx, clientY: cy })); } yield; }
    log.push([vt, `result ${i + 1}: ${run.score} (${G.stars(run.lv, run.score)} ดาว)`]); yield* wait(3);
    yield* click(i < 4 ? `[data-go="brief:${i + 1}"]` : '[data-go="dress"]');
  }
  function* story() {
    yield* wait(1.5); yield* click('[data-go="select"]'); yield* wait(0.7); yield* move(500, 380); yield* wait(0.5); yield* click('[data-pick="f"]', 0.5);
    log.push([vt, 'name']); yield* wait(0.8); yield* click('#who'); const who = document.getElementById('who'); who.focus();
    for (const c of ['น้', 'อ', 'ง', 'เ', 'ป๊', 'ะ']) { who.value += c; who.dispatchEvent(new Event('input')); yield* wait(0.16 + hr() * 0.14); }
    yield* wait(0.5); yield* click('.namebox .btn', 0.3);
    for (let i = 0; i < 5; i++) yield* level(i);
    log.push([vt, 'dress']); yield* wait(1.4);
    const bad = Object.keys(app.save.bad), white = bad.includes('tshirt:1'); log.push([vt, 'bad: ' + bad]);
    yield* click(cloth(white ? 'เสื้อยืดขาว' : 'เสื้อยืด')); yield* wait(0.3);
    for (const n of ['กระโปรงนิสิต', 'เข็มขัด', 'รองเท้าหนังหุ้มส้น', 'ตุ้งติ้ง', 'เข็มกลัดตรามหาลัย']) { yield* click(cloth(n), 0.12); yield* wait(0.15); }
    yield* click('#check', 0.4); yield* wait(2.8); yield* click(cloth('เสื้อนิสิต'), 0.3); yield* wait(0.9); yield* click('#check', 0.3);
    log.push([vt, 'reward']); yield* wait(1.6);
    yield* move(1010, 610); yield* wait(4.5);
  }
  const ctx = G.clipCtx = { D, wait, click, cloth, ripple, rate: 1, ffwd: false, after: null, get t() { return vt; }, touch(x, y) { cx = x; cy = y; ripple(); }, reseed: v => { const k = rng; rng = v; return k; }, hideCursor() { cur.style.display = 'none'; } };
  const play = G.shortStory ? G.shortStory(ctx) : story(); let frames = 0, done = false;
  G.clipStep = n => { for (let q = 0; q < n && !done; q++) { vt = ++frames / FPS; for (const o of ivs.values()) while (o.n <= vt) { o.n += o.ms; o.f(); } if (play.next().done) { done = true; break; } app.tick(D * ctx.rate); if (ctx.after) ctx.after(); const r = raf; raf = []; r.forEach(f => f(vt * 1000)); paintCursor(); syncAnim(); } return done ? -frames : frames; };
  G.clipReady = () => Promise.all([...document.images].map(i => i.decode().catch(() => {})));
  G.clipAudio = async sec => {
    const SR = 44100, W = 6, mix = new Float32Array(Math.ceil(sec * SR));
    for (let w = 0; w < sec; w += W) {
      const c = new Off(1, SR * (W + 2), SR), m = c.createGain(); m.gain.value = 0.5; m.connect(c.destination);
      for (const n of notes) if (n.t >= w && n.t < w + W) { const o = c.createOscillator(), g = c.createGain(); o.type = n.type; for (const [f, v, t] of n.frequency.ev) o.frequency[f](v, t - w); for (const [f, v, t] of n.g.gain.ev) g.gain[f](v, t - w); o.connect(g); g.connect(m); o.start(n.t - w); o.stop(n.end - w); }
      const d = (await c.startRendering()).getChannelData(0), at = w * SR; for (let i = 0; i < d.length && at + i < mix.length; i++) mix[at + i] += d[i];
    }
    let pk = 0; const o = new Int16Array(mix.length); for (let i = 0; i < o.length; i++) { pk = Math.max(pk, Math.abs(mix[i])); o[i] = Math.max(-1, Math.min(1, mix[i])) * 32767; } window.pcm = new Uint8Array(o.buffer); return [pcm.length, pk];
  };
  G.clipChunk = (a, n) => { let s = ''; const p = pcm.subarray(a, a + n); for (let i = 0; i < p.length; i += 32768) s += String.fromCharCode.apply(null, p.subarray(i, i + 32768)); return btoa(s); };
})(window.G);
