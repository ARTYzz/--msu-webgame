/* node --experimental-websocket tests/e2e.mjs [โฟลเดอร์ภาพ] — เล่นเกมจริงในเบราว์เซอร์ headless (ไม่มีหน้าต่าง) */
import { spawn } from 'node:child_process'; import { mkdtempSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const exe = [process.env.BROWSER_EXE, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && existsSync(p));
const out = process.argv[2]; if (out) mkdirSync(out, { recursive: true });
const prof = mkdtempSync(join(tmpdir(), 'msu-')), port = 9300 + Math.floor(Math.random() * 500);
const br = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', '--mute-audio', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms)); let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
try {
  let tab; for (let i = 0; i < 60 && !tab; i++) { await wait(250); try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch { } }
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const pend = {}, errs = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { pend[d.id](d); delete pend[d.id]; } else if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
  const cmd = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const js = async e => { const r = await cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception.description); return r.result.result.value; };
  const size = (w, h, mobile = false) => cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
  const shot = async n => { if (!out) return; const r = await cmd('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(out, n + '.png'), Buffer.from(r.result.data, 'base64')); };
  const click = async s => { const p = await js(`(()=>{const b=document.querySelector(${JSON.stringify(s)});b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`); for (const type of ['mousePressed', 'mouseReleased']) await cmd('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'left', clickCount: 1 }); await wait(120); };
  await cmd('Runtime.enable'); await cmd('Page.enable'); await size(1280, 800);
  await cmd('Page.navigate', { url: pathToFileURL(resolve('index.html')).href }); await wait(1800);
  // บอต: มองล่วงหน้าแบบสุ่มด้วยกติกาจริง แล้วเล่นผ่าน app.tick
  await js(`window.bot=function(until,skill=1){const a=G.app,r=a.run;a.manual=true;const D=1/60;
    const look=(plan)=>{const b={...r.body};let t=r.t,s=0,safe=r.safe;const gone=new Set();for(let i=0;i<78;i++){if(plan.includes(i))G.jump(b);t+=D;safe-=D;G.stepBody(b,D);const here=G.travel(r.lv,t);for(const e of r.items){if(e.gone||gone.has(e))continue;const dx=e.d-here;if(dx>400)break;if(Math.abs(dx)>40||!G.hits(e,dx,t,b.y))continue;gone.add(e);if(e.good)s+=e.ghost?0:G.GOOD[e.type].pts;else if(safe<=0){s-=14;safe=.9}}}return s-plan.length*.1};
    while(a.mode==='play'&&a.run===r&&r.t<until){if(!document.getElementById('count').hidden){a.tick(D);continue}
      if(Math.random()<skill){let best=look([]),act=false;const P=[[0],[0,14],[0,20],[0,26]];for(let q=2;q<34;q+=4)P.push([q],[q,q+20]);for(const p of P){const v=look(p);if(v>best+.01){best=v;act=p[0]===0}}if(act)r.jump()}
      a.tick(D);if(a.mode==='play')a.tick(D)}return r.score}; true`);
  ok(await js(`!!document.querySelector('.title [data-go="select"]')`), 'หน้าแรก'); await shot('01-title');
  await click('[data-go="select"]'); await shot('02-select'); await click('[data-pick="m"]'); ok(await js(`document.activeElement.id==='who'`), 'เลือกตัวแล้วต้องกรอกชื่อ'); await js(`document.getElementById('who').value='   '`); await click('.namebox .btn');
  ok(await js(`document.getElementById('err').textContent!==''&&!G.app.save.gender`), 'ชื่อว่างเริ่มเล่นไม่ได้'); await js(`document.getElementById('who').value=''`); await cmd('Input.insertText', { text: '<b>เป๊ะ&' }); ok(await js(`getComputedStyle(document.getElementById('who')).color!=='rgb(255, 255, 255)'`), 'ชื่อที่พิมพ์มองเห็นได้'); await shot('02b-name');
  for (const type of ['keyDown', 'keyUp']) await cmd('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: type === 'keyDown' ? '\r' : undefined }); await wait(150);
  ok(await js(`G.app.save.name==='<b>เป๊ะ&'&&JSON.parse(localStorage.getItem('msu-uniform-run-v1')).name==='<b>เป๊ะ&'`), 'กด Enter แล้วบันทึกชื่อ'); ok(await js(`document.body.innerText.includes('ประตูมหาลัย')`), 'หน้าสรุปด่าน 1'); await shot('03-brief1');
  // แตะจริงต้องกระโดด และแตะซ้ำต้องเป็นสองชั้น
  await click('[data-go="play:0"]'); await js('G.app.manual=true;while(!document.getElementById("count").hidden)G.app.tick(.05)');
  const tap = async () => { await cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x: 600, y: 400, button: 'left', clickCount: 1 }); await cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 600, y: 400, button: 'left', clickCount: 1 }); };
  await tap(); await js('G.app.tick(.05);G.app.tick(.05)'); await tap(); ok(await js('G.app.run.body.jumps===2'), 'แตะ = กระโดด, แตะซ้ำ = สองชั้น');
  // ไม่กดเลย = ไม่ผ่าน
  await js('while(G.app.mode==="play")G.app.tick(.05)'); ok(await js(`G.app.save.stars[0]===0&&document.body.innerText.includes('ยังไม่ถึงเป้า')&&!!document.querySelector('[data-go="play:0"]')`), 'คะแนนไม่ถึงเป้า ต้องเล่นด่านเดิม'); await shot('04-fail');
  const snaps = [[12, 20], [15, 30], [14, 31], [13, 28], [10, 22, 34]];
  for (let i = 0; i < 5; i++) {
    let score; for (let k = 0; k < 4; k++) { await js(`G.app.start(${i},${1234 + k * 77})`); if (!k) for (const s of snaps[i]) { await js(`bot(${s})`); await shot(`L${i + 1}-${s}s`); } score = await js('bot(999)'); if (await js(`G.app.save.stars[${i}]>=2`)) break; }
    ok(await js(`G.app.save.stars[${i}]>=2`), `ด่าน ${i + 1} ผ่านได้ (${score} คะแนน, ${await js(`G.app.save.stars[${i}]`)} ดาว)`);
  }
  await js('G.app.manual=false'); await wait(1900); await shot('05-result'); await click('[data-go="dress"]'); await shot('06-dress0');
  await js(`G.app.save.bad['tshirt:1']=true;G.app.save.bad['jeans:0']=true;G.app.go.dress()`);
  const wear = n => js(`(()=>{const b=[...document.querySelectorAll('.cloth')].find(b=>b.textContent.replace(/[\\u2060\\u200b]/g,'').trim()===${JSON.stringify(n)});if(!b)return false;b.click();return true})()`);
  await wear('เสื้อยืดขาว'); await click('#check'); ok(await js(`document.querySelector('.note').innerText.includes('ไม่ผ่าน')`), 'แต่งผิดระเบียบ ระบบอธิบาย'); await shot('07-dress-wrong');
  for (const n of ['เสื้อนิสิต', 'กางเกงสแล็ค', 'เข็มขัด', 'รองเท้าหนังหุ้มส้น', 'เข็มกลัดตรามหาลัย', 'เนคไท']) ok(await wear(n), 'ใส่ ' + n);
  await shot('08-dress-ok'); await click('#check'); await wait(700); ok(await js(`!!document.getElementById('card')`), 'หน้ารางวัล'); await shot('09-reward');
  await js('G.app.go.map()'); await wait(200); ok(await js(`document.querySelector('h2').textContent.startsWith('<b>เป๊ะ&')&&!document.querySelector('h2 b')`), 'ชื่อขึ้นหน้าเลือกด่าน ไม่กลายเป็น HTML');
  ok(await js(`(()=>{const n=G.app.save.name;G.app.save.name='';G.app.go.title();const r=!!document.querySelector('[data-go="name"]');G.app.save.name=n;G.app.go.map();return r})()`), 'ผู้เล่นเก่าที่ยังไม่มีชื่อ เล่นต่อแล้วถูกถามชื่อ'); await shot('10-map');
  // มือถือ
  await size(390, 844, true); await js('G.app.go.title()'); await wait(300); await shot('m1-title'); await js('G.app.go.name("f")'); await wait(200); await shot('m1b-name'); await js('G.app.go.brief(4)'); await wait(200); await shot('m2-brief');
  ok(await js('document.getElementById("screen").scrollWidth<=innerWidth'), 'มือถือไม่ล้นแนวนอน');
  await js('G.app.save.gender="f";G.app.start(3,99);bot(12)'); await shot('m3-play'); await js('G.app.run.jump();const q=G.app.run.items.find(e=>!e.good&&!e.gone&&e.t>13);bot(q.t-.02,0);bot(q.t+1.2,0)'); await shot('m4-hit');
  await js('G.app.go.dress()'); await wait(200); await shot('m5-dress'); await size(844, 390, true); await wait(200);await js('G.app.start(2,5);bot(9)'); await shot('m6-land'); await js('G.app.go.name("m")'); await shot('m8-land-name'); await js('G.app.go.brief(2)'); await shot('m7-land-brief');
  ok(await js(`(()=>{const r=document.querySelector('[data-go="play:2"]').getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0})()`),'จอแนวนอนเตี้ย ปุ่มเริ่มมองเห็นทันที');
  await js('G.app.manual=false;G.app.start(1,5)'); await wait(2800); await js('G.app.go.pause()'); await size(700,420,true); await wait(300);
  ok(await js(`(()=>{const c=document.getElementById('view'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)n+=d[i]>0;return n>d.length/4*.95&&G.app.run.t>.3})()`),'เล่นตามเวลาจริงได้ หยุดแล้วหมุนจอ ภาพไม่หาย');
  const ft=await js(`(()=>{G.app.manual=true;G.app.start(4,5);while(!document.getElementById('count').hidden)G.app.tick(.05);let w=0;for(const T of [11,23,34]){while(G.app.run.t<T){G.app.run.step(1/120)}const a=performance.now();for(let i=0;i<40;i++)G.app.scene.play(G.app.run,.001,false);w=Math.max(w,(performance.now()-a)/40)}return w})()`);ok(ft<12,'ด่าน 5 วาดเฟรมละ '+ft.toFixed(1)+' ms');
  ok(errs.length === 0, 'ไม่มี error ใน console ' + errs.join(' | '));
  if (out) { await js('G.app.manual=true'); await cmd('Runtime.evaluate', { expression: `document.body.innerHTML='<div style="background:#8ab;position:fixed;inset:0;display:flex;flex-wrap:wrap;gap:8px;align-content:start;overflow:auto"></div>';{const d=document.body.firstChild,p=(c,k)=>{c.style.cssText='flex:none;width:'+c.width*k+'px';d.append(c)};for(const k of ['shirt','slacks','skirt','belt','shoes','tie','tungting','pin'])p(G.art.item(k),4);G.art.gender='f';p(G.art.item('shoes'),4);for(const k of ['tshirt','jeans','flipflop'])for(const v of [0,1])p(G.art.item(k,v),4),p(G.art.item(k,v,true),4);for(const g of ['m','f'])for(const s of [0,1,2,3,4,5,6,7,'up','down','hurt'])p(G.art.runner(g,s),2.2);p(G.art.doll('f',G.art.fullOutfit('f')),3);p(G.art.doll('m',G.art.fullOutfit('m')),3);p(G.art.doll('f',{top:'tshirt:0',bottom:'jeans:0',shoes:'flipflop:0'},'sad'),3);p(G.art.obstacle({kind:'rack',type:'jeans'}),4);p(G.art.obstacle({kind:'pile',type:'flipflop'}),4)}` }); await size(1250, 860); await wait(200); await shot('sheet');
    await js(`(()=>{const d=document.body.firstChild,A=G.art;d.innerHTML='';const p=(b,t,v,x,n)=>{const c=A.canvas(38,36),g=c.getContext('2d');g.drawImage(A.bubble(b),1,1);g.drawImage(A.item(t,v,x),6,6);if(n)g.drawImage(A.tag(n),38-A.tag(n).width,27);c.style.cssText='flex:none;width:228px';d.append(c)};A.gender='m';for(const [t,n] of [['shirt',10],['slacks',10],['skirt',10],['belt',10],['shoes',10]])p('good',t,0,false,n);A.gender='f';for(const [t,n] of [['shoes',10],['tie',5],['tungting',5],['pin',5]])p('good',t,0,false,n);for(const t of ['tshirt','jeans','flipflop'])for(const v of [0,1])p(v?'plain':'bad',t,v,!v)})()`); await shot('items');
    await js(`(()=>{const d=document.body.firstChild,A=G.art,p=(c,k)=>{c.style.cssText='flex:none;image-rendering:pixelated;width:'+c.width*k+'px';d.append(c)};d.innerHTML='';for(const g of ['m','f'])for(const s of [0,1,2,3,4,5,6,7,'up','down','hurt'])p(A.runner(g,s),3.6)})()`); await shot('runners');
    await js(`(()=>{const d=document.body.firstChild,A=G.art,p=(c,k)=>{c.style.cssText='flex:none;image-rendering:pixelated;width:'+c.width*k+'px';d.append(c)};d.innerHTML='';for(const g of ['m','f']){p(A.doll(g,A.look(g),'own'),3);p(A.doll(g,A.fullOutfit(g),'happy'),3);p(A.doll(g,{},'smile'),3);p(A.doll(g,{top:'tshirt:0',bottom:'jeans:0',shoes:'flipflop:0'},'sad'),3);p(A.doll(g,{top:'tshirt:1',bottom:'jeans:1',shoes:'flipflop:1'},'sad'),3);p(A.doll(g,{bottom:A.fullOutfit(g).bottom}),3)}})()`); await shot('dolls'); }
} catch (e) { fails++; console.log('FAIL', e); } finally { br.kill(); await wait(500); try { rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); } catch { } }
console.log(fails ? `\n${fails} FAILED` : '\nผ่านทั้งหมด'); process.exit(fails ? 1 : 0);
