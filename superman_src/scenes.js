// ===== Superman vs SCP-096 =====
const FLOOR = 1560;
function shake(t, a) { return a ? `translate(${Math.sin(t * 63) * a} ${Math.cos(t * 51) * a})` : ''; }
function screamFx(cx, cy, t, k = 1) { let s = `<circle cx="${cx}" cy="${cy}" r="380" fill="url(#redglow)" opacity="${0.8 * k}"/>`; for (let i = 0; i < 3; i++) { const p = (t * 1.6 + i / 3) % 1; s += `<circle cx="${cx}" cy="${cy}" r="${60 + p * 520}" fill="none" stroke="#ff3a3a" stroke-width="${10 * (1 - p)}" opacity="${(1 - p) * k}"/>`; } return s; }
function cube(o = {}) { let s = room({ dark: o.dark || 0 }); s += R(140, 620, 800, 940, 'none', 0, 'stroke="#5a5b62" stroke-width="10"') + T(190, 690, 'КУБ 5×5×5 М · ГЛУБОКО ПОД ЗЕМЛЁЙ', 30, '#8a8b92', 900, 'start'); return s; }
function streak(x1, y1, x2, y2, col = '#ff3a2a') { return L(`M${x1} ${y1} L${x2} ${y2}`, 40, col, 'opacity="0.25"') + L(`M${x1} ${y1 + 30} L${x2} ${y2 + 30}`, 14, '#ffc83d', 'opacity="0.5"'); }
function boom(x, y, r, k) { let s = `<circle cx="${x}" cy="${y}" r="${r * k}" fill="url(#white)" opacity="${1 - k}"/>`; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += L(`M${x + Math.cos(a) * r * 0.3 * k} ${y + Math.sin(a) * r * 0.3 * k} L${x + Math.cos(a) * r * k} ${y + Math.sin(a) * r * k}`, 10, '#ffc83d', `opacity="${1 - k}"`); } return s; }

