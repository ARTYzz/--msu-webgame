/* กติกาเกมล้วน ๆ ไม่มีการวาดภาพ — ทดสอบแยกได้ */
(function (G) {
  'use strict';

  const P = G.PHYS = { g: 900, v1: 302, v2: 272, halfW: 7, top: 38 };
  // ความสูงกึ่งกลางฟองจากพื้น: วิ่งผ่าน / กระโดดเดียว / สองชั้น
  G.LANE = { low: 17, mid: 63, high: 109 };

  G.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  G.travel = function (lv, t) { // ระยะทางที่วิ่งไปแล้ว ณ เวลา t
    const a = (lv.speed[1] - lv.speed[0]) / lv.time;
    return lv.speed[0] * t + 0.5 * a * t * t;
  };
  G.speedAt = (lv, t) => lv.speed[0] + (lv.speed[1] - lv.speed[0]) * Math.min(1, t / lv.time);

  // สร้างของทั้งด่านล่วงหน้า
  G.buildLevel = function (idx, gender, seed) {
    const lv = G.LEVELS[idx], r = G.rng(seed), out = [];
    const goods = lv.goods.map(k => G.goodFor(k, gender));
    let bag = [], badBag = [];
    const draw = (b, src) => {
      if (!b.length) b.push(...src.map(v => [r(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]));
      return b.pop();
    };
    const good = () => draw(bag, goods), bad = () => draw(badBag, lv.bads);
    const add = (t, lane, o) => {
      const e = Object.assign({ t, d: G.travel(lv, t), h: G.LANE[lane], lane, kind: 'bubble',
        phase: r() * 6.28, bob: lv.bob * 4, pulse: r() < lv.pulse }, o);
      out.push(e); return e;
    };
    const addGood = (t, lane) => add(t, lane, { good: true, type: good() });
    const addBad = (t, lane) => {
      const type = bad(), e = add(t, lane, { good: false, type, variant: r() < lv.twin ? 1 : 0 });
      if (r() < lv.disguise) e.disguise = G.goodFor(G.BAD[type].twin, gender);
      return e;
    };
    const names = Object.keys(lv.w), total = names.reduce((s, k) => s + lv.w[k], 0);
    let last = '', dry = 0;
    for (let t = 2.2; t < lv.time - 0.6; t += lv.gap * (0.94 + r() * 0.14)) {
      let pick;
      do {
        let n = r() * total;
        pick = names.find(k => (n -= lv.w[k]) < 0) || names[0];
      } while (pick === last || (dry >= 2 && /^(bad|rack)/.test(pick)));
      last = pick; dry = /^bad/.test(pick) ? dry + 1 : 0;
      switch (pick) {
        case 'low': case 'mid': case 'high': addGood(t, pick); break;
        case 'badLow': addBad(t, 'low'); break;
        case 'badMid': addBad(t, 'mid'); break;
        case 'midOver': addBad(t, 'low'); addGood(t, 'mid'); break;
        case 'highOver': addBad(t, 'low'); addGood(t + 0.14, 'high'); break;
        case 'lowUnder': addGood(t, 'low'); addBad(t, 'mid'); break;
        case 'rack': {
          const type = bad();
          add(t, 'low', { good: false, type, variant: 0, kind: type === 'flipflop' ? 'pile' : 'rack', bob: 0, pulse: false });
          if (r() < 0.6) addGood(t, 'mid');
          break;
        }
        case 'mirage': {
          const type = good(), real = ['low', 'mid', 'high'][Math.floor(r() * 3)];
          ['low', 'mid', 'high'].forEach(l => add(t, l, { good: true, type, ghost: l !== real, pulse: false }));
          break;
        }
      }
    }
    return out;
  };

  // เวลาก่อนถึงตัวที่ของแปลงร่างจะเผยร่างจริง
  G.revealLead = idx => (idx >= 4 ? 0.85 : 0.95);

  G.newBody = () => ({ y: 0, vy: 0, jumps: 0, buf: 0 });
  G.jump = function (b) {
    if (b.jumps === 0) { b.vy = P.v1; b.jumps = 1; b.y = Math.max(b.y, 0.01); return 1; }
    if (b.jumps === 1) { b.vy = P.v2; b.jumps = 2; return 2; }
    b.buf = 0.12; // แตะก่อนถึงพื้นนิดเดียวก็ยังกระโดดให้
    return 0;
  };
  G.stepBody = function (b, dt) { // คืน 'land' เมื่อแตะพื้น, 'jump' เมื่อใช้ buffer
    if (b.buf > 0) b.buf -= dt;
    if (b.jumps === 0) return '';
    b.y += b.vy * dt - 0.5 * P.g * dt * dt;
    b.vy -= P.g * dt;
    if (b.y <= 0) {
      const again = b.buf > 0;
      b.y = 0; b.vy = 0; b.jumps = 0; b.buf = 0;
      if (again) { G.jump(b); return 'jump'; }
      return 'land';
    }
    return '';
  };
  G.bobAt = (e, t) => Math.sin(t * 2.6 + e.phase) * e.bob;

  G.hits = function (e, dx, t, y) { // dx = ระยะแนวนอนจากผู้เล่น
    if (e.kind !== 'bubble') {
      const hw = 11, h = e.kind === 'pile' ? 12 : 24;
      return Math.abs(dx) < hw + P.halfW - 2 && y < h;
    }
    const rad = e.good ? 13 : 8, cy = e.h + G.bobAt(e, t);
    const ex = Math.max(0, Math.abs(dx) - P.halfW);
    const ey = cy < y + 2 ? y + 2 - cy : cy > y + P.top ? cy - y - P.top : 0;
    return ex * ex + ey * ey < rad * rad;
  };

  G.stars = (lv, score) => (score >= lv.star3 ? 3 : score >= lv.target ? 2 : 1);

  /* หนึ่งรอบการเล่น */
  G.Run = function (idx, gender, seed, on) {
    const lv = G.LEVELS[idx];
    const run = {
      idx, lv, gender, t: 0, score: 0, body: G.newBody(), items: G.buildLevel(idx, gender, seed),
      got: {}, hit: {}, safe: 0, done: false, combo: 0,
      jump() { const n = G.jump(run.body); if (n) on('jump', n); return n; },
      step(dt) {
        if (run.done) return;
        run.t += dt; if (run.safe > 0) run.safe -= dt;
        const s = G.stepBody(run.body, dt);
        if (s === 'land') on('land'); else if (s === 'jump') on('jump', 1);
        const here = G.travel(lv, run.t);
        for (const e of run.items) {
          if (e.gone) continue;
          const dx = e.d - here;
          if (dx > 40) { if (dx > 500) break; continue; }
          if (dx < -40) continue;
          if (!G.hits(e, dx, run.t, run.body.y)) continue;
          if (e.good) {
            e.gone = true;
            if (e.ghost) { on('ghost', e); continue; }
            const pts = G.GOOD[e.type].pts;
            run.score += pts; run.combo++;
            run.got[e.type] = (run.got[e.type] || 0) + 1;
            on('good', e, pts);
          } else if (run.safe <= 0) {
            if (e.kind === 'bubble') e.gone = true;
            run.safe = 0.9; run.combo = 0;
            run.score = Math.max(0, run.score + G.PENALTY);
            const k = e.type + ':' + e.variant;
            run.hit[k] = (run.hit[k] || 0) + 1;
            on('bad', e, G.PENALTY);
          }
        }
        if (run.t >= lv.time) { run.done = true; on('end'); }
      },
      illusion(name) { // ความแรง 0..1 พร้อมไล่เข้า-ออก
        let v = 0;
        for (const [n, a, d] of lv.events)
          if (n === name) v = Math.max(v, Math.min(1, (run.t - a) / 0.8, (a + d - run.t) / 0.8));
        return Math.max(0, v);
      }
    };
    return run;
  };
})(window.G = window.G || {});
