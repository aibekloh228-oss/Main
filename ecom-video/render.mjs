// node render.mjs [--frames] [--out out/candles.mp4]
// --frames: контрольные кадры в out/preview/. Музыка: music.py → out/music.wav. Озвучка (опц.): voiceover.py → out/voice.wav.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { startServer } from './server.mjs';
import { W, H, FPS, DURATION, srt } from './script.js';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(path.join(process.env.PLAYWRIGHT_DIR || '/opt/node-tools/node_modules', 'playwright'))); }
const args = process.argv.slice(2), framesOnly = args.includes('--frames');
const oi = args.indexOf('--out'), out = oi >= 0 ? args[oi + 1] : 'out/candles.mp4';
fs.mkdirSync('out', { recursive: true }); fs.writeFileSync('out/subtitles.srt', srt());
const server = await startServer(0);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.goto(`http://localhost:${server.address().port}/?render=1`);
await page.waitForFunction(() => typeof window.renderFrame === 'function'); await page.evaluate(() => document.fonts.ready);
const grab = t => page.evaluate(t => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93).slice(23); }, t);
if (framesOnly) {
  fs.mkdirSync('out/preview', { recursive: true });
  for (const t of [1, 4, 6, 8, 11, 15, 18, 21, 23, 27, 31, 34, 36, 39, 42, 44]) fs.writeFileSync(`out/preview/t${String(t).padStart(2, '0')}.jpg`, Buffer.from(await grab(t), 'base64'));
  console.log('Кадры: out/preview/'); await browser.close(); server.close(); process.exit(0);
}
if (!fs.existsSync('out/music.wav')) spawnSync('python3', ['music.py', 'out/music.wav'], { stdio: 'inherit' });
let audio = 'out/music.wav';
if (!args.includes('--no-voice') && fs.existsSync('out/voice.wav')) {
  audio = 'out/mix.wav';
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', 'out/music.wav', '-i', 'out/voice.wav', '-filter_complex',
    '[1:a]asplit=2[v][vk];[0:a][vk]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=350[m];[m][v]amix=inputs=2:normalize=0:weights=1 1.2,alimiter=limit=0.95', audio], { stdio: 'inherit' });
}
const total = Math.round(DURATION * FPS);
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', audio,
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let i = 0; i < total; i++) {
  const buf = Buffer.from(await grab(i / FPS), 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 90 === 0) console.log(`кадр ${i}/${total}`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close(); server.close(); console.log('Готово:', out);
