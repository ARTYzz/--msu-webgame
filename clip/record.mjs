/* node --experimental-websocket clip/record.mjs dry|full <โฟลเดอร์ชั่วคราว> [เบราว์เซอร์พร้อมกัน] — ไม่เปิดหน้าต่าง */
import { spawn, execFileSync } from 'node:child_process'; import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const SHORT = !!process.env.SHORT, [VW, VH, DSF, OW, OH, NAME] = SHORT ? [432, 768, 2.5, 1080, 1920, 'short-tiktok'] : [1280, 720, 1.5, 1920, 1080, 'gameplay'];
const [mode, tmp, nw = '8'] = process.argv.slice(2), N = +nw; mkdirSync(tmp, { recursive: true }); const wait = ms => new Promise(r => setTimeout(r, ms));
const exe = [process.env.BROWSER_EXE, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => p && existsSync(p));
async function open(k) {
  const prof = mkdtempSync(join(tmpdir(), 'clip-')); const br = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--mute-audio', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  let tab; for (let i = 0; i < 80 && !tab; i++) { await wait(250); try { const port = readFileSync(join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch { } }
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const pend = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { pend[d.id](d); delete pend[d.id]; } };
  const cmd = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const js = async e => { const r = await cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result.result.value; };
  await cmd('Page.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: VW, height: VH, deviceScaleFactor: DSF, mobile: SHORT }); await cmd('Page.navigate', { url: pathToFileURL(resolve('index.html')).href }); await wait(1000);
  await js(`document.fonts.load('700 40px "Chakra Petch"','แต่งA').then(()=>document.fonts.ready).then(()=>1)`); await wait(500); await js(readFileSync('clip/human.js', 'utf8')); if (SHORT) { await js(readFileSync('clip/windows.js', 'utf8')); await js(readFileSync('clip/short.js', 'utf8')); } await js(readFileSync('clip/director.js', 'utf8'));
  return { cmd, js, close: async () => { br.kill(); await wait(400); try { rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); } catch { } } };
}
const shot = b => b.cmd('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true }).then(r => Buffer.from(r.result.data, 'base64'));
if (mode === 'dry') {
  const b = await open(0); try {
    let f = 0; const at = (process.env.SHOTS || '').split(',').filter(Boolean).map(s => +s * 60);
    for (;;) { const nx = at.find(a => a > f), r = await b.js(`G.clipStep(${Math.min(600, nx ? nx - f : 600)})`); if (r < 0) { f = -r - 1; break; } f = r; if (process.env.V) console.log(f, Date.now() % 1e6); if (at.includes(f)) { await b.js('G.clipReady().then(()=>1)'); writeFileSync(join(tmp, `s${f / 60}.jpg`), await shot(b)); } }
    const log = await b.js('G.clipLogS||G.clipLog'); console.log('วินาที', (f / 60).toFixed(1)); log.forEach(l => console.log(l[0].toFixed(1), l[1]));
    const [len, pk] = await b.js(`G.clipAudio(${f / 60})`); const parts = []; for (let a = 0; a < len; a += 3e6) parts.push(Buffer.from(await b.js(`G.clipChunk(${a},3000000)`), 'base64')); writeFileSync(join(tmp, 'audio.pcm'), Buffer.concat(parts)); console.log('เสียง', len, 'peak', pk.toFixed(2)); writeFileSync(join(tmp, 'meta.json'), JSON.stringify({ frames: f, log }));
  } finally { await b.close(); }
} else {
  const { frames } = JSON.parse(readFileSync(join(tmp, 'meta.json'))), t0 = Date.now();
  await Promise.all(Array.from({ length: N }, async (_, k) => {
    const a = Math.floor(frames * k / N), z = Math.floor(frames * (k + 1) / N), b = await open(k); try {
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '60', '-i', '-', '-vf', `scale=${OW}:${OH}:out_color_matrix=bt709:out_range=tv,format=yuv420p`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-threads', '2', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', join(tmp, `part${k}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = 0; f < a;) f = await b.js(`G.clipStep(${Math.min(300, a - f)})`);
      for (let f = a; f < z; f++) { await b.js('G.clipStep(1);G.app.mode==="play"&&G.app.run.t>1&&!G.shortStory?1:G.clipReady().then(()=>1)'); if (!ff.stdin.write(await shot(b))) await new Promise(r => ff.stdin.once('drain', r)); if ((f - a) % 600 === 0) console.log(`#${k} ${f - a}/${z - a} ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
      ff.stdin.end(); await new Promise(r => ff.on('close', r));
    } finally { await b.close(); }
  }));
  writeFileSync(join(tmp, 'list.txt'), Array.from({ length: N }, (_, k) => `file 'part${k}.mp4'`).join('\n'));
  const T = frames / 60; execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(tmp, 'list.txt'), '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', join(tmp, 'audio.pcm'), '-c:v', 'copy', '-af', `loudnorm=I=-16:TP=-1.5,afade=t=out:st=${T - 1.5}:d=1.5,aresample=48000`, '-c:a', 'aac', '-b:a', '160k', '-ac', '2', '-t', String(T), '-movflags', '+faststart', `clip/${NAME}.mp4`]); console.log('เสร็จ', ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
process.exit(0);
