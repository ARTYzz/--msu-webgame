/* หน้าจอ การควบคุม และลูปหลัก */
(function (G) {
  'use strict';
  const $ = id => document.getElementById(id), A = G.art;
  const el = { stage: $('stage'), hud: $('hud'), strip: $('strip'), screen: $('screen'), toast: $('toast'), count: $('count'), score: $('score'), time: $('time'), fill: $('fill'), bar: $('bar'), mark: $('mark'), goal: $('goal'), mute: $('mute'), pause: $('pause') };
  const scene = G.Scene($('view')), KEY = 'msu-uniform-run-v1';
  scene.calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- บันทึก ---------- */
  const blank = () => ({ gender: null, stars: [0, 0, 0, 0, 0], own: {}, bad: {}, name: '', muted: false });
  let save = blank();
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.stars) && s.stars.length === 5) save = Object.assign(blank(), s); } catch (e) { /* เล่นได้แม้บันทึกไม่ได้ */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* เหมือนกัน */ } };
  const passed = i => save.stars[i] >= 2, allPassed = () => save.stars.every(s => s >= 2);

  /* ---------- สถานะ ---------- */
  const app = G.app = { mode: 'menu', run: null, scene, save, theme: 'dawn', menuGender: 'm' };
  let count = 0, paused = false, stripTimer = 0, seen = {}, last = 0, acc = 0, clock = 0;

  /* ---------- ขนาดจอ ---------- */
  function layout() {
    const vw = innerWidth, vh = innerHeight;
    if (app.mode === 'play') {
      const sh = vh < 460 ? 54 : 84; el.strip.style.setProperty('--strip', sh + 'px');
      const land = vw > vh, w = land ? Math.min(vw, (vh - sh) * 16 / 9) : vw, h = land ? w * 9 / 16 : Math.min(vh - sh, vw * 1.25), k = land ? h / 216 : w / 256;
      el.stage.className = ''; el.stage.style.width = w + 'px'; el.stage.style.height = h + 'px'; el.strip.style.maxWidth = w + 'px'; scene.size(w / k, h / k);
    } else {
      el.stage.className = 'full'; el.stage.style.width = el.stage.style.height = '';
      const k = Math.min(Math.max(vw / 480, vh / 300, 1), vw / 200); scene.size(vw / k, vh / k);
    }
  }
  addEventListener('resize', layout);

  /* ---------- ตัวช่วยหน้าจอ ---------- */
  const ICON = {
    pause: '<svg viewBox="0 0 10 10"><path d="M2 1h2v8H2zM6 1h2v8H6z"/></svg>',
    on: '<svg viewBox="0 0 12 10"><path d="M0 3h3V2h1V1h2v8H4V8H3V7H0zM7 3h1v4H7zM9 1h1v8H9z"/></svg>',
    off: '<svg viewBox="0 0 12 10"><path d="M0 3h3V2h1V1h2v8H4V8H3V7H0zM7 3h1v1H7zM8 4h1v2H8zM7 6h1v1H7zM9 3h1v1H9zM9 6h1v1H9z"/></svg>'
  };
  const img = (type, v, cls = '', x = false) => `<img class="${cls}" src="${A.itemURL(type, v, x)}" alt="">`;
  const starURL = {};
  function star(on) {
    const k = on ? 1 : 0; if (starURL[k]) return starURL[k];
    const rows = [[7, 2], [7, 2], [6, 4], [6, 4], [1, 14], [1, 14], [2, 12], [3, 10], [3, 10], [3, 10], [2, 12], [2, 5, 9, 5], [2, 3, 11, 3]], [a, b] = on ? ['#f7c331', '#fff0ad'] : ['#b3b8c9', '#c9cede'];
    return (starURL[k] = A.spr(16, 15, R => { rows.forEach((r, y) => { R(r[0], y + 1, r[1], 1, a); if (r[2]) R(r[2], y + 1, r[3], 1, a); }); R(7, 2, 1, 4, b); R(3, 5, 4, 1, b); }).toDataURL());
  }
  const stars = (n, pop) => `<span class="stars" role="img" aria-label="${n} จาก 3 ดาว">${[1, 2, 3].map(i => `<img alt="" src="${star(i <= n)}" ${pop && i <= n ? `class="pop" style="animation-delay:${0.9 + i * 0.25}s"` : ''}>`).join('')}</span>`;

  function show(html, dim = true) {
    el.screen.innerHTML = html; el.screen.className = 'on' + (dim ? ' dim' : ''); el.screen.scrollTop = 0;
    el.screen.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { G.audio.init(); G.sfx('ui'); const [n, v] = b.dataset.go.split(':'); go[n](v === undefined ? undefined : +v); }));
    const f = el.screen.querySelector('.btn:not(.alt)'); if (f && matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true });
  }
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'); // ชื่อผู้เล่นต้องผ่านตัวนี้ก่อนลง HTML
  const hide = () => { el.screen.className = ''; el.screen.innerHTML = ''; };
  function toMenu(theme) { A.gender = save.gender || 'm'; app.mode = 'menu'; app.run = null; app.party = 0; paused = false; count = 0; if (theme) app.theme = theme; el.hud.hidden = el.strip.hidden = el.toast.hidden = el.count.hidden = true; G.audio.stop(); scene.reset(); layout(); }

  const go = {
    /* หน้าแรก */
    title() {
      toMenu('dawn'); app.menuGender = save.gender || 'm';
      const has = save.gender && save.stars.some(Boolean);
      show(`<div class="wrap title"><h1><img alt="แต่งให้เป๊ะ!" src="${A.pixelText('แต่งให้เป๊ะ!', 46, ['#ffe891', '#f7c331'], { line: A.INK, thick: true }).toDataURL()}"></h1>
        <p>วิ่งเก็บชุดนิสิต มมส หลบของผิดระเบียบ</p>
        <div class="row">${has ? `<button class="btn" data-go="${save.name ? 'map' : 'name'}">เล่นต่อ</button><button class="btn alt" data-go="select">เริ่มใหม่</button>` : '<button class="btn" data-go="select">เริ่มเล่น</button>'}</div></div>`, false);
    },
    /* เลือกตัวละคร */
    select() {
      toMenu('dawn'); app.menuGender = null;
      const card = (g, n) => `<button class="idcard" data-pick="${g}"><span class="top">บัตรนิสิต</span><span class="pic"><img alt="" src="${A.doll(g, A.look(g), 'own').toDataURL()}"></span><span class="nm">${n}</span></button>`;
      show(`<div class="wrap on-dark"><h2>เลือกตัวละคร</h2><p class="sub">${save.stars.some(Boolean) ? 'เลือกแล้วดาวและชุดที่เก็บไว้เดิมจะเริ่มใหม่' : 'ตื่นสาย! ต้องวิ่งเก็บชุดให้ครบก่อนถึงห้องเรียน'}</p><div class="cards">${card('m', 'นิสิตชาย')}${card('f', 'นิสิตหญิง')}</div></div>`);
      el.screen.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => { G.audio.init(); G.sfx('good'); go.name(b.dataset.pick); }));
    },
    /* กรอกชื่อก่อนเล่น: pick = เพศที่เพิ่งเลือก (เริ่มใหม่) ไม่มี = เล่นต่อจากของเดิม */
    name(pick) {
      toMenu('dawn'); app.menuGender = null; const g = pick || save.gender || 'm';
      show(`<div class="wrap on-dark"><h2>ชื่ออะไรดี?</h2><p class="sub">ชื่อนี้จะอยู่บนบัตรนิสิตและการ์ดรางวัล</p><form class="namebox" novalidate>
        <div class="idcard"><span class="top">บัตรนิสิต</span><span class="pic"><img alt="" src="${A.doll(g, A.look(g), 'own').toDataURL()}"></span><span class="nm" id="tag"></span></div>
        <div class="panel"><label class="field">ชื่อผู้เล่น<input id="who" maxlength="24" autocomplete="off" enterkeyhint="go" placeholder="พิมพ์ชื่อเล่น" aria-describedby="err"></label><p class="err" id="err" role="alert"></p>
        <div class="row"><button class="btn" type="submit">${pick ? 'เริ่มเล่น' : 'เล่นต่อ'}</button><button class="btn alt" type="button" data-go="${pick ? 'select' : 'title'}">ย้อนกลับ</button></div></div></form></div>`);
      const who = $('who'), paint = () => { $('tag').textContent = who.value.trim() || '. . .'; };
      who.value = save.name; paint(); if (matchMedia('(hover:hover)').matches) who.focus({ preventScroll: true });
      who.addEventListener('input', () => { paint(); $('err').textContent = ''; });
      el.screen.querySelector('form').addEventListener('submit', e => {
        e.preventDefault(); G.audio.init(); const name = who.value.trim();
        if (!name) { G.sfx('ghost'); $('err').textContent = 'กรอกชื่อก่อนเริ่มเล่น'; who.focus(); return; }
        G.sfx('good'); if (pick) save = app.save = Object.assign(blank(), { gender: pick, muted: save.muted });
        save.name = name; store(); if (pick) go.brief(0); else go.map();
      });
    },
    /* แผนที่ด่าน */
    map() {
      toMenu('noon'); app.menuGender = save.gender;
      show(`<div class="wrap"><div class="panel"><h2>${save.name ? esc(save.name) + ' ' : ''}เลือกด่าน</h2><p class="sub">ผ่านด่านก่อนหน้าเพื่อเปิดด่านถัดไป กลับมาเล่นซ้ำเก็บดาวเพิ่มได้</p><div class="levels">${G.LEVELS.map((l, i) => { const open = i === 0 || passed(i - 1); return `<button class="lv" data-go="brief:${i}" ${open ? '' : 'disabled'}><canvas width="160" height="100" data-th="${l.theme}"></canvas><span><small>ด่าน ${i + 1}</small>${l.name}<br>${open ? stars(save.stars[i]) : '<small>ยังไม่เปิด</small>'}</span></button>`; }).join('')}</div>
        <div class="row">${allPassed() ? '<button class="btn" data-go="dress">ไปแต่งตัว</button>' : ''}<button class="btn alt" data-go="title">หน้าแรก</button></div></div></div>`);
      el.screen.querySelectorAll('canvas[data-th]').forEach(c => { const s = G.Scene(c); s.size(200, 125); s.menu(c.dataset.th, 4, 0); c.style.aspectRatio = '200/125'; });
    },
    /* สรุปก่อนเริ่ม */
    brief(i) {
      const lv = G.LEVELS[i], g = save.gender || 'm'; toMenu(lv.theme); app.menuGender = g;
      const goods = [...new Set(lv.goods.map(k => G.goodFor(k, g)))];
      show(`<div class="wrap"><div class="panel"><div class="brief-head"><div><p class="sub">ด่าน ${i + 1} จาก 5 (${lv.when})</p><h2>${lv.name}</h2></div>
        <div class="stats"><div><b>${lv.target}</b>คะแนนผ่านด่าน</div><div><b>${lv.time}</b>วินาที</div></div></div>
        <div class="cols"><section class="list yes"><h3>ต้องเก็บ</h3><ul>${goods.map(k => `<li>${img(k)}${G.GOOD[k].name}<b>+${G.GOOD[k].pts}</b></li>`).join('')}</ul></section>
        <section class="list no"><h3>ต้องหลบ</h3><ul>${lv.bads.map(k => `<li>${img(k, 0, '', true)}${G.BAD[k].name}<b>−10</b></li>${lv.twin ? `<li>${img(k, 1, '', true)}${G.BAD[k].name}สีเลียนแบบ<b>−10</b></li>` : ''}`).join('')}</ul></section></div>
        <div class="warn"><b>ใหม่ในด่านนี้: ${lv.newThing}</b>${lv.tip}</div>
        <p class="how sub">แตะจอเพื่อกระโดด แตะซ้ำกลางอากาศเพื่อกระโดดสองชั้น (หรือกด Space) ได้ ${lv.star3} คะแนนขึ้นไปรับ 3 ดาว</p>
        <div class="row"><button class="btn" data-go="play:${i}">เริ่มด่าน</button><button class="btn alt" data-go="map">เลือกด่าน</button></div></div></div>`);
    },
    play(i) { start(i); },
    resume() { hide(); paused = false; count = 3; showCount(); },
    pause() {
      if (app.mode !== 'play' || paused) return;
      paused = true; count = 0; el.count.hidden = true;
      show(`<div class="wrap" style="max-width:420px"><div class="panel"><h2>หยุดพัก</h2><p class="sub">ด่าน ${app.run.idx + 1} ${app.run.lv.name}</p><div class="row"><button class="btn" data-go="resume">เล่นต่อ</button><button class="btn alt" data-go="play:${app.run.idx}">เริ่มด่านใหม่</button><button class="btn alt" data-go="map">ออกไปเลือกด่าน</button></div></div></div>`);
    },
    /* แต่งตัว */
    dress() {
      if (!allPassed()) return go.map();
      toMenu('noon'); app.menuGender = null; let wear = {}, note = null, tries = 0;
      const g = save.gender, all = ['shirt', G.goodFor('bottom', g), 'belt', 'shoes', 'pin', G.goodFor('acc', g)], bads = Object.keys(save.bad);
      const slotName = { top: 'เสื้อนิสิต', bottom: g === 'm' ? 'กางเกงสแล็ค' : 'กระโปรงนิสิต', shoes: 'รองเท้าหนังหุ้มส้น', belt: 'เข็มขัด', pin: 'เข็มกลัดตรามหาลัย', acc: g === 'm' ? 'เนคไท' : 'ตุ้งติ้ง' };
      const order = [...all.map(k => ({ k, slot: G.GOOD[k].slot, name: G.GOOD[k].name, own: save.own[k], lv: G.GOOD[k].level })), ...bads.map(k => { const [t, v] = k.split(':'); return { k, slot: G.BAD[t].slot, name: G.BAD[t].name + (v === '1' ? (t === 'tshirt' ? 'ขาว' : 'ดำ') : ''), own: true, bad: true, why: G.BAD[t].why[+v] }; })].map((o, i) => [(i * 7 + 3) % 13, o]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
      const draw = mood => {
        const y = el.screen.scrollTop;
        show(`<div class="wrap dress"><div class="panel"><div class="dress-grid"><div class="mirror"><img alt="ตัวละครในกระจก" src="${A.doll(g, wear, mood).toDataURL()}"></div>
          <div><h2>${save.name ? esc(save.name) + ' ' : ''}แต่งตัวให้ถูกระเบียบ</h2><p class="sub">แตะเพื่อใส่หรือถอด${bads.length ? ' ระวัง! ของผิดระเบียบที่ชนมาก็ปนอยู่ในตู้' : ''}</p>
          <div class="rack">${order.map((o, i) => { const [t, v] = o.k.split(':'); return o.own ? `<button class="cloth" data-i="${i}" aria-pressed="${wear[o.slot] === o.k}">${img(t, +v || 0)}${o.name}</button>` : `<button class="cloth lock" data-go="brief:${o.lv - 1}">${img(t)}ยังไม่มี<br>ไปเก็บด่าน ${o.lv}</button>`; }).join('')}</div>
          <div class="note ${note && note.bad ? 'bad' : ''}" role="status">${note ? note.t : `ใส่แล้ว ${Object.keys(wear).length} จาก 6 ชิ้น`}</div>
          <div class="row"><button class="btn" id="check">ส่งตรวจระเบียบ</button><button class="btn alt" data-go="map">เลือกด่าน</button></div></div></div></div></div>`);
        el.screen.scrollTop = y; note = null;
        el.screen.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => { const i = b.dataset.i, o = order[i]; G.audio.init(); G.sfx('jump'); if (wear[o.slot] === o.k) delete wear[o.slot]; else wear[o.slot] = o.k; draw(); const n = el.screen.querySelector(`[data-i="${i}"]`); n && n.focus({ preventScroll: true }); }));
        $('check').addEventListener('click', () => {
          const wrong = order.find(o => o.bad && wear[o.slot] === o.k), miss = Object.keys(slotName).filter(s => !wear[s]); tries++;
          if (wrong) { note = { bad: true, t: `<b>${wrong.name} ไม่ผ่าน</b> ${wrong.why}` }; G.sfx('bad'); draw('sad'); }
          else if (miss.length) { note = { bad: true, t: `ยังขาด ${miss.map(s => slotName[s]).join(', ')}` }; G.sfx('ghost'); draw('sad'); }
          else { save.dressed = true; store(); G.sfx('win'); go.reward(); }
        });
      };
      draw();
    },
    /* รับรางวัล */
    reward() {
      if (!save.dressed || !allPassed()) return go.dress();
      toMenu('night'); app.menuGender = null; app.party = 6;
      const sum = save.stars.reduce((a, b) => a + b, 0), rank = sum >= 14 ? ['เหรียญทอง', '#f7c331', '#c98f17'] : sum >= 12 ? ['เหรียญเงิน', '#d3d8e6', '#8f96ad'] : ['เหรียญทองแดง', '#e09a5e', '#a5632f'];
      show(`<div class="wrap reward"><div class="panel"><div class="reward-grid"><canvas id="card" width="720" height="960" role="img" aria-label="การ์ดรางวัลนิสิตแต่งกายเป๊ะ ${rank[0]}"></canvas>
        <div><h2>แต่งเป๊ะ รับ${rank[0]}ไปเลย!</h2><p>สะสมได้ ${sum} จาก 15 ดาว ${sum < 14 ? 'ครบ 14 ดาวรับเหรียญทอง' : 'สุดยอดนิสิตตัวอย่าง'}</p>
        <label class="field">ชื่อบนการ์ด<input id="nm" maxlength="24" autocomplete="off" placeholder="พิมพ์ชื่อเล่น"></label>
        <div class="row"><button class="btn" id="dl">บันทึกรูปการ์ด</button><button class="btn alt" data-go="map">เก็บดาวเพิ่ม</button><button class="btn alt" data-go="title">หน้าแรก</button></div></div></div></div></div>`);
      const nm = $('nm'), paint = () => card($('card'), rank, sum, save.name); nm.value = save.name; paint();
      nm.addEventListener('input', () => { save.name = nm.value.trim(); store(); paint(); });
      $('dl').addEventListener('click', () => $('card').toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'msu-uniform-award.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }));
    }
  };
  app.go = go;

  function card(c, rank, sum, name) {
    const x = c.getContext('2d'), F = '"Chakra Petch","Leelawadee UI","Noto Sans Thai",Tahoma,sans-serif'; x.imageSmoothingEnabled = false;
    const bg = A.canvas(180, 240), s = G.Scene(bg); s.size(200, 240); s.menu('dawn', 9.5, 0); x.drawImage(bg, 0, 0, 200, 240, 0, 120, 720, 864);
    x.fillStyle = A.INK; x.fillRect(0, 0, 720, 150); x.fillRect(0, 780, 720, 180); x.fillStyle = rank[1]; x.fillRect(0, 150, 720, 12); x.fillRect(0, 768, 720, 12);
    x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = `600 30px ${F}`; x.fillText('รางวัลจากเกม แต่งให้เป๊ะ!', 360, 56); x.fillStyle = rank[1]; x.font = `700 50px ${F}`; x.fillText('นิสิตแต่งกายเป๊ะ', 360, 118);
    const d = A.doll(save.gender, A.fullOutfit(save.gender), 'happy'); x.drawImage(d, 195, 176, 66 * 5, 118 * 5);
    const m = A.spr(30, 40, R => { R(6, 0, 7, 14, '#7d8296'); R(17, 0, 7, 14, '#f7c331'); for (let y = -11; y <= 11; y++) { const w = Math.floor(Math.sqrt(125 - y * y)); R(15 - w, 26 + y, w * 2, 1, y > 6 ? rank[2] : rank[1]); } R(10, 19, 4, 1, '#fff'); R(9, 20, 1, 4, '#fff'); });
    x.drawImage(m, 520, 180, 150, 200); const st = A.canvas(16, 15), im = new Image(); im.onload = () => { x.imageSmoothingEnabled = false; x.drawImage(im, 565, 285, 64, 60); }; im.src = star(true); void st;
    x.fillStyle = '#fff'; x.font = `700 44px ${F}`; x.fillText(name || (save.gender === 'm' ? 'นิสิตชาย' : 'นิสิตหญิง'), 360, 852, 660); x.fillStyle = rank[1]; x.font = `600 32px ${F}`; x.fillText(`${rank[0]}  ${sum}/15 ดาว`, 360, 914);
  }

  /* ---------- เล่นด่าน ---------- */
  function start(i, seed) {
    hide(); A.gender = save.gender || 'm'; app.mode = 'play'; paused = false; seen = {}; scene.reset();
    app.run = G.Run(i, save.gender || 'm', seed || (Math.random() * 1e9) | 0, onEvent);
    const lv = app.run.lv; el.hud.hidden = el.strip.hidden = false; el.toast.hidden = true;
    el.mark.style.left = lv.target / lv.star3 * 100 + '%'; el.goal.textContent = 'เป้า ' + lv.target;
    layout(); legend(); hud(); if (document.activeElement) document.activeElement.blur();
    count = 3; showCount(); G.audio.play(i); acc = 0;
  }
  app.start = start;
  function showCount() { const n = Math.ceil(count); el.count.hidden = false; if (el.count.dataset.n !== String(n)) { el.count.dataset.n = n; el.count.innerHTML = `<img alt="${n}" src="${A.pixelText(String(n), 40, ['#ffe891', '#f7c331'], { line: A.INK, thick: true }).toDataURL()}">`; G.sfx('tick'); } }
  function legend() {
    const { lv, gender } = app.run, goods = [...new Set(lv.goods.map(k => G.goodFor(k, gender)))];
    el.strip.className = ''; el.strip.innerHTML = `<div class="grp yes">เก็บ ${goods.map(k => img(k)).join('')}</div><div class="grp no">หลบ ${lv.bads.map(k => img(k, 0, '', true) + (lv.twin ? img(k, 1, '', true) : '')).join('')}</div>`; stripTimer = 0;
  }
  function explain(cls, icon, head, text) { el.strip.className = cls; el.strip.innerHTML = `${icon}<p><b>${head}</b>${text}</p>`; stripTimer = 5; }
  function hud() { const r = app.run, lv = r.lv, left = Math.max(0, Math.ceil(lv.time - r.t)); el.score.textContent = r.score; el.time.textContent = left; el.time.parentNode.classList.toggle('low', left <= 10); el.fill.style.width = Math.min(100, r.score / lv.star3 * 100) + '%'; el.bar.classList.toggle('ok', r.score >= lv.target); }

  function onEvent(type, e, pts) {
    const S = scene, r = app.run, X = e && e.d !== undefined ? S.px + e.d - G.travel(r.lv, r.t) : S.px, Y = e && e.h ? S.screenY(e.h) : 0;
    if (type === 'jump') { G.sfx(e === 2 ? 'jump2' : 'jump'); S.puff(S.px, S.gy - r.body.y, ['#ffffff', '#d8dde8'], e === 2 ? 9 : 5); }
    else if (type === 'good') { G.sfx('good'); S.puff(X, Y, ['#f7c331', '#fff3b8', '#ffffff'], 14); S.pop('+' + pts, X, Y - 16, '#ffe15a'); hud(); }
    else if (type === 'bad') { G.sfx('bad'); S.puff(X, Y, ['#d8433b', '#5f647a'], 16); S.pop('−10', S.px + 12, S.gy - r.body.y - 58, '#ff8f84'); S.shake(0.25); const b = G.BAD[e.type]; explain('bad', img(e.type, e.variant, 'big', true), `${b.name} ผิดระเบียบ −10 คะแนน`, b.why[e.variant || 0]); if (navigator.vibrate) navigator.vibrate(60); hud(); }
    else if (type === 'ghost') { G.sfx('ghost'); S.puff(X, Y, ['#c9b8ff', '#ffffff'], 14); S.pop('มายา', X, Y - 14, '#d8c9ff'); explain('info', img(e.type, 0, 'big'), 'ภาพมายา ไม่ได้คะแนน', 'ชิ้นจริงสีเข้มและนิ่ง ชิ้นหลอกสีจางและสั่น'); }
    else if (type === 'end') finish();
  }
  function finish() {
    const r = app.run, lv = r.lv, n = G.stars(lv, r.score), ok = n >= 2, i = r.idx;
    if (ok) { save.stars[i] = Math.max(save.stars[i], n); Object.keys(r.got).forEach(k => { save.own[k] = true; }); Object.keys(r.hit).forEach(k => { save.bad[k] = true; }); store(); }
    const list = Object.keys(r.got).map(k => `<span>${img(k)}×${r.got[k]}</span>`).join('') + Object.keys(r.hit).map(k => { const [t, v] = k.split(':'); return `<span class="no">${img(t, +v, '', true)}×${r.hit[k]}</span>`; }).join('');
    const isLast = i === 4, final = r.score; toMenu(lv.theme); app.menuGender = save.gender; G.sfx(ok ? 'win' : 'lose');
    show(`<div class="wrap result"><div class="panel"><p class="sub">ด่าน ${i + 1} ${lv.name}</p><h2>${ok ? (n === 3 ? 'เป๊ะมาก! ผ่านด่าน' : 'ผ่านด่านแล้ว') : 'หมดเวลา ยังไม่ถึงเป้า'}</h2>${stars(n, true)}
      <div class="total" id="total">0</div><p>${ok ? (n === 3 ? `ครบเป้า 3 ดาว (${lv.star3})` : `เป้า ${lv.target} คะแนน อีก ${lv.star3 - final} คะแนนจะได้ 3 ดาว`) : `ต้องได้ ${lv.target} คะแนน ขาดอีก ${lv.target - final} ลองด่านนี้ใหม่อีกครั้ง`}</p>
      <div class="tally">${list || '<span>ยังไม่ได้เก็บอะไรเลย</span>'}</div>
      <div class="row">${ok ? `<button class="btn" data-go="${isLast || allPassed() ? 'dress' : 'brief:' + (i + 1)}">${isLast || allPassed() ? 'ไปแต่งตัว' : 'ไปด่าน ' + (i + 2)}</button><button class="btn alt" data-go="brief:${i}">เล่นซ้ำ</button>` : `<button class="btn" data-go="play:${i}">เล่นด่านเดิมอีกครั้ง</button><button class="btn alt" data-go="map">เลือกด่าน</button>`}</div></div></div>`);
    const total = $('total'), t0 = performance.now();
    (function up(now) { if (!total.isConnected) return; const k = Math.min(1, Math.max(0, (now - t0) / 900)); total.textContent = Math.round(final * k); if (k < 1) requestAnimationFrame(up); })(t0);
  }

  /* ---------- ควบคุม ---------- */
  function tap() { if (app.mode === 'play' && !paused && count <= 0 && !app.run.done) app.run.jump(); }
  $('game').addEventListener('pointerdown', e => { if (e.target.closest('button') || (e.pointerType === 'mouse' && e.button)) return; G.audio.init(); tap(); });
  addEventListener('contextmenu', e => { if (app.mode === 'play') e.preventDefault(); });
  addEventListener('keydown', e => {
    if (app.mode !== 'play') return;
    if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') && !paused) { e.preventDefault(); if (!e.repeat) tap(); }
    else if (e.code === 'KeyP' || e.code === 'Escape') { if (paused) go.resume(); else go.pause(); }
    else if (e.code === 'KeyM') toggleMute();
  });
  function toggleMute() { save.muted = !save.muted; store(); setMute(); }
  function setMute() { G.audio.mute(save.muted); el.mute.innerHTML = save.muted ? ICON.off : ICON.on; el.mute.setAttribute('aria-label', save.muted ? 'เปิดเสียง' : 'ปิดเสียง'); }
  el.pause.innerHTML = ICON.pause; el.pause.addEventListener('click', () => go.pause()); el.mute.addEventListener('click', () => { toggleMute(); el.mute.blur(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) go.pause(); });

  /* ---------- ลูป ---------- */
  const STEP = 1 / 120;
  app.tick = function (dt) {
    clock += dt;
    if (app.mode === 'play' && app.run) {
      const r = app.run;
      if (!paused) {
        if (count > 0) { count -= dt * 1.5; if (count <= 0) { el.count.hidden = true; el.count.dataset.n = ''; G.sfx('go'); } else showCount(); }
        else {
          acc += dt; while (acc >= STEP && !r.done) { acc -= STEP; r.step(STEP); }
          if (app.mode !== 'play') return;
          const left = Math.ceil(r.lv.time - r.t); if (el.time.textContent !== String(left)) { hud(); if (left <= 5 && left > 0) G.sfx('tick'); }
          r.lv.events.forEach(([n, a, d], k) => { if (!seen[k] && r.t >= a - 1.2) { seen[k] = 1; el.toast.textContent = G.ILLUSIONS[n]; el.toast.hidden = false; seen.until = a + 1.8; G.sfx('warn'); } });
          if (seen.until && r.t > seen.until) { el.toast.hidden = true; seen.until = 0; }
          if (stripTimer > 0 && (stripTimer -= dt) <= 0) legend();
        }
        }
      scene.play(r, paused ? 0 : dt, paused || count > 0); // วาดแม้หยุดพัก เผื่อหมุนจอ
    } else {
      if (app.party > 0) { app.party -= dt; if (Math.random() < dt * 9) scene.puff(Math.random() * scene.W, Math.random() * scene.H * 0.4, ['#f7c331', '#ff8f7a', '#8fe3d0', '#ffffff'], 16, 30); }
      scene.menu(app.theme, clock, dt, app.menuGender);
    }
  };
  function frame(now) { const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (!app.manual) app.tick(dt); requestAnimationFrame(frame); }

  setMute(); layout(); go.title(); requestAnimationFrame(frame);
  // ฟอนต์โหลดเสร็จแล้ววาดป้ายใหม่ด้วยฟอนต์จริง
  if (document.fonts && document.fonts.load) document.fonts.load('700 40px "Chakra Petch"', 'แต่งA').then(f => { if (f.length) { G.clearPacks(); if (el.screen.querySelector('.title')) go.title(); } }).catch(() => {});
})(window.G = window.G || {});
