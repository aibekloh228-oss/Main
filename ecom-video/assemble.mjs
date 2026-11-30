// Сборка из сгенерированных сцен: node assemble.mjs [--scenes scenes] [--out out/final.mp4]
// Ожидает файлы scenes/s01.(mp4|mov|png|jpg|webp) … s12 (картинка → плавный наезд, видео → подгонка по длительности),
// затем собирает: склейка с fade 0.2 с, ч/б для вставки с деньгами, субтитры (ASS), музыка + озвучка (если есть out/music.wav, out/voice.wav).
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
import { CHUNKS, FPS, DURATION } from './script.js';
const args = process.argv.slice(2), arg = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const dir = arg('--scenes', 'scenes'), out = arg('--out', 'out/final.mp4'), tmp = 'out/tmp'; fs.mkdirSync(tmp, { recursive: true });
const sb = JSON.parse(fs.readFileSync('storyboard.json', 'utf8')).scenes;
const run = (cmd, a) => { const r = spawnSync(cmd, a, { encoding: 'utf8' }); if (r.status) { console.error(r.stderr); process.exit(1); } return r.stdout; };
const X = 0.2, VW = 1080, VH = 1920;
const find = id => ['mp4', 'mov', 'webm', 'png', 'jpg', 'jpeg', 'webp'].map(e => path.join(dir, `${id}.${e}`)).find(fs.existsSync);
const clips = sb.map((s, i) => {
  const f = find(s.id); if (!f) { console.error(`Нет файла для сцены ${s.id} в ${dir}/`); process.exit(1); }
  const d = s.t1 - s.t0 + (i < sb.length - 1 ? X : 0), o = `${tmp}/${s.id}.mp4`, isImg = /\.(png|jpe?g|webp)$/i.test(f);
  const fit = `scale=${VW * 1.5}:${VH * 1.5}:force_original_aspect_ratio=increase,crop=${VW * 1.5}:${VH * 1.5}`;
  const bw = s.bw ? ',hue=s=0,eq=contrast=1.25' : '';
  if (isImg) {
    const z = `zoompan=z='1+0.0009*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${VW}x${VH}:fps=${FPS}`;
    run('ffmpeg', ['-y', '-v', 'error', '-loop', '1', '-framerate', String(FPS), '-t', String(d), '-i', f, '-vf', `${fit},${z}${bw},format=yuv420p`, '-c:v', 'libx264', '-crf', '17', '-r', String(FPS), o]);
  } else {
    const dur = parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
    const slow = Math.min(2, Math.max(1, d / dur)); // видео короче сцены — замедляем (до 2×), остаток — стоп-кадр
    run('ffmpeg', ['-y', '-v', 'error', '-i', f, '-an', '-vf', `scale=${VW}:${VH}:force_original_aspect_ratio=increase,crop=${VW}:${VH},setpts=${slow}*PTS,fps=${FPS},tpad=stop_mode=clone:stop_duration=${d}${bw},format=yuv420p`, '-t', String(d), '-c:v', 'libx264', '-crf', '17', '-r', String(FPS), o]);
  }
  return o;
});
// склейка с xfade (переход стартует на границе сцены)
let chain = '', last = '[0:v]';
for (let i = 1; i < clips.length; i++) { const nx = `[v${i}]`; chain += `${last}[${i}:v]xfade=transition=fade:duration=${X}:offset=${sb[i - 1].t1.toFixed(3)}${nx};`; last = nx; }
const joined = `${tmp}/joined.mp4`;
run('ffmpeg', ['-y', '-v', 'error', ...clips.flatMap(c => ['-i', c]), '-filter_complex', chain.slice(0, -1), '-map', last, '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), joined]);
// субтитры ASS: по центру-низу, поп-анимация, акцентные цвета
const bgr = h => (h ? `&H${h.slice(5, 7)}${h.slice(3, 5)}${h.slice(1, 3)}&` : '&HFFFFFF&');
const ts = s => { const cs = Math.round(s * 100); return `${Math.floor(cs / 360000)}:${String(Math.floor(cs / 6000) % 60).padStart(2, '0')}:${String(Math.floor(cs / 100) % 60).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}`; };
let ass = `[Script Info]\nScriptType: v4.00+\nPlayResX: ${VW}\nPlayResY: ${VH}\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\nStyle: Main,Inter,96,&HFFFFFF&,&HFFFFFF&,&H000000&,&H80000000&,1,0,0,0,100,100,0,0,1,7,2,5,40,40,0,1\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n`;
for (const c of CHUNKS) ass += `Dialogue: 0,${ts(c.t)},${ts(Math.min(c.end, c.t + 1.3))},Main,,0,0,0,,{\\an5\\pos(540,1330)\\c${bgr(c.accent)}\\fscx120\\fscy120\\t(0,120,\\fscx100\\fscy100)}${c.text}\n`;
ass += `Dialogue: 1,${ts(41.4)},${ts(44.8)},Main,,0,0,0,,{\\an5\\pos(540,700)\\c&H4AD2FF&\\fs120\\fad(300,300)}КАЧЕСТВО\\N{\\fs56\\c&HFFFFFF&}→ ДОВЕРИЕ → МАСШТАБ\n`;
fs.writeFileSync('out/subs.ass', ass);
// звук
const hasM = fs.existsSync('out/music.wav'), hasV = fs.existsSync('out/voice.wav');
let aIn = [], aF = '', aMap = [];
if (hasM && hasV) { aIn = ['-i', 'out/music.wav', '-i', 'out/voice.wav']; aF = ';[1:a]asplit=2[mu][mk0];[2:a]asplit=2[vo][vk];[mu][vk]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=350[md];[md][vo]amix=inputs=2:normalize=0:weights=1 1.2,alimiter=limit=0.95[aout]'.replace('[1:a]asplit=2[mu][mk0];', '[1:a]anull[mu];'); aMap = ['-map', '[aout]']; }
else if (hasM) { aIn = ['-i', 'out/music.wav']; aMap = ['-map', '1:a']; }
run('ffmpeg', ['-y', '-v', 'error', '-i', joined, ...aIn, '-filter_complex', `[0:v]ass=out/subs.ass[vout]${aF}`, '-map', '[vout]', ...aMap, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', String(DURATION), '-movflags', '+faststart', out]);
console.log('Готово:', out);