const SC = {
  intro(c) { return room() + hero(320, FLOOR, 0.95, { pose: 'arms_cross' }, c.t) + scp096(780, FLOOR, 0.9, { arms: 'down' }, c.t) + T(540, 1060, 'VS', 130, '#ffc83d', 900, 'middle', `opacity="${clamp(c.lt * 2)}" stroke="${OL}" stroke-width="10" paint-order="stroke"`); },
  lab(c) { return room() + foundationLogo(540, 560, 140, clamp(c.lt * 2)) + T(540, 790, 'ФОНД SCP · ОТДЕЛ АНОМАЛИЙ', 34, '#8a8b92', 800) + monitor(330, 1010, 0.9, c.t) + monitor(750, 1010, 0.9, c.t + 1, '#4aff8a') + sciTable(540, FLOOR) + human(380, FLOOR, 0.62, { coatType: 'lab', glasses: true, clip: true }) + human(700, FLOOR, 0.62, { coatType: 'lab', hair: '#8a5a32', flip: true }); },
  rules(c) { const k = clamp(c.lt / 0.6); return room() + g(`translate(540 ${lerp(1300, 950, easeOut(k))}) rotate(-3)`, R(-330, -420, 660, 840, '#f4efe2', 16, `stroke="${OL}" stroke-width="8"`) + R(-120, -460, 240, 70, '#a8a8b0', 10, `stroke="${OL}" stroke-width="6"`) + T(0, -300, 'ПРАВИЛА', 70, '#16171b', 900) + T(-270, -160, 'SCP-096', 52, '#e0322f', 900, 'start') + T(-270, -90, 'увидел лицо → цель', 40, '#16171b', 700, 'start') + T(-270, -20, 'найдёт где угодно', 40, '#16171b', 700, 'start') + T(-270, 50, 'не останавливается', 40, '#16171b', 700, 'start')); },
  rule096(c) { const k = clamp(c.lt / 1.2); const red = c.lt > 1.6;
    return room() + g('translate(300 950) rotate(-6)', R(-150, -180, 300, 340, '#f4efe2', 10, `stroke="${OL}" stroke-width="8"`) + R(-120, -150, 240, 220, '#2a2a30') + pixelFace(0, -40, 150) + T(0, 130, 'SCP-096', 40, '#16171b', 900)) +
      L(`M480 950 L${lerp(480, 640, k)} 950`, 14, '#ffc83d') + (k > 0.9 ? P('M630 920 L680 950 L630 980Z', '#ffc83d', 0) : '') +
      g('translate(800 1000)', `<circle cy="-120" r="60" fill="#f0c29f" stroke="${OL}" stroke-width="6"/>` + P('M-90 60 Q-90 -40 0 -40 Q90 -40 90 60Z', '#8a8b92', 6) + (red ? `<circle cy="-30" r="${150 + 10 * Math.sin(c.t * 8)}" fill="none" stroke="#e0322f" stroke-width="12"/>` + L('M-200 -30 L-120 -30 M120 -30 L200 -30 M0 -230 L0 -170 M0 110 L0 170', 10, '#e0322f') : '')); },
  run096(c) { const x = lerp(-150, 1250, c.k); const br = c.k > 0.35;
    return room({ scroll: -c.t * 900 }) + (br ? '' : R(560, 600, 90, 960, '#6a6c74', 0, `stroke="${OL}" stroke-width="8"`)) + (br ? [0, 1, 2, 3, 4, 5].map(i => R(560 + (i % 2) * 60 + (c.k - 0.35) * 900 * (0.5 + hash(i)), 700 + i * 140 - (c.k - 0.35) * 300 * hash(i + 3), 70, 90, '#6a6c74', 0, `stroke="${OL}" stroke-width="6" transform="rotate(${i * 30 + c.t * 200} ${600 + i * 10} ${720 + i * 140})"`)).join('') : '') +
      P('M650 1560 L900 980 L1150 1560Z', '#4a4c56', 6) + P('M840 1120 L900 980 L960 1120 L920 1100 L900 1130 L870 1100Z', '#e8eef4', 5) + scp096(x, FLOOR, 0.85, { arms: 'run', walk: c.t * 14, lean: 14, mouth: 0.6 }, c.t); },
  nosurvive(c) { let s = room(); for (let i = 0; i < 9; i++) { const k = clamp((c.lt - i * 0.12) / 0.3); const x = 200 + (i % 3) * 340, y = 620 + Math.floor(i / 3) * 300;
      s += g(`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`, `<g opacity="${k}">` + R(-120, -120, 240, 240, '#16171b', 14, 'stroke="#3a3b42" stroke-width="4"') + `<circle cy="-30" r="44" fill="#8a8b92"/>` + P('M-70 90 Q-70 20 0 20 Q70 20 70 90Z', '#8a8b92', 0) + L('M-110 -110 L110 110 M110 -110 L-110 110', 14, '#e0322f') + `</g>`); }
    return s; },
  sm_intro(c) { const fy = FLOOR - 200 - Math.sin(c.t * 2) * 30; return room() + `<circle cx="540" cy="900" r="600" fill="url(#white)" opacity="0.08"/>` + hero(540, fy, 1.05, { pose: 'arms_cross' }, c.t) + bar(140, 400, 800, 'СИЛА', 100, c.lt) + bar(140, 520, 800, 'СКОРОСТЬ', 100, c.lt - 0.2, '#4ab0ff') + bar(140, 640, 800, 'НЕУЯЗВИМОСТЬ', 100, c.lt - 0.4, '#4aff8a'); },
  sm_powers(c) { const n = Math.min(2, Math.floor(c.lt / (c.dur / 3)));
    let s = space(c.t) + city(1700, c.t, '#141620');
    if (n === 0) s += hero(lerp(-200, 1200, c.k * 3 % 1), 900, 0.9, { pose: 'fly', rot: 90 }, c.t) + streak(0, 860, 900, 860, '#4ab0ff');
    if (n === 1) s += hero(540, 1450, 1, { pose: 'stand' }, c.t) + R(140, 500, 800, 420, '#2a2b31', 0, `stroke="${OL}" stroke-width="8" opacity="0.5"`) + scp096(540, 900, 0.42, { arms: 'down' }, c.t).replace(/#ece6dc/g, '#4ab0ff') + L('M510 900 L540 700 M570 900 L540 700', 8, '#4ab0ff', 'opacity="0.5"');
    if (n === 2) s += boom(540, 900, 700, (c.lt % 1.2) / 1.2) + hero(540, 1450, 1, { pose: 'arms_cross' }, c.t);
    return s; },
  photo(c) { return room() + sciTable(620, FLOOR) + hero(260, FLOOR, 0.9, { pose: 'stand', mouth: 'o' }, c.t) + human(860, FLOOR, 0.62, { coatType: 'lab', glasses: true, flip: true, arm: [8, -120] }) + g(`translate(${lerp(760, 560, easeOut(clamp(c.lt)))} 900) rotate(-8)`, R(-110, -130, 220, 250, '#f4efe2', 8, `stroke="${OL}" stroke-width="7"`) + R(-90, -110, 180, 160, '#2a2a30') + pixelFace(0, -30, 110) + T(0, 95, 'SCP-096', 30, '#16171b', 900)); },
  wait(c) { const n = c.lt < 1 ? 1 : 2; return cube() + scp096(540, FLOOR, 0.82, { arms: 'cover', tremble: 3 + n * 3 }, c.t) + g('translate(540 450)', `<circle r="110" fill="#16171b" stroke="#e0322f" stroke-width="10"/>` + T(0, 34, String(n), 110, '#fff', 900)); },
  scream(c) { return g(shake(c.t, 12), cube() + screamFx(540, 850, c.t) + scp096(540, FLOOR, 0.82, { arms: 'up', mouth: 1, tremble: 4 }, c.t)); },
  door(c) { const k = clamp(c.lt / 0.5); return g(shake(c.t, c.lt < 0.8 ? 14 : 0), cube() + g(`translate(${lerp(540, 1500, easeOut(k))} ${FLOOR - lerp(0, 600, easeOut(k))}) rotate(${k * 160})`, steelDoor(0, 0, 1, 0)) + scp096(lerp(400, 620, k), FLOOR, 0.82, { arms: 'run', walk: c.t * 12, lean: 12, mouth: 1 }, c.t) + boom(700, 1200, 500, clamp(c.lt / 0.8))); },
  waits(c) { const dust = (c.t * 200) % 1080; return room() + hero(700, FLOOR, 1, { pose: 'arms_cross' }, c.t) + L(`M${dust - 300} 900 L${dust} 900 M${dust - 500} 1100 L${dust - 200} 1100`, 6, '#8a8b92', 'opacity="0.5"') + scp096(lerp(-100, 200, c.k), FLOOR, 0.82, { arms: 'run', walk: c.t * 14, lean: 14, mouth: 1 }, c.t); },
  punch(c) { const hit = c.lt > 0.35; const fk = clamp((c.lt - 0.35) / 1.4);
    if (!hit) return room() + hero(560, FLOOR, 1, { pose: 'punch' }, c.t) + scp096(340, FLOOR, 0.82, { arms: 'run', walk: c.t * 14, lean: 14, mouth: 1 }, c.t);
    return g(shake(c.t, fk < 0.3 ? 18 : 0), R(0, 0, W, H, '#7ab0e8') + city(1750, c.t, '#3a4a6a') + city(1900, c.t + 2, '#22324a') + streak(540, 1100, lerp(540, 1300, fk), lerp(1100, 500, fk), '#ffffff') +
      scp096(lerp(540, 1250, fk), lerp(1300, 600, fk), 0.5, { arms: 'up', mouth: 0.8 }, c.t).replace('rotate(0)', `rotate(${fk * 720})`) + T(540, 520, 'БАМ!', 160, '#ffc83d', 900, 'middle', `opacity="${1 - fk}" stroke="${OL}" stroke-width="12" paint-order="stroke"`) + hud('ДИСТАНЦИЯ', Math.round(fk * 340) + ' КМ')); },
  getup(c) { const up = clamp(c.lt / 0.8); return room() + `<circle cx="540" cy="${FLOOR}" r="300" fill="#141418"/>` + scp096(540, FLOOR + lerp(300, 0, easeOut(up)), 0.82, { arms: up < 1 ? 'up' : 'down', walk: up >= 1 ? c.t * 6 : 0, mouth: 0.2 }, c.t) + bar(140, 440, 800, 'SCP-096 · ЗДОРОВЬЕ', 100, 1, '#4aff8a'); },
  heat(c) { return room() + hero(260, FLOOR, 0.95, { pose: 'heat' }, c.t) + heatBeam(250, FLOOR - 0.95 * 580, 800, 900, c.t) + heatBeam(300, FLOOR - 0.95 * 580, 800, 960, c.t + 1) + scp096(800, FLOOR, 0.82, { arms: 'down', walk: c.t * 6, mouth: 0.6 }, c.t) + fire(800, 1100, 1.4, c.t); },
  burn(c) { const x = lerp(900, 560, c.k); return room({ dark: 0.3 }) + `<circle cx="${x}" cy="1100" r="500" fill="url(#lamp)" opacity="0.4"/>` + scp096(x, FLOOR, 0.86, { arms: 'reach', walk: c.t * 6, mouth: 0.5 }, c.t).replace(/#ece6dc/g, '#3a2a26') + fire(x, FLOOR - 100, 2.2, c.t) + fire(x, FLOOR - 600, 1.6, c.t + 2) + hero(140, FLOOR, 0.8, { pose: 'stand', mouth: 'o' }, c.t); },
  throw(c) { const k = clamp(c.lt / c.dur); return space(c.t) + earth(540, 2200, 900) + sun(1000, 200, 120, c.t) + hero(lerp(420, 520, k), lerp(1100, 1000, k), 0.75, { pose: 'throw' }, c.t) + scp096(lerp(500, 980, ease(k)), lerp(900, 220, ease(k)), lerp(0.5, 0.08, k), { arms: 'up', mouth: 0.8 }, c.t); },
  timer(c) { const v = Math.max(0, 8 * 60 - Math.floor(c.lt / c.dur * 480)); const mm = String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0');
    return space(c.t) + sun(540, 700, 180, c.t) + g('translate(540 1150)', R(-280, -100, 560, 200, '#16171b', 24, 'stroke="#3a3b42" stroke-width="5"') + T(0, 40, mm, 120, '#ffc83d', 900)) + hero(540, 1700, 0.45, { pose: 'stand' }, c.t); },
  sunscream(c) { return g(shake(c.t, 6), space(c.t) + sun(540, 760, 200, c.t) + screamFx(540, 760, c.t) + monitor(540, 1300, 1.4, c.t * 3, '#ff4a3f')); },
  meteor(c) { const k = clamp(c.lt / 1.1); const hit = c.lt > 1.1;
    let s = R(0, 0, W, H, '#1a2a4a') + city(1700, c.t, '#141c30');
    if (!hit) s += L(`M${lerp(1100, 560, k) + 200} ${lerp(-100, 1500, k) - 300} L${lerp(1100, 560, k)} ${lerp(-100, 1500, k)}`, 60, '#ff7a1a', 'opacity="0.6"') + `<circle cx="${lerp(1100, 560, k)}" cy="${lerp(-100, 1500, k)}" r="60" fill="#ffc83d"/>`;
    else s = g(shake(c.t, c.lt < 1.5 ? 16 : 0), s + `<ellipse cx="560" cy="1600" rx="360" ry="90" fill="#0c0c10"/>` + boom(560, 1500, 900, clamp((c.lt - 1.1) / 0.9)) + scp096(560, 1600, 0.75, { arms: 'down', mouth: 0.3 }, c.t));
    return s; },
  realize(c) { return room({ dark: 0.4 }) + hero(540, FLOOR, 1.15, { pose: 'sad', mouth: 'sad', headRot: 6 }, c.t) + `<circle cx="540" cy="900" r="500" fill="url(#white)" opacity="0.06"/>`; },
  moon(c) { const k = clamp(c.lt / c.dur); return space(c.t) + earth(220, 1700, 380) + moonC(800, 420, 220) + hero(lerp(300, 760, ease(k)), lerp(1300, 520, ease(k)), lerp(0.7, 0.15, k), { pose: 'fly', rot: -40 }, c.t); },
  shore(c) { const k = clamp(c.lt / c.dur); let s = R(0, 0, W, H, '#0a0e22');
    for (let i = 0; i < 80; i++) s += `<circle cx="${hash(i) * W}" cy="${hash(i * 3) * 1000}" r="${1 + hash(i * 7) * 2}" fill="#fff" opacity="0.7"/>`;
    s += moonC(760, 400, 120) + `<circle cx="760" cy="400" r="300" fill="url(#white)" opacity="0.12"/>` + hero(760, 404, 0.06, { pose: 'sit' }, c.t);
    s += R(0, 1250, W, 400, '#10204a') + L('M760 1260 L760 1600', 40, '#d8d8e0', 'opacity="0.25"');
    for (let i = 0; i < 6; i++) s += L(`M${-100 + i * 220 + Math.sin(c.t + i) * 30} ${1300 + i * 50} q60 -12 120 0`, 5, '#4a6ab0');
    s += R(0, 1600, W, 320, '#2a2620');
    const z = lerp(0.75, 0.9, k); s += scp096(380, 1640, z, { arms: 'down', headRot: -18 }, c.t).replace(/#ece6dc/g, '#c8c4bc');
    return s; },
  outro(c) { return R(0, 0, W, H, '#0e0e10') + `<circle cx="540" cy="1100" r="520" fill="url(#redglow)" opacity="0.35"/>` + foundationLogo(540, 420, 70, 0.6) + T(540, 720, 'КАК БЫ ТЫ', 90, '#fff', 900, 'middle', `opacity="${clamp(c.lt * 2)}"`) + T(540, 820, 'ПОБЕДИЛ ЕГО?', 90, '#ffc83d', 900, 'middle', `opacity="${clamp(c.lt * 2)}"`) + T(540, 900, '💬 пиши в комментах', 46, '#e8e8ee', 800, 'middle', `opacity="${clamp(c.lt * 2 - 0.5)}"`) + scp096(540, FLOOR + 380, 0.8, { arms: 'down' }, c.t).replace(/fill="#ece6dc"/g, 'fill="#1a1a1e"'); },
};
