#!/usr/bin/env node
// cards.html -> wrapped.mp4 (1080 x 1920, 30 fps, with music). 29.6 s for the nine cards, up to 53 s for a set of your own. Needs Node 22+, ffmpeg and Chrome, Edge or Chromium.
//   node video.mjs --dir wrapped --music drill            a built-in style: drill, trap, lofi, dance, piano, none
//   node video.mjs --dir wrapped --music song.mp3 --from 45   your own file, starting at 0:45
import { spawn, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { makeAudio, STYLES } from './music.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1] };
const die = m => { console.error(m); process.exit(1) };
if (+process.versions.node.split('.')[0] < 22) die(`Node 22 or newer is needed, this is ${process.version}.`);
if (spawnSync('ffmpeg', ['-version']).status !== 0) die('ffmpeg is missing. Mac: brew install ffmpeg. Windows: winget install ffmpeg. Linux: apt install ffmpeg.');
const dir = path.resolve(arg('dir', 'wrapped')), music = arg('music', 'drill'), from = +arg('from', 0), blur = Math.max(1, +arg('blur', 6)), key = +arg('key', 0), stills = arg('stills'), FPS = 30;
const own = music !== 'none' && !STYLES[music]; if (own && !fs.existsSync(music)) die(`"${music}" is neither a file nor a built-in style (${Object.keys(STYLES).join(', ')}, none).`);
if (own && spawnSync('ffmpeg', ['-v', 'error', '-ss', String(from), '-t', '1', '-i', music, '-map', '0:a:0', '-f', 'null', '-']).status !== 0) die(`Cannot read sound from "${music}".`);
const cards = path.join(dir, 'cards.html'); if (!fs.existsSync(cards)) die(`${cards} not found. Run render.py first.`);
const exe = [...['Google Chrome', 'Chromium', 'Microsoft Edge', 'Brave Browser'].map(n => `/Applications/${n}.app/Contents/MacOS/${n}`), ...['PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'].filter(k => process.env[k]).flatMap(k => ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe'].map(p => path.join(process.env[k], p))),
  ...(process.env.PATH || '').split(path.delimiter).flatMap(p => ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].map(n => path.join(p, n)))].find(p => fs.existsSync(p)); if (!exe) die('No Chrome, Edge or Chromium found.');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wrapped-video-')), page = path.join(tmp, 'video.html'), kids = new Set();
const html = fs.readFileSync(cards, 'utf8'), js = ['anim.js', ...(html.includes('<body data-cards=') ? ['film.js'] : [])]; // film.js: only for a set that is not the usual nine
fs.writeFileSync(page, html.replace('</body>', () => js.map(f => `<script>${fs.readFileSync(path.join(here, f), 'utf8')}</script>`).join('') + '</body>'));
const clean = () => { for (const k of kids) try { k.kill('SIGKILL') } catch {} try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 8, retryDelay: 200 }) } catch {} };
process.on('exit', clean); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1)); process.on('unhandledRejection', e => die(e.stack || e));

async function open(n) {
  const ch = spawn(exe, ['--headless=new', '--user-data-dir=' + path.join(tmp, 'p' + n), '--no-first-run', '--hide-scrollbars', '--disable-gpu', '--remote-debugging-port=0', '--window-size=1080,1920', '--force-device-scale-factor=1', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] }); kids.add(ch);
  const url = await new Promise((r, j) => { let s = ''; ch.stderr.on('data', d => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) r(m[0]) }); setTimeout(() => j(new Error('The browser did not start.')), 30000).unref() });
  const tab = (await (await fetch(`http://127.0.0.1:${new URL(url).port}/json`)).json()).find(x => x.type === 'page'), ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const wait = new Map(); ws.onmessage = e => { const d = JSON.parse(e.data); if (wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id) } };
  const send = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })) });
  const run = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'page error'); return r.result.result.value };
  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false }); await send('Page.enable'); await send('Page.navigate', { url: pathToFileURL(page).href });
  for (let i = 0; i < 100 && !(await run('!!window.ready&&document.readyState==="complete"').catch(() => 0)); i++) await new Promise(r => setTimeout(r, 200));
  await run('window.ready'); return { run, shot: async t => { await run(`render(${t})`); return Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 95 })).result.data, 'base64') }, close: () => { ws.close(); ch.kill('SIGKILL'); kids.delete(ch) } };
}
const ff = (a, pipe) => { const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: [pipe ? 'pipe' : 'ignore', 'inherit', 'inherit'] }); p.done = new Promise((r, j) => p.on('close', c => c ? j(new Error('ffmpeg failed')) : r())); return p };

const first = await open(0);
if (stills) { for (const t of stills.split(',')) fs.writeFileSync(path.join(dir, `still-${t}.jpg`), await first.shot(+t)); first.close(); process.exit(0) }
const LEN = await first.run('window.FILM?FILM.total:29.6'), TOTAL = Math.round(LEN * FPS), wav = path.join(tmp, 'a.wav'); makeAudio(wav, await first.run('EV()'), { style: own || music === 'none' ? 'drill' : music, key, effectsOnly: own || music === 'none' });
const W = Math.max(1, Math.min(3, Math.floor(os.cpus().length / 3))), tabs = [first, ...await Promise.all(Array.from({ length: W - 1 }, (_, i) => open(i + 1)))], start = Date.now(); let done = 0;
await Promise.all(tabs.map(async (tab, i) => {
  const a = Math.round(TOTAL * i / W), b = Math.round(TOTAL * (i + 1) / W), mix = blur > 1 ? `tmix=frames=${blur},select='eq(mod(n\\,${blur})\\,${blur - 1})',setpts=N/${FPS}/TB,` : '';
  const p = ff(['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS * blur), '-i', '-', '-vf', mix + 'scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-r', String(FPS), '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', path.join(tmp, `v${i}.mp4`)], true);
  for (let f = a; f < b; f++) { for (let k = 0; k < blur; k++) if (!p.stdin.write(await tab.shot(f / FPS + k / (FPS * 2 * blur)))) await new Promise(r => p.stdin.once('drain', r)); if (++done % 90 === 0) console.log(`${Math.round(done / TOTAL * 100)}%  ${Math.round((Date.now() - start) / 1000)} s`) }
  p.stdin.end(); await p.done; tab.close() }));
fs.writeFileSync(path.join(tmp, 'l.txt'), tabs.map((_, i) => `file 'v${i}.mp4'\n`).join(''));
const out = path.join(dir, 'wrapped.mp4'), tail = 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000';
await ff(['-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'l.txt'), '-i', wav, ...(own ? ['-ss', String(from), '-i', music] : []),
  ...(own ? ['-filter_complex', `[2:a]aresample=48000,loudnorm=I=-15:TP=-2,aresample=48000,apad,atrim=0:${LEN},afade=t=in:d=0.05,afade=t=out:st=${+(LEN - 1.4).toFixed(3)}:d=1.4[m];[1:a]volume=0.35[s];[m][s]amix=inputs=2:normalize=0,${tail}[a]`, '-map', '0:v', '-map', '[a]'] : ['-af', tail]), '-c:v', 'copy', '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1', '-c:a', 'aac', '-b:a', '192k', '-t', String(LEN), '-movflags', '+faststart', out]).done;
console.log(`Video saved: ${out}`); process.exit(0);
