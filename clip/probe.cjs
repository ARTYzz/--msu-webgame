/* ลองหลาย seed แบบเร็ว เพื่อเลือกรอบเล่นที่เหมือนคนที่สุด */
global.window = {}; require('../js/data.js'); require('../js/engine.js'); require('./human.js'); const G = window.G;
for (let i = 0; i < 5; i++) { const o = [];
  for (let s = 1; s <= 24; s++) { const ev = { bad: 0, ghost: 0, good: 0, types: [] }; const seed = (G.rng(s * 101 + i)() * 1e9) | 0, r = G.Run(i, 'f', seed, (t, e) => { if (t in ev) ev[t]++; if (t === 'bad') ev.types.push(e.type + e.variant + (e.disguise ? 'D' : '') + (e.kind[0] === 'b' ? '' : 'R')); }); const h = G.Human(r, s); let acc = 0; while (!r.done) { if (h.act()) r.jump(); acc += D(); while (acc >= 1 / 120 && !r.done) { acc -= 1 / 120; r.step(1 / 120); } }
    o.push([s, r.score, G.stars(r.lv, r.score), ev.good, ev.bad, ev.ghost, ev.types.join(' ')]); }
  console.log(`L${i + 1} target ${G.LEVELS[i].target}/${G.LEVELS[i].star3} avg ${(o.reduce((a, b) => a + b[1], 0) / o.length).toFixed(0)} pass ${o.filter(q => q[2] > 1).length}/24`); console.log(o.map(q => q.join(',')).join('\n')); }
function D() { return 1 / 60; }
