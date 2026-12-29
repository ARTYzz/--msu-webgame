/* ผู้เล่นจำลอง: มีเวลาตอบสนอง มือไม่นิ่ง และถูกภาพลวงตาหลอกได้ */
(function (G) {
  'use strict';
  G.Human = function (run, seed, o = {}) {
    const VIEW = o.view || 300, LAPSE = o.lapse ?? 0.17, SHAKE = o.shake ?? 0.06;
    const R = G.rng(seed), D = 1 / 60, mem = new Map(), groups = new Map();
    const gauss = () => (R() + R() + R() + R() - 2) * 1.7;
    let plan = [], sig = '';
    const value = (e, t) => {
      const m = mem.get(e); if (!m || t < m.seen) return null;
      if (e.good) { const g = groups.get(e.t); return g ? (g.lane === e.lane ? 9 : 0) : G.GOOD[e.type].pts; }
      if (e.disguise && t < m.reveal) return m.fooled ? 9 : -14;
      if (m.twinFooled && t < m.realize) return 9;
      return -14;
    };
    const notice = (t, sp) => {
      const here = G.travel(run.lv, t), far = Math.min(VIEW, run.illusion('dark') > 0.5 ? sp * 0.95 : run.illusion('fog') > 0.5 ? sp * 1.2 : VIEW);
      for (const e of run.items) {
        const dx = e.d - here; if (dx > 320) break; if (dx < 0 || dx > far || mem.has(e)) continue;
        const lapse = R(), late = e.t - t; // บางชิ้นเผลอมองข้าม หรือเห็นช้า
        mem.set(e, { seen: e.good && lapse < LAPSE ? 1e9 : lapse > 0.9 ? t + Math.max(0.2, late - 0.3) : t + 0.2 + R() * 0.25, fooled: R() < 0.78, reveal: e.t - G.revealLead(run.idx) + 0.3 + R() * 0.25, twinFooled: e.variant === 1 && R() < (run.idx === 1 ? 0.5 : 0.32), realize: e.t - 0.2 - R() * 0.45 });
        if (run.items.some(o => o.ghost && o.t === e.t) && !groups.has(e.t)) { const real = run.items.find(o => o.t === e.t && !o.ghost); groups.set(e.t, { lane: R() < 0.55 ? real.lane : ['low', 'mid', 'high'][Math.floor(R() * 3)] }); }
      }
    };
    const score = (t0, seenItems, ks) => {
      const b = { ...run.body }, gone = new Set(); let t = t0, s = 0, safe = run.safe;
      for (let i = 0; i < 84; i++) {
        if (ks.includes(i)) G.jump(b);
        t += D; safe -= D; G.stepBody(b, D); const here = G.travel(run.lv, t);
        for (const [e, v] of seenItems) { if (gone.has(e)) continue; const dx = e.d - here; if (Math.abs(dx) > 40 || !G.hits(e, dx, t, b.y)) continue; gone.add(e); if (v >= 0) s += v; else if (safe <= 0) { s += v; safe = 0.9; } }
      }
      return s - ks.length * 0.3;
    };
    return { act() { // เรียกทุกเฟรม คืน true เมื่อกด
      const t = run.t, sp = G.speedAt(run.lv, t); notice(t, sp);
      const here = G.travel(run.lv, t), list = [];
      for (const e of run.items) { if (e.gone) continue; const dx = e.d - here; if (dx < -30) continue; if (dx > 320) break; const v = value(e, t); if (v !== null) list.push([e, v]); }
      const now = list.map(q => run.items.indexOf(q[0]) + ':' + q[1]).join() + '|' + run.body.jumps;
      if (now !== sig) {
        sig = now; let best = -1e9, ties = []; const j = run.body.jumps, cand = [[]];
        if (j < 2) for (let k = 0; k < 66; k += 3) { cand.push([k]); if (j === 0) for (let g = 11; g <= 32; g += 7) cand.push([k, k + g]); }
        for (const c of cand) { const s = score(t, list, c); if (s > best + 0.01) { best = s; ties = [c]; } else if (s > best - 0.01) ties.push(c); }
        let run0 = [ties[0]]; for (let i = 1; i < ties.length; i++) { if (ties[i][0] - run0[run0.length - 1][0] > 3) break; run0.push(ties[i]); }
        const c = run0[Math.floor(run0.length / 2)] || [];
        plan = c.map(k => Math.max(t, t + k * D + gauss() * SHAKE));
      }
      if (plan.length && t >= plan[0]) { plan.shift(); return true; }
      return false;
    } };
  };
})(window.G = window.G || {});
