/* node tests/balance.js — หาคะแนนที่ทำได้สูงสุดด้วย beam search แล้วเทียบกับเป้า */
global.window = {};
require('../js/data.js'); require('../js/engine.js');
const G = window.G, DT = 1 / 60;
function best(idx, gender, seed, width) {
  let beam = [{ r: G.Run(idx, gender, seed, () => {}), log: [] }];
  const clone = s => {
    const r = G.Run(idx, gender, 1, () => {});
    Object.assign(r, { t: s.r.t, score: s.r.score, body: { ...s.r.body }, safe: s.r.safe, items: s.r.items });
    r.items = s.r.items.map(e => e.gone || e.d < G.travel(r.lv, r.t) - 45 ? null : { ...e }).filter(Boolean);
    return { r };
  };
  while (!beam[0].r.done) {
    const next = [];
    for (const s of beam) {
      if (s.r.body.jumps < 2) { const c = clone(s); c.r.jump(); next.push(c); }
      next.push(s);
    }
    for (const s of next) for (let i = 0; i < 6; i++) s.r.step(DT);
    const seen = new Map();
    for (const s of next) {
      const k = [Math.round(s.r.body.y / 6), Math.round(s.r.body.vy / 60), s.r.body.jumps].join();
      const o = seen.get(k); if (!o || o.r.score < s.r.score) seen.set(k, s);
    }
    beam = [...seen.values()].sort((a, b) => b.r.score - a.r.score).slice(0, width);
  }
  return beam[0].r.score;
}
let bad = 0;
G.LEVELS.forEach((lv, i) => {
  const max = [], idle = [];
  for (let s = 1; s <= 8; s++) {
    max.push(best(i, s % 2 ? 'm' : 'f', s * 977, 60));
    const r = G.Run(i, 'm', s * 977, () => {}); while (!r.done) r.step(DT); idle.push(r.score);
  }
  const lo = Math.min(...max), ok = lo >= lv.star3 * 1.1 && Math.max(...idle) < lv.target;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} L${i + 1} target ${lv.target} star3 ${lv.star3} | best ${lo}-${Math.max(...max)} (target=${(lv.target / lo * 100).toFixed(0)}% star3=${(lv.star3 / lo * 100).toFixed(0)}% of worst seed) | idle max ${Math.max(...idle)}`);
});
process.exit(bad ? 1 : 0);
