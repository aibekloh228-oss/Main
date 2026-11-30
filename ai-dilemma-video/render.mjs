// Рендер: node render.mjs [--frames] [--fps 30] [--out out/last-cylinder.mp4]
// --frames: только PNG-кадры для проверки (out/preview/*.png), без видео.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { startServer } from './server.mjs';
import { W, H, FPS, DURATION, srt } from './script.js';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(path.join(process.env.PLAYWRIGHT_DIR || '/opt/node-tools/node_modules', 'playwright'))); }

const args = process.argv.slice(2);
const framesOnly = args.includes('--frames');
const outIdx = args.indexOf('--out');
const out = outIdx >= 0 ? args[outIdx + 1] : 'out/last-cylinder.mp4';
fs.mkdirSync('out', { recursive: true }); fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync('out/subtitles.srt', srt());

const server = await startServer(0);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.goto(`http://localhost:${server.address().port}/?render=1`);
await page.waitForFunction(() => typeof window.renderFrame === 'function');
await page.evaluate(() => document.fonts.ready);
const grab = t => page.evaluate(t => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93).slice(23); }, t);

if (framesOnly) {
  fs.mkdirSync('out/preview', { recursive: true });
  for (const t of [1, 5, 7, 10, 13, 17, 20, 24, 27, 30, 33, 37, 39, 41, 43, 45, 47, 50, 53, 55]) {
    fs.writeFileSync(`out/preview/t${String(t).padStart(2, '0')}.jpg`, Buffer.from(await grab(t), 'base64'));
  }
  console.log('Кадры: out/preview/'); await browser.close(); server.close(); process.exit(0);
}

// 1) звуковая подложка (тревога, гул, сердцебиение, всплеск) — озвучку добавьте поверх
const audio = 'out/bed.wav';
spawnSync('ffmpeg', ['-y', '-v', 'error',
  '-f', 'lavfi', '-i', `anoisesrc=d=${DURATION}:c=brown:a=0.6:r=44100`,
  '-f', 'lavfi', '-i', `aevalsrc='0.22*sin(2*PI*880*t)*lt(mod(t,1),0.14)*lt(t,8)+0.5*sin(2*PI*50*t)*exp(-9*mod(t,0.9))*gt(t,8)*lt(t,44)+0.35*sin(2*PI*392*t)*exp(-2*(t-44.2))*gt(t,44.2)':d=${DURATION}:s=44100`,
  '-filter_complex', `[0]lowpass=f=260,volume=.55[a];[1]volume=1[b];[a][b]amix=inputs=2:normalize=0,afade=t=in:d=0.5,afade=t=out:st=${DURATION - 1.5}:d=1.5`,
  '-ac', '2', audio], { stdio: 'inherit' });

// 1b) музыка (python3 music.py out/music.wav) поверх подложки
let audioFinal = audio;
if (!fs.existsSync('out/music.wav')) spawnSync('python3', ['music.py', 'out/music.wav'], { stdio: 'inherit' });
if (fs.existsSync('out/music.wav')) {
  audioFinal = 'out/mix.wav';
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', 'out/music.wav', '-i', audio, '-filter_complex',
    '[1]volume=0.3[b];[0][b]amix=inputs=2:normalize=0,alimiter=limit=0.95', audioFinal], { stdio: 'inherit' });
}

// 2) кадры → ffmpeg
const total = Math.round(DURATION * FPS);
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
  '-i', audioFinal, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS),
  '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let i = 0; i < total; i++) {
  const buf = Buffer.from(await grab(i / FPS), 'base64');
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 90 === 0) console.log(`кадр ${i}/${total}`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r));
await browser.close(); server.close(); console.log('Готово:', out);
