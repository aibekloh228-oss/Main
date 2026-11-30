// Раскладка по реальным длительностям озвучки: плотный темп без мёртвых пауз. Использование: node layout.mjs out/durations.json > out/events.json
import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
import { LINES, POPUPS, DAYS, MOOD } from './script.js';
export function layout(dur) {
  const L = []; let t = 0.25;
  LINES.forEach((l, i) => { if (i) t = L[i - 1].end + (l.who === 'narr' ? 0.12 : 0.22); L.push({ i, who: l.who, sub: l.sub, t, dur: dur[i], end: t + dur[i] }); });
  const T = i => L[i].t, E = i => L[i].end, duration = +(L[L.length - 1].end + 2.2).toFixed(2);
  return { duration, lines: L,
    popups: POPUPS.map(([i, o, d, icon, label, where]) => [T(i) + o, Math.min(T(i) + o + d, duration), icon, label, where]),
    days: DAYS.map(([i, day]) => [i === 0 ? 0 : T(i), day]),
    mood: Object.fromEntries(Object.entries(MOOD).map(([w, a]) => [w, a.map(([i, j, e]) => [T(i), j >= L.length ? duration : T(j), e])])) };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) process.stdout.write(JSON.stringify(layout(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')))));
