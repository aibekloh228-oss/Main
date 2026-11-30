// node render.mjs [--frames] [--out out/duel.mp4]
// --frames: контрольные кадры в out/preview/. Музыка: music.py → out/music.wav. Озвучка (опц.): voiceover.py → out/voice.wav.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { startServer } from './server.mjs';
import { W, H, FPS } from './script.js';
const DURATION = JSON.parse(fs.readFileSync('out/events.json', 'utf8')).duration;
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(path.join(process.env.PLAYWRIGHT_DIR || '/opt/node-tools/node_modules', 'playwright'))); }
const args = process.argv.slice(2), framesOnly = args.includes('--frames');
const oi = args.indexOf('--out'), out = oi >= 0 ? args[oi + 1] : 'out/duel.mp4';
fs.mkdirSync('out', { recursive: true }); 
const server = await startServer(0);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.goto(`http://localhost:${server.address().port}/?render=1`);
await page.waitForFunction(() => typeof window.renderFrame === 'function'); await page.evaluate(() => document.fonts.ready);
const grab = t => page.evaluate(t => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93).slice(23); }, t);
if (framesOnly) {
  fs.mkdirSync('out/preview', { recursive: true });
  for (const t of [1, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60]) fs.writeFileSync(`out/preview/t${String(t).padStart(2, '0')}.jpg`, Buffer.from(await grab(t), 'base64'));
  console.log('Кадры: out/preview/'); await browser.close(); server.close(); process.exit(0);
}
const audio = fs.existsSync('out/mix.wav') ? 'out/mix.wav' : (fs.existsSync('out/voice.wav') ? 'out/voice.wav' : null);
const total = Math.round(DURATION * FPS);
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...(audio ? ['-i', audio] : []),
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), ...(audio ? ['-c:a', 'aac', '-b:a', '192k', '-shortest'] : ['-an']), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let i = 0; i < total; i++) {
  const buf = Buffer.from(await grab(i / FPS), 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 90 === 0) console.log(`кадр ${i}/${total}`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close(); server.close(); console.log('Готово:', out);
