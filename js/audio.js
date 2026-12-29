/* เสียงสังเคราะห์ ไม่ใช้ไฟล์เสียง */
(function (G) {
  'use strict';
  let ac, out, timer, step = 0, next = 0, song = null, muted = false;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.5; out.connect(ac.destination);
  }
  function note(f, t, d, type = 'square', v = 0.1, to) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02);
  }
  const FX = {
    jump: t => note(300, t, 0.14, 'square', 0.09, 620), jump2: t => note(460, t, 0.16, 'square', 0.09, 980),
    good: t => { note(880, t, 0.08, 'square', 0.09); note(1318, t + 0.07, 0.16, 'square', 0.09); },
    bad: t => { note(220, t, 0.28, 'sawtooth', 0.16, 70); note(150, t + 0.05, 0.25, 'square', 0.1, 60); },
    ghost: t => note(900, t, 0.3, 'sine', 0.14, 240), reveal: t => note(500, t, 0.12, 'triangle', 0.12, 260),
    warn: t => { note(660, t, 0.1, 'triangle', 0.2); note(660, t + 0.16, 0.1, 'triangle', 0.2); },
    tick: t => note(520, t, 0.09, 'square', 0.09), go: t => note(1040, t, 0.3, 'square', 0.1), ui: t => note(700, t, 0.06, 'square', 0.06, 900),
    win: t => [523, 659, 784, 1046, 1318].forEach((f, i) => note(f, t + i * 0.1, 0.24, 'square', 0.1)),
    lose: t => [392, 349, 311, 262].forEach((f, i) => note(f, t + i * 0.17, 0.28, 'triangle', 0.18)), star: t => note(1200, t, 0.22, 'triangle', 0.2, 1700)
  };
  G.sfx = n => { if (ac && !muted && FX[n]) FX[n](ac.currentTime + 0.005); };
  // ทำนองเพนทาโทนิก ลีลาหมอลำ
  const SC = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];
  const MEL = [[0, -1, 2, 3, 4, 3, 2, -1, 3, -1, 5, 4, 3, 2, 0, -1], [5, -1, 4, 3, 5, 6, 5, -1, 4, 3, 2, 3, 0, -1, 2, -1], [3, 3, -1, 5, 4, -1, 3, 2, 3, -1, 2, 0, 2, 3, -1, -1], [7, -1, 6, 5, 4, 5, 6, -1, 5, 4, 3, 2, 3, -1, 0, -1]];
  function tick() {
    if (!ac || !song) return;
    if (next < ac.currentTime) next = ac.currentTime + 0.03; // กลับมาจากแท็บที่ถูกพัก
    while (next < ac.currentTime + 0.18) {
      const i = step % 16, bar = Math.floor(step / 16), m = MEL[[0, 0, 1, 2, 0, 3, 1, 2][bar % 8]][i], f = n => song.root * Math.pow(2, n / 12), d = 60 / song.bpm / 4 * (i % 2 ? 0.92 : 1.08);
      if (m >= 0) note(f(SC[m] + 12), next, d * 1.6, 'square', 0.035);
      if (i % 4 === 0) note(f([0, 0, -2, 3][bar % 4] - 12), next, d * 3, 'triangle', 0.16);
      if (i % 4 === 2) note(6500, next, 0.03, 'square', 0.012); if (i % 8 === 4) note(190, next, 0.09, 'triangle', 0.13, 80);
      next += d; step++;
    }
  }
  G.audio = {
    init,
    play(level) { init(); if (!ac) return; song = { root: [220, 233, 247, 208, 196][level] || 220, bpm: 96 + level * 9 }; step = 0; next = ac.currentTime + 0.05; clearInterval(timer); timer = setInterval(tick, 50); },
    stop() { song = null; clearInterval(timer); },
    mute(v) { muted = v; if (out) out.gain.value = v ? 0 : 0.5; }
  };
})(window.G = window.G || {});
