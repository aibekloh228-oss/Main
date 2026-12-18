/* Калькулятор матрасов для сотрудников: конструктор с 3D, прайс-лист для партнёров, цены сырья, Excel. */
(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var fmt = function (n) { return (Math.round(n) || 0).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸'; };
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var K = KONSTR;
var PAL = { q: '#f1ede4', k: '#9b5a2c', p: '#efe0bb', s: '#c9ccd2', f: '#6f6a65', m: '#f7f6f2', l: '#e6cf9f' };
var LNAME = { q: 'Ткань', k: 'Кокос', p: 'Поролон', s: 'Пружина', f: 'Термовойлок', m: 'Мемори', l: 'Латекс' };

/* ---------- данные и сохранение ---------- */
// копия этой страницы, снятая до отрисовки: кнопка «Сохранить в файл» пишет её заново уже с данными внутри
var SRC = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
// данные, сохранённые прямо в HTML-файл: берём их, если они новее тех, что лежат в браузере
(function () {
  var sv = window.PM_SAVED; if (!sv || !sv.S) return;
  var cur = null; try { cur = JSON.parse(localStorage.getItem('pm_state')); } catch (e) {}
  if (cur && (cur.ts || 0) >= (sv.ts || 0)) return;
  try { localStorage.setItem('pm_state', JSON.stringify(Object.assign({}, sv.S, { ts: sv.ts }))); if (sv.PL) localStorage.setItem('pm_pl2', JSON.stringify(sv.PL)); } catch (e) {}
})();
var RAW = DATA.raw.slice();
K.RAW.forEach(function (r) { if (!RAW.some(function (x) { return x.id === r.id; })) RAW.push(r); });
var rawBy = {}; RAW.forEach(function (r) { rawBy[r.id] = r; });
// как сырьё разложено по блокам во вкладке «Сырьё» (по словам начальника): старые листы ППУ не показываем — ППУ считается за 1 м³
var RAWGRP = [
  ['Конструктор — ППУ, мемори, латекс', ['X_PPU18', 'X_PPU', 'X_PPUH', 'X_MEM', 'X_LAT', 'X_BOK']],
  ['Пружина и войлок', ['X_S12', 'B11', 'B12', 'B13']],
  ['Ткани — цена за 1 м² (чехол считается по площади: верх и низ)', ['B5', 'X_FJ15', 'X_FJ2', 'X_FV', 'X_FV15', 'X_FV2', 'X_FS', 'X_FS15', 'X_FS2', 'B8']],
  ['Койра', ['B1', 'B2']],
  ['Прочее', ['B4', 'B14', 'B32', 'B3']],
  ['Работа и производство', ['B18', 'B19', 'B15', 'B16']],
  ['Продажа на Kaspi', ['X_KASPI', 'X_DLM', 'X_DLT']]
];
if (rawBy.B5) rawBy.B5.check = true;   // в Excel жаккард был за погонный метр — нужна цена за 1 м²
function RAWV() { var a = []; RAWGRP.forEach(function (g) { g[1].forEach(function (id) { if (rawBy[id]) a.push(rawBy[id]); }); }); return a; }
var S = (function () { try { var s = JSON.parse(localStorage.getItem('pm_state')); if (s && s.v === 1) return s; } catch (e) {} return { v: 1, raw: {}, markup: Object.assign({}, DATA.markup), over: {} }; })();
S.th = S.th || {}; S.markup = S.markup || { top: 0, mat: 0 };
// наценка на опт по умолчанию 25% (в Excel стоял 0); ставится один раз, дальше — как задал пользователь
var MK_DEF = { top: 0.25, mat: 0.25 };
if (!S.mkSet) { S.markup = Object.assign({}, MK_DEF); S.mkSet = true; }
// модели: свои (отредактированные) или стандартные
function MODELS() { return S.models && S.models.length ? S.models : K.PRESETS; }
// правила размеров и пружин: стандартные значения запоминаем, свои накладываем поверх
var RULES0 = JSON.parse(JSON.stringify({ LIM: K.LIM, SPR: K.SPR }));
function applyRules() {
  var r = S.rules || {}, L0 = RULES0.LIM, S0 = RULES0.SPR;
  K.LIM.W = (r.W || L0.W).slice(); K.LIM.L = (r.L || L0.L).slice();
  ['spr', 'ppu', 'top'].forEach(function (c) { K.LIM.H[c] = ((r.H || {})[c] || L0.H[c]).slice(); });
  [12, 14, 17].forEach(function (n) { var x = (r.SPR || {})[n]; K.SPR[n].rng = (x ? [x[0], x[1]] : S0[n].rng).slice(); K.SPR[n].max = x && x[2] ? x[2] : S0[n].max; });
}
applyRules();
var saveOK = true;
function save() { S.ts = Date.now(); try { localStorage.setItem('pm_state', JSON.stringify(S)); } catch (e) { saveOK = false; } }
// новая версия HTML-файла со всеми правками внутри: открыл на любом устройстве — всё уже сохранено
function saveHtml() {
  var ts = Date.now(); S.ts = ts; save();
  var js = 'window.PM_SAVED=' + JSON.stringify({ ts: ts, S: S, PL: (function () { try { return JSON.parse(localStorage.getItem('pm_pl2')); } catch (e) { return null; } })() }).replace(/</g, '\\u003c') + ';';
  var tag = '<scr' + 'ipt id="pm-saved">', end = '</scr' + 'ipt>';   // по частям, чтобы код не нашёл сам себя
  var h = SRC.replace(new RegExp('<head>\\s*' + tag + '[\\s\\S]*?' + end, 'i'), '<head>');
  h = h.replace(/<head>/i, '<head>\n' + tag + js + end);
  dl(new Blob([h], { type: 'text/html' }), 'Калькулятор_матрасов.html');
  toast('Сохранено в новый файл — открывайте его');
}
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}

/* ---------- вход по логину и паролю; «Сырьё» меняется только с паролем начальника ---------- */
// SHA-256 (строка UTF-8 → hex) — без crypto.subtle, чтобы работало и из файла, и в любом браузере
function sha256(str) {
  var K = [], H = [], i, j, isP = function (n) { for (var f = 2; f * f <= n; f++) if (n % f === 0) return false; return true; }, fr = function (x) { return ((x - Math.floor(x)) * 4294967296) | 0; };
  for (i = 2, j = 0; j < 64; i++) if (isP(i)) { if (j < 8) H[j] = fr(Math.pow(i, 1 / 2)); K[j++] = fr(Math.pow(i, 1 / 3)); }
  var b = unescape(encodeURIComponent(str)), l = b.length, w = [], m = [];
  for (i = 0; i < l; i++) m[i >> 2] |= b.charCodeAt(i) << (24 - (i % 4) * 8);
  m[l >> 2] |= 0x80 << (24 - (l % 4) * 8); m[((l + 8 >> 6) << 4) + 15] = l * 8;
  var r = function (x, n) { return (x >>> n) | (x << (32 - n)); };
  for (i = 0; i < m.length; i += 16) {
    var a = H.slice(0);
    for (j = 0; j < 64; j++) {
      if (j < 16) w[j] = m[i + j] | 0;
      else { var x = w[j - 15], y = w[j - 2]; w[j] = (w[j - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[j - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10))) | 0; }
      var t1 = a[7] + (r(a[4], 6) ^ r(a[4], 11) ^ r(a[4], 25)) + ((a[4] & a[5]) ^ (~a[4] & a[6])) + K[j] + w[j], t2 = (r(a[0], 2) ^ r(a[0], 13) ^ r(a[0], 22)) + ((a[0] & a[1]) ^ (a[0] & a[2]) ^ (a[1] & a[2]));
      a.unshift((t1 + t2) | 0); a[4] = (a[4] + t1) | 0; a.pop();
    }
    for (j = 0; j < 8; j++) H[j] = (H[j] + a[j]) | 0;
  }
  return H.map(function (h) { return ('00000000' + (h >>> 0).toString(16)).slice(-8); }).join('');
}
// пароли хранятся только как хэш (логин:пароль:соль). Начальник меняет логины и пароли во вкладке «Сырьё»
var USERS0 = [
  { login: 'admin', name: 'Начальник', role: 'admin', h: '39b5ecaed854005e83a48ef718268962218e9cf02996a88217d3f06181dad4ec' },
  { login: 'manager1', name: 'Менеджер 1', role: 'user', h: '963505c657cfea429744d238726ecc98a7b3f0a717bfd9fab6900f3de0c39252' },
  { login: 'manager2', name: 'Менеджер 2', role: 'user', h: '2cf5dc3310ce8f55a3b94af81476378696717eefc7d2311d553a50f39751ae6a' },
  { login: 'manager3', name: 'Менеджер 3', role: 'user', h: 'f802ea7acfe79dbd332021274a984197b1dd9709f0a6097c1fc87629ad9534e8' }
];
function USERS() { return S.users && S.users.length ? S.users : USERS0; }
function hp(l, pw) { return sha256(String(l).trim().toLowerCase() + ':' + pw + ':pm-calc'); }
var ME = null, UNLOCK = false;
function canEdit() { return !!(ME && ME.role === 'admin') || UNLOCK; }
function guard(fn) { return function () { if (!canEdit()) { toast('Только с паролем начальника — вкладка «Сырьё»'); return; } return fn.apply(this, arguments); }; }
(function () { try { var a = JSON.parse(localStorage.getItem('pm_auth')); if (a) ME = USERS().filter(function (u) { return u.login === a.login && u.h === a.h; })[0] || null; } catch (e) {} })();
function loginGate() {
  if (ME) return;
  var g = document.createElement('div'); g.id = 'login'; g.className = 'login';
  g.innerHTML = '<form class="lgf" autocomplete="on"><div class="lgk">Калькулятор матрасов' + langSw() + '</div><h2>Вход</h2><label>Логин<input id="lg-l" name="username" autocomplete="username" autocapitalize="none" required></label><label>Пароль<input id="lg-p" name="password" type="password" autocomplete="current-password" required></label><div class="lge" id="lg-e"></div><button class="btn" type="submit">Войти</button></form>';
  document.body.appendChild(g); document.body.classList.add('locked'); eyes(g);
  setTimeout(function () { $('#lg-l').focus(); }, 50);
  $('.lgf', g).onsubmit = function (e) {
    e.preventDefault(); var l = $('#lg-l').value.trim().toLowerCase(), h = hp(l, $('#lg-p').value), u = USERS().filter(function (x) { return x.login === l && x.h === h; })[0];
    if (!u) { $('#lg-e').textContent = 'Неверный логин или пароль'; $('#lg-p').value = ''; $('#lg-p').focus(); return; }
    ME = u; try { localStorage.setItem('pm_auth', JSON.stringify({ login: u.login, h: u.h })); } catch (er) {}
    g.remove(); document.body.classList.remove('locked'); render(); toast('Здравствуйте, ' + u.name);
  };
}
// «глазик» у полей пароля: нажал — пароль видно, ещё раз — скрыт
function eyes(root) {
  $$('input[type=password]', root || document).forEach(function (inp) {
    if (inp.parentNode.classList.contains('pw')) return;
    var w = document.createElement('span'); w.className = 'pw'; inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'eye'; b.setAttribute('aria-label', 'Показать пароль'); b.innerHTML = EYE[0]; w.appendChild(b);
    b.onclick = function () { var show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; b.innerHTML = EYE[show ? 1 : 0]; b.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль'); inp.focus(); };
  });
}
var EYE = ['<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l18 18M10.6 10.6a3 3 0 004.2 4.2M9.9 5.2A10 10 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.8 0 3.4-.5 4.8-1.3"/></svg>'];
function logout() { try { localStorage.removeItem('pm_auth'); } catch (e) {} ME = null; UNLOCK = false; loginGate(); }
var P = function (id) { return S.raw[id] ? S.raw[id].price : (rawBy[id] ? rawBy[id].price : 0); };
var TH = function () { return { fab: S.th.fab != null ? S.th.fab : K.TH.fab, coco: S.th.coco != null ? S.th.coco : K.TH.coco, mem: S.th.mem != null ? S.th.mem : K.TH.mem, lat: S.th.lat != null ? S.th.lat : K.TH.lat, bok: S.th.bok != null ? S.th.bok : K.TH.bok }; };
var MK = function (cat) { return S.markup[cat === 'top' ? 'top' : 'mat'] || 0; };
function ftx(n) { return String(n).replace('.', ',') + ' см'; }   // 1.5 → «1,5 см»
function num(s) { s = String(s).trim().replace(/\s/g, '').replace(/,/g, '.'); if (s === '') return null; if (!/^[\d+\-*/().]+$/.test(s)) return NaN; try { var r = Function('"use strict";return (' + s + ')')(); return isFinite(r) ? r : NaN; } catch (e) { return NaN; } }
/* ---------- два языка: русский и казахский ----------
   Тексты в коде — на русском; на экране, при печати и в Excel их подменяет словарь из i18n.js (window.KK). */
var LANG = (function () { try { return localStorage.getItem('pm_lang') === 'kk' ? 'kk' : 'ru'; } catch (e) { return 'ru'; } })();
function tr(s) { return LANG === 'kk' && window.KK ? window.KK.tr(String(s)) : s; }
var TR_ATTR = ['placeholder', 'aria-label', 'title'];
function trNode(n) {
  if (n.nodeType === 3) {
    var pe = n.parentNode; if (!pe || /^(SCRIPT|STYLE|TEXTAREA)$/.test(pe.nodeName)) return;
    if (n.__kk == null || n.nodeValue !== n.__kk) n.__ru = n.nodeValue;   // текст поменяли — запоминаем новый русский
    var v = LANG === 'kk' ? tr(n.__ru) : n.__ru; n.__kk = v; if (n.nodeValue !== v) n.nodeValue = v;
    return;
  }
  if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.nodeName)) return;
  TR_ATTR.forEach(function (a) { if (!n.hasAttribute(a)) return; var cur = n.getAttribute(a), k = 'data-ru-' + a, kk = n['__kk_' + a];
    if (kk == null || cur !== kk) n.setAttribute(k, cur); var ru = n.getAttribute(k), v = LANG === 'kk' ? tr(ru) : ru; n['__kk_' + a] = v; if (cur !== v) n.setAttribute(a, v); });
  for (var c = n.firstChild; c; c = c.nextSibling) trNode(c);
}
function trAll() { trNode(document.body); document.title = tr('Калькулятор матрасов — для сотрудников'); $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === LANG); }); }
try { new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') trNode(m.target); else if (m.type === 'attributes') trNode(m.target); else m.addedNodes.forEach(trNode); }); })
  .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: TR_ATTR }); } catch (e) {}
function setLang(l) { LANG = l; try { localStorage.setItem('pm_lang', l); } catch (e) {} trAll(); }
function langSw() { return '<span class="lang"><button type="button" data-lang="ru" aria-pressed="' + (LANG === 'ru') + '">РУС</button><button type="button" data-lang="kk" aria-pressed="' + (LANG === 'kk') + '">ҚАЗ</button></span>'; }
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.lang button'); if (b) setLang(b.dataset.lang); });
function toast(t) { var e = $('#toast'); e.textContent = t; e.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(function () { e.style.display = 'none'; }, 1900); }
function dl(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }

/* ---------- вкладки ---------- */
var tab = 'calc', ctl3d = null;
var TITLES = { help: ['Как пользоваться', 'Коротко о каждой вкладке'], calc: ['Расчёт', 'Себестоимость и оптовая цена любого матраса'], list: ['Прайс-лист', 'Популярные размеры и высоты — распечатать или отправить партнёрам'], raw: ['Сырьё и настройки', 'Цены материалов, наценка, толщины, модели и правила — всё можно менять'], more: ['Ещё', 'Excel, резервная копия, сброс'] };
$$('nav.tabs button').forEach(function (b) { b.onclick = function () { tab = b.dataset.t; render(); }; });
(function () { var pill = $('#mkpill'); if (pill && !$('header.top .lang')) pill.insertAdjacentHTML('afterend', langSw()); })();
function render() {
  $$('nav.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === tab); });
  $('#ttl').textContent = TITLES[tab][0]; $('#sttl').textContent = TITLES[tab][1];
  $('#mkpill').textContent = 'Наценка: матрасы ' + Math.round(MK('spr') * 1000) / 10 + '%, топперы ' + Math.round(MK('top') * 1000) / 10 + '%';
  ctl3d = null;
  document.body.classList.toggle('on-calc', tab === 'calc');
  ({ calc: calcTab, list: listTab, raw: rawTab, more: moreTab, help: helpTab })[tab]();
  window.scrollTo(0, 0);
}

/* ---------- Расчёт: 1 модель → 2 размер → 3 высота; состав — в свёрнутом блоке ---------- */
var C = Object.assign({ preset: 'zimaleto', cat: 'spr', W: 160, L: 200, H: 20, top: ['p'], bot: ['k'], spring: 'auto', sprH: 16, sprP: '', fab: 'jac', fabTh: 1, pat: 1, firm: false, dens: 20, qty: 1, mk: '' }, (function () { try { return JSON.parse(localStorage.getItem('pm_calc2')) || {}; } catch (e) { return {}; } })());
var exploded = false, lastR = null;
// фото моделей: sk — фото модели, card — карточка сборки цеха (в однофайловой версии картинки лежат в window.IMGDATA)
var PH = { zimaleto: ['sk'], elit: ['sk'] };   // фото моделей; карточка сборки рисуется сама
function img(name) { return (window.IMGDATA && window.IMGDATA[name]) || 'img/' + name; }
function lightbox(src, cap) {
  var lb = document.createElement('div'); lb.className = 'lb'; lb.innerHTML = '<img alt=""><p></p><button type="button" aria-label="Закрыть">×</button>';
  lb.querySelector('img').src = src; lb.querySelector('p').textContent = cap || '';
  var close = function () { lb.remove(); document.removeEventListener('keydown', key); }, key = function (e) { if (e.key === 'Escape') close(); };
  lb.onclick = close; document.addEventListener('keydown', key); document.body.appendChild(lb);
}
var PRE = function (id) { return MODELS().filter(function (x) { return x.id === id; })[0]; };
function opt(attr, val, cur, label, sub) { return '<button type="button" class="opt" data-' + attr + '="' + esc(val) + '" aria-pressed="' + (String(cur) === String(val)) + '">' + label + (sub ? '<small>' + sub + '</small>' : '') + '</button>'; }
function fld(id, label, val, step) { return '<div class="fld" id="f-' + id + '"><label for="i-' + id + '">' + label + ', см</label><input id="i-' + id + '" inputmode="decimal" autocomplete="off" value="' + esc(val) + '"><div class="st"><button type="button" data-st="' + id + ':' + step + '" aria-label="больше">+</button><button type="button" data-st="' + id + ':-' + step + '" aria-label="меньше">−</button></div></div>'; }
function strip(p) { // мини-разрез модели для карточки выбора
  var r = K.calc({ cat: p.cat, W: 160, L: 200, H: p.H, top: p.top, bot: p.bot, spring: 'auto', fab: 'jac', dens: p.dens || 20 }, P, TH());
  if (r.err) return '';
  return '<span class="strip">' + r.down.map(function (x) { return '<i style="flex:' + (x[0] === 'f' ? 0.6 : x[1]) + ';background:' + PAL[x[0]] + '"></i>'; }).join('') + '</span>';
}
function calcTab() {
  var v = $('#view');
  // всё на одном экране: слева модель, размер и высота; справа фото/3D, цены и вкладки (состав, слои, Kaspi, из чего цена)
  var card = function (p) {
    var ph = PH[p.id], pic = ph && ph.indexOf('sk') >= 0 ? '<img class="mimg" loading="lazy" alt="" src="' + img('sk-' + p.id + '-s.jpg') + '">' : strip(p);
    return '<button type="button" class="mcard c-' + p.cat + '" data-preset="' + p.id + '" aria-pressed="' + (C.preset === p.id) + '">' + pic + '<b>' + esc(p.name) + '</b><span>' + p.H + ' см' + (p.kg && p.kg.indexOf('–') > 0 ? ' · до ' + p.kg.split('–')[1] + ' кг' : '') + '</span></button>';
  };
  var mats = MODELS().filter(function (p) { return p.cat !== 'top'; }), tops = MODELS().filter(function (p) { return p.cat === 'top'; });
  var cards = '<div class="mcards all">' + mats.map(card).join('') + '</div>' +
    (tops.length ? '<div class="step sm">Топперы</div><div class="mcards all tops">' + tops.map(card).join('') + '</div>' : '');
  v.innerHTML = '<div class="calc one" id="one"><div class="pane pick">' +
    '<div class="step"><i>1</i>Матрасы <small class="legend"><span class="c-spr">пружинные</span><span class="c-ppu">беспружинный</span><span class="c-top">топперы</span></small></div>' + cards +
    '<div class="step"><i>2</i>Размер и высота <small id="hhint"></small></div><div class="seg sizes" id="sizes"></div>' +
    '<div class="dims">' + fld('W', 'Ширина', C.W, 5) + fld('L', 'Длина', C.L, 5) + fld('H', 'Высота', C.H, 1) + '</div><input type="range" id="hr" step="1" value="' + C.H + '" aria-label="Высота">' +
    '<div class="step"><i>3</i>Дополнительные опции <small>галочки добавляют слой к модели</small></div><div class="xopts" id="xopts"></div></div>' +
    '<div class="pane view"><div class="stage"><canvas id="cv3d"></canvas><img id="phv" class="phv" alt="" hidden><div id="cardv" class="cardv" hidden></div><div class="vt noprint" id="vt"></div><div class="tb noprint"><button type="button" id="bx" aria-pressed="false">Разобрать</button></div><div class="nm" id="nm3d"></div><div class="stmsg" id="stmsg" hidden></div></div>' +
    '<div id="res"></div>' +
    '<div class="ptabs" id="ptabs">' + [['form', 'Изменить состав'], ['layers', 'Слои'], ['kaspi', 'Kaspi'], ['items', 'Из чего цена']].map(function (t) { return '<button type="button" data-pt="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
    '<div class="panel" id="panel"></div></div><div class="pbar" id="pbar"></div></div><div id="pcard" class="pcard"></div>';
  if (window.M3D && M3D.ok()) ctl3d = M3D.mount($('#cv3d'), { line: 'standart', W: C.W, L: C.L, H: C.H, auto: false, sway: true, zoom: 1.1, pitch: 0.36 });
  if (!ctl3d) $('#cv3d').outerHTML = '<div class="no3d">3D недоступно в этом браузере</div>';
  var bx = $('#bx'); exploded = false;
  bx.onclick = function () { exploded = !exploded; bx.setAttribute('aria-pressed', exploded); bx.textContent = exploded ? 'Собрать' : 'Разобрать'; if (ctl3d) ctl3d.explode(exploded ? 1 : 0); };
  $$('[data-preset]', v).forEach(function (b) { b.onclick = function () { setPreset(b.dataset.preset); VIEW = ''; paint(); }; });
  ['W', 'L', 'H'].forEach(function (k) {
    var inp = $('#i-' + k);
    inp.oninput = function () { var n = num(inp.value); if (n != null && !isNaN(n)) { C[k] = n; if (k === 'H') $('#hr').value = n; sizesPaint(); update(); } };
  });
  $('#hr').oninput = function (e) { C.H = +e.target.value; $('#i-H').value = C.H; update(); };
  $$('[data-st]', v).forEach(function (b) { b.onclick = function () { var s = b.dataset.st.split(':'); C[s[0]] = Math.round((+C[s[0]] || 0) + +s[1]); $('#i-' + s[0]).value = C[s[0]]; if (s[0] === 'H') $('#hr').value = C.H; sizesPaint(); update(); }; });
  $$('[data-pt]', v).forEach(function (b) { b.onclick = function () { PANEL = PANEL === b.dataset.pt && innerWidth < 1000 ? '' : b.dataset.pt; panelPaint(true); }; });
  fitOne(); paint(); panelPaint(true);
}
// высота экрана расчёта = окно минус шапка (и нижнее меню на телефоне), чтобы ничего не уходило вниз
function fitOne() {
  var one = $('#one'); if (!one) return;
  var nav = $('nav.tabs'), mob = innerWidth < 1000, top = one.getBoundingClientRect().top + window.scrollY;
  one.style.height = mob ? '' : Math.max(520, innerHeight - top - 12) + 'px';   // на телефоне страница листается, цена — в плашке внизу
}
window.addEventListener('resize', function () { if (tab === 'calc') fitOne(); });
// вкладки под ценами: на компьютере всегда открыта одна, на телефоне — по нажатию (повторное нажатие сворачивает)
var PANEL = innerWidth < 1000 ? '' : 'layers';
function panelPaint(full) {
  var pn = $('#panel'); if (!pn) return;
  $$('[data-pt]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.pt === PANEL); });
  $('#one').classList.toggle('pt-open', !!PANEL);
  if (PANEL === 'form') { if (full || !$('#form')) { pn.innerHTML = '<div id="form"></div>'; formRender(); } return; }
  var r = lastR; if (!r || r.err) { pn.innerHTML = ''; return; }
  var q = Math.max(1, Math.round(num(C.qty) || 1)), c = r.cost, p = PRE(C.preset);
  if (PANEL === 'layers') {
    pn.innerHTML = '<ol class="layers">' + r.down.map(function (x, i) { return '<li><span class="n">' + (i + 1) + '</span><span class="dot" style="background:' + PAL[x[0]] + '"></span>' + K.NAME[x[0]] + '<b>' + (x[0] === 'f' ? 'с двух сторон пружины' : x[0] === 's' ? x[1] + ' см' : Math.round(x[1] * 10) / 10 + ' см') + '</b></li>'; }).join('') + '</ol>' +
      (p && PH[p.id] && PH[p.id].indexOf('sk') >= 0 ? '<div class="gal">' + ['sk'].map(function (t) { return '<button type="button" data-ph="' + t + '-' + p.id + '" data-cap="' + (t === 'sk' ? 'Фото модели' : 'Карточка сборки') + '"><img alt="" src="' + img(t + '-' + p.id + '-s.jpg') + '"><span>' + (t === 'sk' ? 'Фото модели' : 'Карточка сборки') + '</span></button>'; }).join('') + '</div>' : '');
    $$('[data-ph]', pn).forEach(function (b) { b.onclick = function () { lightbox(img(b.dataset.ph + '.jpg'), (p ? p.name + ' — ' : '') + b.dataset.cap); }; });
  } else if (PANEL === 'kaspi') {
    pn.innerHTML = kaspiHtml(c, q); bindKaspi(c, q);
  } else if (PANEL === 'items') {
    var COLS = ['#3a9bff', '#35d7b5', '#ffb454', '#ff6b81', '#a78bfa', '#4ade80', '#f472b6', '#60a5fa', '#facc15', '#fb923c', '#2dd4bf', '#94a3b8', '#e879f9', '#22d3ee'];
    pn.innerHTML = '<div class="lab">Себестоимость <b>' + fmt(c) + ' / шт</b></div><div class="bar">' + r.items.map(function (x, i) { return '<i style="flex:' + x.sum + ';background:' + COLS[i % COLS.length] + '"></i>'; }).join('') + '</div><div class="items">' +
      r.items.map(function (x, i) { return '<div class="it"><span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:8px;background:' + COLS[i % COLS.length] + '"></span>' + esc(x.name) + (x.d ? '<small>' + esc(x.d) + '</small>' : '') + '</span><b>' + fmt(x.sum) + '</b></div>'; }).join('') + '</div>';
  } else pn.innerHTML = '';
}
function setPreset(id) {
  var p = PRE(id); if (!p) return;
  C.preset = id; C.cat = p.cat; C.top = p.top.slice(); C.bot = p.bot.slice(); C.dens = p.dens || 20; C.H = p.H; C.spring = 'auto';
  $('#i-H').value = C.H;
}
function sizesPaint() {
  var sz = C.cat === 'top' ? [[80, 200], [90, 200], [140, 200], [160, 200], [180, 200], [200, 200]] : [[80, 200], [90, 200], [120, 200], [140, 200], [160, 200], [180, 200], [200, 200]];
  var box = $('#sizes'); box.innerHTML = sz.map(function (s) { return opt('size', s[0] + 'x' + s[1], C.W + 'x' + C.L, s[0] + '×' + s[1]); }).join('');
  $$('[data-size]', box).forEach(function (b) { b.onclick = function () { var s = b.dataset.size.split('x'); C.W = +s[0]; C.L = +s[1]; $('#i-W').value = C.W; $('#i-L').value = C.L; sizesPaint(); update(); }; });
}
function paint() { // перерисовать выбор модели, подсказки высоты, форму состава и результат
  $$('[data-preset]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.preset === C.preset); });
  var hr = K.LIM.H[C.cat], hn = K.LIM.Hn[C.cat], r = $('#hr');
  r.min = hr[0]; r.max = hr[1]; r.value = C.H;
  $('#hhint').textContent = 'высота ' + hr[0] + '–' + hr[1] + ' см, обычно ' + hn[0] + '–' + hn[1];
  sizesPaint(); formRender(); xoptsPaint(); update();
}
// блок «Дополнительные опции»: латекс, мемори, кокос 1–3 слоя — с одной или с двух сторон
function xoptsPaint() {
  var box = $('#xopts'); if (!box) return;
  var t = K.parse(C.top), b = K.parse(C.cat === 'top' ? [] : C.bot), one = C.cat === 'top';
  var sides = function (key, on1, on2) { return '<button type="button" class="opt chk" data-xo="' + key + ':1" aria-pressed="' + on1 + '">' + (one ? 'добавить' : '1 сторона') + '</button>' + (one ? '' : '<button type="button" class="opt chk" data-xo="' + key + ':2" aria-pressed="' + on2 + '">2 стороны</button>'); };
  var kn = Math.max(t.k, b.k), k2 = t.k > 0 && b.k > 0;
  box.innerHTML =
    '<div class="xo"><span>Латекс ' + TH().lat + ' см</span><div class="seg">' + sides('l', t.l !== b.l || (one && t.l), !one && t.l && b.l) + '</div></div>' +
    '<div class="xo"><span>Мемори ' + TH().mem + ' см</span><div class="seg">' + sides('m', t.m !== b.m || (one && t.m), !one && t.m && b.m) + '</div></div>' +
    '<div class="xo"><span>Кокос</span><div class="seg">' + [1, 2, 3].map(function (n) { return '<button type="button" class="opt" data-xk="' + n + '" aria-pressed="' + (kn === n) + '">' + n + ' ' + (n === 1 ? 'слой' : 'слоя') + '</button>'; }).join('') +
      (one ? '' : '<i class="sep"></i><button type="button" class="opt chk" data-xks="1" aria-pressed="' + (kn > 0 && !k2) + '">с одной</button><button type="button" class="opt chk" data-xks="2" aria-pressed="' + k2 + '">с двух</button>') + '</div></div>';
  // ткань и её толщина, пружина (принудительно), плотность ППУ — по словам начальника тоже здесь
  var more = '<div class="xo"><span>Ткань</span><div class="seg">' + ['jac', 'vis', 'syn'].map(function (k) { return '<button type="button" class="opt" data-xf="' + k + '" aria-pressed="' + (C.fab === k) + '">' + K.FAB[k].name + '</button>'; }).join('') +
      '<i class="sep"></i>' + [1, 1.5, 2].map(function (n) { return '<button type="button" class="opt" data-xft="' + n + '" aria-pressed="' + ((C.fabTh || 1) === n) + '">' + ftx(n) + '</button>'; }).join('') + '</div></div>';
  if (C.cat === 'spr') more += '<div class="xo"><span>Пружина</span><div class="seg">' + [['auto', 'как есть'], [12, '12 см'], [14, '14 см'], [17, '17 см'], ['x', 'своя']].map(function (x) { return '<button type="button" class="opt" data-xs="' + x[0] + '" aria-pressed="' + (String(C.spring) === String(x[0])) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      (C.spring === 'x' ? '<div class="xo"><span></span><div class="seg xin"><label>высота<input id="x-sh" inputmode="decimal" value="' + esc(C.sprH) + '">см</label><label>цена<input id="x-sp" inputmode="decimal" placeholder="за 1 м" value="' + esc(C.sprP) + '">₸ за 1 м</label></div></div>' : '');
  more += '<div class="xo"><span>ППУ</span><div class="seg">' + [18, 20, 22].map(function (d) { return '<button type="button" class="opt" data-xd="' + d + '" aria-pressed="' + ((C.dens || 20) === d) + '">' + d + ' плотность</button>'; }).join('') + '</div></div>';
  box.insertAdjacentHTML('beforeend', more);
  var re = function () { formRender(); xoptsPaint(); update(); };
  $$('[data-xf]', box).forEach(function (x) { x.onclick = function () { C.fab = x.dataset.xf; re(); }; });
  $$('[data-xft]', box).forEach(function (x) { x.onclick = function () { C.fabTh = +x.dataset.xft; re(); }; });
  $$('[data-xs]', box).forEach(function (x) { x.onclick = function () { var v = x.dataset.xs; C.spring = v === 'auto' || v === 'x' ? v : +v; re(); }; });
  $$('[data-xd]', box).forEach(function (x) { x.onclick = function () { C.dens = +x.dataset.xd; re(); }; });
  var sh = $('#x-sh'), spp = $('#x-sp');
  if (sh) sh.oninput = function () { C.sprH = sh.value; update(); };
  if (spp) spp.oninput = function () { C.sprP = spp.value; update(); };
  var set = function (ot, ob) { C.top = K.side(ot); if (C.cat !== 'top') C.bot = K.side(ob); formRender(); xoptsPaint(); update(); };
  $$('[data-xo]', box).forEach(function (x) { x.onclick = function () {
    var a = x.dataset.xo.split(':'), L = a[0], n = +a[1], ot = K.parse(C.top), ob = K.parse(C.cat === 'top' ? [] : C.bot);
    var cur = one ? (ot[L] ? 1 : 0) : ot[L] && ob[L] ? 2 : ot[L] || ob[L] ? 1 : 0;
    if (cur === n) { ot[L] = false; ob[L] = false; } else { ot[L] = true; ob[L] = n === 2; }
    set(ot, ob); }; });
  $$('[data-xk]', box).forEach(function (x) { x.onclick = function () {
    var n = +x.dataset.xk, ot = K.parse(C.top), ob = K.parse(C.cat === 'top' ? [] : C.bot), two = ot.k > 0 && ob.k > 0;
    if (Math.max(ot.k, ob.k) === n) { ot.k = 0; ob.k = 0; } else { ot.k = n; ob.k = two ? n : 0; }
    set(ot, ob); }; });
  $$('[data-xks]', box).forEach(function (x) { x.onclick = function () {
    var ot = K.parse(C.top), ob = K.parse(C.bot), n = Math.max(ot.k, ob.k) || 1;
    ot.k = n; ob.k = x.dataset.xks === '2' ? n : 0; set(ot, ob); }; });
}
function sideEditor(key, title) {
  var s = K.parse(C[key]);
  return '<div class="side"><div class="lab">' + title + '</div><div class="firm">' + K.FIRM.map(function (n, i) {
    var c = ''; for (var k = 0; k < i; k++) c += '<i></i>'; if (!i) c = '<em>без кокоса</em>';
    return '<button type="button" class="opt" data-coco="' + key + ':' + i + '" aria-pressed="' + (s.k === i) + '"><span class="coco">' + c + '</span>' + n + '</button>';
  }).join('') + '</div><div class="seg" style="margin-top:8px">' +
    [['p', 'ППУ под тканью'], ['m', 'Мемори ' + TH().mem + ' см'], ['l', 'Латекс ' + TH().lat + ' см']].map(function (x) { return '<button type="button" class="opt chk" data-lay="' + key + ':' + x[0] + '" aria-pressed="' + !!s[x[0]] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
}
function formRender() {
  var f = $('#form'); if (!f) return;
  var spr = C.cat === 'spr' ? '<div class="sec"><div class="lab">Пружинный блок <b id="sprnote"></b></div><div class="seg">' + opt('spring', 'auto', C.spring, 'Сам подберёт', 'по высоте') + [12, 14, 17].map(function (s) { return opt('spring', s, C.spring, s + ' см', 'для ' + K.SPR[s].rng[0] + '–' + (K.SPR[s].max || K.SPR[s].rng[1]) + ' см'); }).join('') + '</div></div>' : '';
  var foam = '<div class="sec"><div class="lab">Плотность ППУ <b>цена за куб — во вкладке «Сырьё»</b></div><div class="seg">' + [18, 20, 22].map(function (d) { return opt('dens', d, C.dens || 20, d + ' плотность'); }).join('') + '</div></div>';
  var fabs = ['syn', 'jac', 'vis'].map(function (k) { return '<button type="button" class="fab" data-fab="' + k + '" aria-pressed="' + (C.fab === k) + '"><span class="tx tx-' + k + '"></span><b>' + K.FAB[k].name + '</b></button>'; }).join('');
  var pats = '<div class="seg" style="margin-top:10px">' + [1, 2, 3].map(function (p) { return opt('pat', p, C.pat, 'Узор ' + p); }).join('') + '</div>';   // по доске: у каждой ткани 3 узора
  f.innerHTML =
    '<div class="sec"><div class="lab">Тип</div><div class="seg">' + ['spr', 'ppu', 'top'].map(function (c) { return opt('cat', c, C.cat, K.CATS[c]); }).join('') + '</div></div>' +
    '<div class="sec">' + sideEditor('top', C.cat === 'top' ? 'Состав топпера (кокос — жёсткость)' : 'Верхняя сторона — жёсткость') +
    (C.cat === 'top' ? '' : sideEditor('bot', 'Нижняя сторона — жёсткость') + '<button type="button" class="lnk" id="same">Сделать низ как верх</button>') + '</div>' +
    '<div class="sec"><div class="lab">Ткань чехла</div><div class="fabs">' + fabs + '</div>' + pats + '<div class="fabd">' + esc(K.FAB[C.fab].d) + '</div></div>' +
    '<div class="sec"><div class="row2"><div class="fld" style="padding-right:12px"><label for="i-qty">Количество, шт</label><input id="i-qty" inputmode="numeric" value="' + esc(C.qty) + '"></div>' +
    '<div class="fld" style="padding-right:12px"><label for="i-mk">Наценка на опт, %</label><input id="i-mk" inputmode="decimal" placeholder="' + Math.round(MK(C.cat) * 1000) / 10 + ' (общая)" value="' + esc(C.mk) + '"></div></div></div>';
  var own = function () { C.preset = ''; $$('[data-preset]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); };
  $$('[data-cat]', f).forEach(function (b) { b.onclick = function () { var p = MODELS().filter(function (x) { return x.cat === b.dataset.cat; })[0] || K.PRESETS.filter(function (x) { return x.cat === b.dataset.cat; })[0]; setPreset(p.id); paint(); }; });
  $$('[data-coco]', f).forEach(function (b) { b.onclick = function () { var s = b.dataset.coco.split(':'), o = K.parse(C[s[0]]); o.k = +s[1]; C[s[0]] = K.side(o); own(); formRender(); xoptsPaint(); update(); }; });
  $$('[data-lay]', f).forEach(function (b) { b.onclick = function () { var s = b.dataset.lay.split(':'), o = K.parse(C[s[0]]); o[s[1]] = !o[s[1]]; C[s[0]] = K.side(o); own(); formRender(); xoptsPaint(); update(); }; });
  var same = $('#same'); if (same) same.onclick = function () { C.bot = C.top.slice(); own(); formRender(); xoptsPaint(); update(); };
  $$('[data-spring]', f).forEach(function (b) { b.onclick = function () { C.spring = b.dataset.spring === 'auto' ? 'auto' : +b.dataset.spring; formRender(); update(); }; });
  $$('[data-dens]', f).forEach(function (b) { b.onclick = function () { C.dens = +b.dataset.dens; own(); formRender(); update(); }; });
  $$('[data-fab]', f).forEach(function (b) { b.onclick = function () { C.fab = b.dataset.fab; formRender(); xoptsPaint(); update(); }; });
  $$('[data-pat]', f).forEach(function (b) { b.onclick = function () { C.pat = +b.dataset.pat; formRender(); update(); }; });
  $('#i-qty').oninput = function (e) { C.qty = e.target.value; update(); };
  $('#i-mk').oninput = function (e) { C.mk = e.target.value; update(); };
  f.insertAdjacentHTML('beforeend', '<div class="sec savem"><div class="lab">Сохранить этот состав как модель <b>появится в списке моделей и в прайс-листе</b></div>' +
    '<div class="row2"><div class="fld" style="padding-right:12px"><label for="i-mn">Название модели</label><input id="i-mn" value="' + esc((PRE(C.preset) || {}).name || 'Новая модель') + '" style="font-size:16px"></div>' +
    '<div class="seg" style="align-content:center"><button type="button" class="btn" id="m-new">Сохранить как новую</button>' + (PRE(C.preset) ? '<button type="button" class="btn g" id="m-upd">Обновить «' + esc(PRE(C.preset).name) + '»</button>' : '') + '</div></div></div>');
  var mk = function () { return { cat: C.cat, name: ($('#i-mn').value || 'Новая модель').trim(), top: C.top.slice(), bot: C.cat === 'top' ? [] : C.bot.slice(), H: +C.H, dens: C.dens || 20 }; };
  $('#m-new').onclick = guard(function () { var m = mk(); m.id = 'u' + Date.now(); S.models = MODELS().map(function (x) { return Object.assign({}, x); }).concat([m]); save(); C.preset = m.id; toast('Модель «' + m.name + '» сохранена'); render(); });
  var up = $('#m-upd'); if (up) up.onclick = guard(function () { var m = mk(), cur = PRE(C.preset); S.models = MODELS().map(function (x) { return x.id === cur.id ? Object.assign({}, x, m, { id: x.id, kg: x.kg, life: x.life }) : Object.assign({}, x); }); save(); toast('Модель «' + m.name + '» обновлена'); render(); });
}
var last3d = '', VIEW = '';
// карточка сборки — как карточки цеха (разрез, слои сверху вниз, порядок сборки). Рисуется из расчёта: высота, пружина, кокос, поролон меняются вместе с параметрами
var CC = { k: ['#b07a4f', '#d4a77b', '#835534'], p: ['#a8d8ea', '#c6e6f0', '#6fa9c4'], f: ['#8a9099', '#a7acb3', '#5f656d'], s: ['#e8edf1', '#f4f7f9', '#aab6c1'], m: ['#efece3', '#faf8f2', '#cbc6b8'], l: ['#e8d39c', '#f3e3b8', '#c4ab6d'] };
var ACC = { spr: '#24498a', ppu: '#16706a', top: '#8a5a24' };
var CNAME = { k: 'Кокосовая койра', p: 'ППУ', f: 'Термовойлок', s: 'Блок Pocket Spring', m: 'Memory Foam (мемори)', l: 'Латекс' };
function cardLayers(r) { return r.down.map(function (x) { return [x[0], x[0] === 'f' ? 'по размеру' : (Math.round(x[1] * 10) / 10) + ' см']; }); }
function cardSvg(r) {
  var Ls = r.down, acc = ACC[C.cat], p = PRE(C.preset), sd = p && p.sides && !changed(p) ? p.sides : ['ВЕРХ', 'НИЗ'];
  var x0 = 62, w = 420, dx = 88, dy = 52, Ht = 300, y0 = 40 + dy, minh = 25;
  var hh = Ls.map(function (x) { return x[0] === 'f' ? 0.9 : x[1]; }), sum = function (a) { return a.reduce(function (u, v) { return u + v; }, 0); };
  // толщины в пикселях по пропорции, тонкие слои не меньше minh (схема без масштаба, но пружина заметно выше остальных)
  var px = hh.map(function (h) { return h / sum(hh) * Ht; });
  for (var it = 0; it < 4; it++) { var thin = px.filter(function (v) { return v <= minh; }).length, rest = Ht - thin * minh, big = sum(hh.filter(function (h, i) { return px[i] > minh; }));
    px = px.map(function (v, i) { return v <= minh ? minh : hh[i] / big * rest; }); }
  var o = '<svg viewBox="0 0 600 ' + (y0 + Ht + 34) + '" xmlns="http://www.w3.org/2000/svg" font-family="Inter,Arial,sans-serif">';
  o += '<text x="' + x0 + '" y="' + (y0 - dy - 12) + '" font-size="15" font-weight="800" fill="' + acc + '" letter-spacing=".04em">' + esc(sd[0]) + '</text>';
  var c0 = CC[Ls[0][0]] || CC.p, y = y0;
  o += '<path d="M' + x0 + ' ' + y0 + 'L' + (x0 + dx) + ' ' + (y0 - dy) + 'L' + (x0 + w + dx) + ' ' + (y0 - dy) + 'L' + (x0 + w) + ' ' + y0 + 'Z" fill="' + c0[1] + '"/>';
  Ls.forEach(function (x, i) {
    var h = px[i], c = CC[x[0]] || CC.p, yy = y.toFixed(1), yh = (y + h).toFixed(1);
    o += '<rect x="' + x0 + '" y="' + yy + '" width="' + w + '" height="' + h.toFixed(1) + '" fill="' + c[0] + '"/>';
    o += '<path d="M' + (x0 + w) + ' ' + yy + 'L' + (x0 + w + dx) + ' ' + (y - dy).toFixed(1) + 'L' + (x0 + w + dx) + ' ' + (y - dy + h).toFixed(1) + 'L' + (x0 + w) + ' ' + yh + 'Z" fill="' + c[2] + '"/>';
    if (x[0] === 's') { var nc = 9, cw = w / nc, ch = h - 16;
      for (var j = 0; j < nc; j++) { var cx = x0 + j * cw + 4, mid = cx + (cw - 8) / 2, zz = 'M' + (mid - 6) + ' ' + (y + 10).toFixed(1);
        for (var t = 1; t <= 10; t++) zz += 'L' + (mid + (t % 2 ? 6 : -6)) + ' ' + (y + 10 + t * (ch - 4) / 10).toFixed(1);
        o += '<rect x="' + cx.toFixed(1) + '" y="' + (y + 5).toFixed(1) + '" width="' + (cw - 8).toFixed(1) + '" height="' + (h - 10).toFixed(1) + '" rx="7" fill="#f7f9fb" stroke="#c3ccd4"/><path d="' + zz + '" fill="none" stroke="#4a5b6e" stroke-width="1.3"/>'; }
      for (var u = 0; u < 3; u++) { var sx = x0 + w + 18 + u * 22, zz2 = 'M' + sx + ' ' + (y - dy * (18 + u * 22) / dx + 12).toFixed(1);
        for (var t2 = 1; t2 <= 8; t2++) zz2 += 'L' + (sx + (t2 % 2 ? 5 : -5)) + ' ' + (y - dy * (18 + u * 22) / dx + 12 + t2 * (h - 26) / 8).toFixed(1);
        o += '<path d="' + zz2 + '" fill="none" stroke="#5d6c7c" stroke-width="1.1" opacity=".8"/>'; } }
    else for (var d = 0; d < Math.min(60, h * 2.2); d++) o += '<circle cx="' + (x0 + 5 + (d * 53) % (w - 10)) + '" cy="' + (y + 2 + (d * 13) % Math.max(2, h - 4)).toFixed(1) + '" r="' + (x[0] === 'k' ? 1.3 : 0.9) + '" fill="' + (x[0] === 'k' ? '#6b4221' : '#4f7f99') + '" opacity=".45"/>';
    var cy = (y + h / 2).toFixed(1);
    o += '<line x1="' + (x0 - 22) + '" y1="' + cy + '" x2="' + x0 + '" y2="' + cy + '" stroke="' + acc + '" stroke-width="1.2"/><circle cx="' + (x0 - 32) + '" cy="' + cy + '" r="12" fill="' + acc + '"/><text x="' + (x0 - 32) + '" y="' + (+cy + 4.5) + '" fill="#fff" font-size="13" font-weight="800" text-anchor="middle">' + (i + 1) + '</text>';
    y += h;
  });
  o += '<text x="' + x0 + '" y="' + (y + 26) + '" font-size="15" font-weight="800" fill="' + acc + '" letter-spacing=".04em">' + esc(sd[1]) + '</text>';
  return o + '</svg>';
}
function cardList(r) { var acc = ACC[C.cat]; return '<div class="cl">' + cardLayers(r).map(function (x, i) { return '<div><i style="background:' + acc + '">' + (i + 1) + '</i><s style="background:' + (CC[x[0]] || CC.p)[0] + '"></s><b>' + CNAME[x[0]] + '</b><em>' + x[1] + '</em></div>'; }).join('') + '</div>'; }
function cardFull(r, q) {
  var p = PRE(C.preset), acc = ACC[C.cat], all = C.top.concat(C.cat === 'top' ? [] : C.bot), hasK = all.indexOf('k') >= 0, opt = all.filter(function (t) { return t === 'l' || t === 'm'; });
  var kind = { spr: 'Независимые пружины', ppu: 'Беспружинный матрас', top: 'Топпер' }[C.cat], blk = Math.round((C.H - 2 * (C.fabTh || 1)) * 10) / 10;
  var steps = ['Сверьте размер ' + C.W + '×' + C.L + ' и высоту ' + C.H + ' см с заказом.', C.cat === 'spr' ? 'Соберите блок. Термовойлок уложите с обеих сторон пружин, по периметру — еврокаркас (боковина ППУ).' : 'Соберите блок, сверяя слои по схеме.', 'Проверьте раскладку и края. Установите чехол: ' + K.FAB[C.fab].name.toLowerCase() + ' ' + ftx(C.fabTh || 1) + ' с каждой стороны.'];
  return '<div class="ac" style="--acc:' + acc + '"><div class="ac-k">Инструкция по сборке / ' + kind + '</div><div class="ac-h"><h2>' + esc(p ? p.name + extras(p) : 'Свой состав') + '</h2><span>' + C.W + '×' + C.L + ' · ' + C.H + ' см' + (q > 1 ? ' · ' + q + ' шт' : '') + '</span></div>' +
    '<div class="ac-g"><div class="ac-p"><h3>Разрез матраса</h3><div class="ac-s">Схема без масштаба · чехол условно снят</div>' + cardSvg(r) +
    '<div class="ac-b">Высота блока до чехла — ' + blk + ' см.' + (r.spring ? ' Пружина ' + r.spring + ' см.' : '') + ' Ткань: ' + K.FAB[C.fab].name.toLowerCase() + ' ' + ftx(C.fabTh || 1) + ', узор ' + C.pat + '. ППУ ' + (C.dens || 20) + ' плотности.</div>' +
    (hasK ? '<div class="ac-n"><b>Кокосовая койра</b>Один лист — ' + TH().coco + ' см. При двойном или тройном кокосе уточните по заказу число листов и их раскладку до раскроя.</div>' : '') + '</div>' +
    '<div class="ac-p"><h3>Слои сверху вниз</h3>' + cardList(r) + '<h3>Порядок сборки</h3><ol>' + steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
    (opt.length ? '<div class="ac-o"><b>Опция под тканью чехла</b><div>' + (all.indexOf('l') >= 0 ? 'Латекс — ' + TH().lat + ' см' : '') + (all.indexOf('l') >= 0 && all.indexOf('m') >= 0 ? ' / ' : '') + (all.indexOf('m') >= 0 ? 'Memory Foam — ' + TH().mem + ' см' : '') + '</div>Приклейте к наружному слою с указанной в заказе стороны. Сохраните все базовые слои. Затем установите чехол.</div>' : '') +
    (r.foam > 0 ? '<div class="ac-s" style="margin-top:12px">Толщину ППУ подбирайте под высоту матраса: сейчас ' + r.foam + ' см всего.</div>' : '') + '</div></div>' +
    '<div class="ac-f"><span>Цех матрасов</span><span>Карточка сборки · ' + new Date().toLocaleDateString('ru-RU') + '</span></div></div>';
}
function lightboxHtml(html) { var lb = document.createElement('div'); lb.className = 'lb'; lb.innerHTML = '<div class="lbc">' + html + '</div><button type="button" aria-label="Закрыть">×</button>'; lb.onclick = function () { lb.remove(); }; document.body.appendChild(lb); }
// главное окно: живое фото модели (если есть), 3D или карточка сборки
function viewPaint() {
  var p = PRE(C.preset), ph = p ? PH[p.id] || [] : [], tabs = [];
  if (ph.indexOf('sk') >= 0) tabs.push(['sk', 'Фото']);
  tabs.push(['3d', '3D']);
  tabs.push(['card', 'Карточка сборки']);
  if (!VIEW || !tabs.some(function (t) { return t[0] === VIEW; })) VIEW = tabs[0][0];
  var vt = $('#vt'); if (!vt) return;
  vt.innerHTML = tabs.length > 1 ? tabs.map(function (t) { return '<button type="button" data-view="' + t[0] + '" aria-pressed="' + (VIEW === t[0]) + '">' + t[1] + '</button>'; }).join('') : '';
  $$('[data-view]', vt).forEach(function (b) { b.onclick = function () { VIEW = b.dataset.view; viewPaint(); }; });
  var im = $('#phv'), cv = $('#cv3d'), cd = $('#cardv'), is3d = VIEW === '3d', isc = VIEW === 'card';
  im.hidden = is3d || isc; cd.hidden = !isc; if (cv) cv.style.visibility = is3d ? 'visible' : 'hidden';
  $('#bx').hidden = !is3d; $('#nm3d').hidden = isc;
  if (isc) { var r = lastR; cd.innerHTML = r && !r.err ? '<div class="cm">' + cardSvg(r) + cardList(r) + '</div>' : ''; cd.onclick = function () { if (lastR && !lastR.err) lightboxHtml(cardFull(lastR, Math.max(1, Math.round(num(C.qty) || 1)))); }; }
  else if (!is3d) { im.src = img(VIEW + '-' + p.id + '.jpg'); im.className = 'phv phv-' + VIEW; im.onclick = function () { lightbox(im.src, p.name); }; }
  $('.stage').classList.toggle('photo', !is3d);
}
function changed(p) { return p && (p.top.join() !== C.top.join() || (C.cat !== 'top' && p.bot.join() !== C.bot.join())); }
function extras(p) { // что добавлено к модели галочками — для названия
  if (!changed(p)) return ''; var a = K.parse(p.top), b = K.parse(p.cat === 'top' ? [] : p.bot), t = K.parse(C.top), u = K.parse(C.cat === 'top' ? [] : C.bot), r = [];
  [['l', 'латекс'], ['m', 'мемори']].forEach(function (x) { var n = (t[x[0]] ? 1 : 0) + (u[x[0]] ? 1 : 0), o = (a[x[0]] ? 1 : 0) + (b[x[0]] ? 1 : 0); if (n !== o) r.push(n ? x[1] + (C.cat === 'top' ? '' : n === 2 ? ' 2 стор.' : ' 1 стор.') : 'без ' + x[1]); });
  if (t.k !== a.k || u.k !== b.k) r.push('кокос ' + t.k + (C.cat === 'top' ? '' : '/' + u.k));
  if (t.p !== a.p || u.p !== b.p) r.push(t.p || u.p ? 'ППУ ' + [t.p ? 'верх' : '', u.p ? 'низ' : ''].filter(Boolean).join('+') : 'без ППУ');
  return r.length ? ' + ' + r.join(', ') : ' (изм.)';
}
function title() { var p = PRE(C.preset); return (p ? p.name + extras(p) : 'Свой состав') + ' · ' + C.W + '×' + C.L + ' · ' + C.H + ' см'; }
function update() {
  try { localStorage.setItem('pm_calc2', JSON.stringify(C)); } catch (e) {}
  var o = { cat: C.cat, W: +C.W, L: +C.L, H: +C.H, top: C.top, bot: C.bot, spring: C.spring, sprH: num(C.sprH), sprP: num(C.sprP), fab: C.fab, fabTh: C.fabTh || 1, pat: C.pat, dens: C.dens || 20 };
  var r = K.calc(o, P, TH()); lastR = r;
  ['W', 'L', 'H'].forEach(function (k) { var e = $('#f-' + k); if (e) e.classList.toggle('bad', !!(r.err && new RegExp({ W: 'Ширина', L: 'Длина', H: 'Высота|высоты' }[k]).test(r.err))); });
  var p = PRE(C.preset), name = title(), q = Math.max(1, Math.round(num(C.qty) || 1)), res = $('#res');
  var sm = $('#stmsg'); sm.hidden = !r.err; sm.textContent = r.err || '';
  $('.stage').classList.toggle('dim', !!r.err);
  var sn = $('#sprnote');
  var pb = $('#pbar');
  if (pb) pb.innerHTML = r.err ? '<div class="pb-err">' + esc(r.err) + '</div>' : '';
  if (r.err) {
    res.innerHTML = '<div class="rhead"><div class="rname">' + esc(name) + '</div></div><div class="err">' + esc(r.err) + '</div>';
    if (sn) sn.textContent = '';
    VIEW = '3d'; viewPaint(); panelPaint(false);
    return;
  }
  var m = C.mk === '' ? MK(C.cat) : (num(C.mk) || 0) / 100, c = r.cost, pr = Math.round(c * (1 + m)), k = kaspiCalc(c, q);
  var sub = [p && p.kg ? 'нагрузка ' + p.kg + ' кг' : '', p && p.life ? 'срок ' + p.life + ' лет' : '', r.spring ? 'пружина ' + r.spring + ' см' + (C.spring === 'x' ? ' (своя)' : '') : '', K.FAB[C.fab].name.toLowerCase() + ' ' + ftx(C.fabTh || 1) + '', 'ППУ ' + (C.dens || 20)].filter(Boolean).join(' · ');
  res.innerHTML = '<div class="rhead"><div class="rname">' + esc(name) + (q > 1 ? ' · ' + q + ' шт' : '') + '</div><div class="rsub">' + esc(sub) + '</div></div>' +
    (r.warn.length ? '<div class="warn wsm" title="' + esc(r.warn.join('\n')) + '">' + r.warn.map(function (w) { return '<p>⚠ ' + esc(w) + '</p>'; }).join('') + '</div>' : '') +
    '<div class="prices"><div><span>Себестоимость</span><b>' + fmt(c * q) + '</b></div><div class="main"><span>Опт (+' + Math.round(m * 1000) / 10 + '%)</span><b>' + fmt(pr * q) + '</b></div><div><span>Kaspi — не ниже</span><b>' + fmt(k.min * q) + '</b></div></div>' +
    '<div class="acts noprint"><button class="btn" id="card">Карточка сборки</button><button class="btn g" id="cp">Скопировать</button><button class="btn g" id="xs">В Excel</button></div>';
  if (pb) pb.innerHTML = '<div><span>Себестоимость</span><b>' + fmt(c * q) + '</b></div><div class="main"><span>Опт</span><b>' + fmt(pr * q) + '</b></div><div><span>Kaspi от</span><b>' + fmt(k.min * q) + '</b></div>';
  $('#card').onclick = function () { printCard(r, q); };
  $('#cp').onclick = function () {
    var t = name + (q > 1 ? ', ' + q + ' шт' : '') + '\nСлои сверху вниз: ' + r.down.filter(function (x) { return x[0] !== 'f'; }).map(function (x) { return K.NAME[x[0]].toLowerCase() + ' ' + (Math.round(x[1] * 10) / 10) + ' см'; }).join(', ') +
      '\nТкань: ' + K.FAB[C.fab].name.toLowerCase() + ' ' + ftx(C.fabTh || 1) + '\nСебестоимость: ' + fmt(c * q) + '\nОпт: ' + fmt(pr * q) + '\nKaspi не ниже: ' + fmt(k.min * q);
    t = tr(t); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('Скопировано'); }, function () { prompt(tr('Скопируйте расчёт:'), t); });
  };
  $('#xs').onclick = function () {
    try { var wb = XLSX.utils.book_new(), rows = [['Позиция', name], ['Количество', q], [], ['Статья', 'Объём', 'Сумма, ₸']].concat(r.items.map(function (x) { return [x.name, x.d, Math.round(x.sum)]; })).concat([[], ['Себестоимость 1 шт', '', Math.round(c)], ['Наценка, %', '', Math.round(m * 1000) / 10], ['Опт 1 шт', '', pr], ['Kaspi не ниже 1 шт', '', k.min], ['Итого опт', '', pr * q]]);
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows.map(function (r) { return r.map(function (x) { return typeof x === 'string' ? tr(x) : x; }); })), tr('Расчёт')); XLSX.writeFile(wb, 'Расчёт_' + C.W + 'x' + C.L + 'x' + C.H + '.xlsx'); toast('Файл выгружен'); } catch (e) { toast('Не удалось выгрузить'); }
  };
  if (sn) sn.textContent = r.spring ? 'будет ' + r.spring + ' см' : '';
  var Ht = r.layers.reduce(function (s, x) { return s + x[1]; }, 0), key = JSON.stringify([C.W, C.L, C.H, r.layers, C.fab, C.pat]);
  if (ctl3d && key !== last3d) { last3d = key; ctl3d.set({ W: Math.max(40, +C.W), L: Math.max(90, +C.L), H: Ht, layers: r.layers, fab: C.fab, pat: C.pat }); }
  $('#nm3d').textContent = name;
  viewPaint(); panelPaint(false);
}
function printCard(r, q) {
  $('#pcard').innerHTML = cardFull(r, q);
  var st = document.createElement('style'); st.textContent = '@page{size:A4 landscape;margin:8mm}'; document.head.appendChild(st);   // альбомный лист только для карточки
  document.body.classList.add('print-card');
  setTimeout(function () { window.print(); document.body.classList.remove('print-card'); st.remove(); }, 60);
}

/* ---------- Продажа на Kaspi: цена → чистая прибыль, и минимальная цена без убытка ---------- */
var KS = Object.assign({ price: '', dl: 'z' }, (function () { try { return JSON.parse(localStorage.getItem('pm_kaspi')) || {}; } catch (e) { return {}; } })());
function kaspiCalc(c, q) {
  var com = P('X_KASPI') / 100, dl = KS.dl === 'z' ? P(C.cat === 'top' ? 'X_DLT' : 'X_DLM') : 0;
  var min = Math.ceil((c + dl) / (1 - com) / 100) * 100, pr = num(KS.price);
  var res = { com: com, dl: dl, min: min };
  if (pr) { res.pr = pr; res.fee = pr * com; res.net = pr - res.fee - dl - c; }
  return res;
}
function kaspiHtml(c, q) {
  var k = kaspiCalc(c, q);
  return '<div class="kaspi"><div class="lab">Продажа на Kaspi <b>за 1 шт</b></div>' +
    '<div class="row2"><div class="fld" style="padding-right:12px"><label for="i-kp">Цена на Kaspi, ₸</label><input id="i-kp" inputmode="decimal" placeholder="' + k.min + '" value="' + esc(KS.price) + '"></div>' +
    '<div class="seg" style="align-content:center">' + opt('kdl', 'z', KS.dl, 'Zammler', fmt(P(C.cat === 'top' ? 'X_DLT' : 'X_DLM'))) + opt('kdl', 'c', KS.dl, 'Город', 'без доставки') + '</div></div>' +
    '<div id="kout" style="margin-top:10px">' + kaspiOut(k) + '</div></div>';
}
function kaspiOut(k) {
  var h = '<div class="items">';
  if (k.pr) h += '<div class="it"><span>Комиссия Kaspi ' + Math.round(k.com * 1000) / 10 + '%</span><b>−' + fmt(k.fee) + '</b></div>' + (k.dl ? '<div class="it"><span>Доставка</span><b>−' + fmt(k.dl) + '</b></div>' : '') +
    '<div class="it"><span>Чистая прибыль</span><b style="color:' + (k.net < 0 ? 'var(--bad)' : 'var(--ok)') + '">' + fmt(k.net) + '</b></div>';
  h += '<div class="it"><span>Минимальная цена без убытка</span><b>' + fmt(k.min) + '</b></div></div>';
  if (k.pr && k.net < 0) h += '<div class="err" style="margin-top:8px">Продажа в минус. Поставьте цену не ниже ' + fmt(k.min) + '.</div>';
  return h;
}
function bindKaspi(c, q) {
  var inp = $('#i-kp'); if (!inp) return;
  inp.oninput = function () { KS.price = inp.value; try { localStorage.setItem('pm_kaspi', JSON.stringify(KS)); } catch (e) {} $('#kout').innerHTML = kaspiOut(kaspiCalc(c, q)); };
  $$('[data-kdl]').forEach(function (b) { b.onclick = function () { KS.dl = b.dataset.kdl; try { localStorage.setItem('pm_kaspi', JSON.stringify(KS)); } catch (e) {} update(); }; });
}

/* ---------- Прайс-лист: ① матрасы по тканям и высотам, ② доплата за латекс и мемори ---------- */
var PL = Object.assign({ sizes: [80, 90, 140, 160, 180, 200], H: { spr: [19, 23, 26, 30], ppu: [10, 15, 20, 25], top: [3, 5, 8] }, mode: 'price', fab: 'all', fth: 1, only: '', sec: 'mat' }, (function () { try { return JSON.parse(localStorage.getItem('pm_pl2')) || {}; } catch (e) { return {}; } })());
function plSave() { try { localStorage.setItem('pm_pl2', JSON.stringify(PL)); } catch (e) {} }
function list(s) { return String(s).split(/[^\d.]+/).map(Number).filter(function (x) { return x > 0; }); }
function plVal(p, w, x, fab) {
  var r = K.calc({ cat: p.cat, W: w, L: 200, H: x, top: p.top, bot: p.bot, spring: 'auto', fab: fab, fabTh: PL.fth || 1, dens: p.dens || 20 }, P, TH());
  return r.err ? null : Math.round(PL.mode === 'cost' ? r.cost : r.cost * (1 + MK(p.cat)));
}
function plFabs() { return PL.fab === 'all' ? ['jac', 'vis', 'syn'] : [PL.fab]; }
// доплата за один слой (одну сторону): объём × цена за м³ (+ наценка, если «цена оптом»)
function addon(id, th, w) { var c = th / 100 * w / 100 * 2 * P(id); return Math.round(PL.mode === 'cost' ? c : c * (1 + MK('spr'))); }
function fl(k, label, val) { return '<div class="fld" style="padding-right:12px"><label>' + label + '</label><input data-pl="' + k + '" value="' + val.join(', ') + '" style="font-size:15px"></div>'; }
function listTab() {
  var v = $('#view'), date = new Date().toLocaleDateString('ru-RU'), t = TH();
  var h = '<div class="printhead"><h2>Прайс-лист — ' + (PL.mode === 'cost' ? 'себестоимость' : 'цены оптом') + '</h2><div>от ' + date + ' · цены в тенге за 1 шт · длина 200 см · ткань ' + ftx(PL.fth || 1) + '</div></div>' +
    '<div class="card noprint"><div class="pl-h"><div class="seg">' + opt('sec', 'mat', PL.sec, '① Матрасы') + opt('sec', 'add', PL.sec, '② Латекс и мемори') + '</div>' +
    '<div class="seg">' + opt('mode', 'price', PL.mode, 'Цена оптом') + opt('mode', 'cost', PL.mode, 'Себестоимость') + '</div></div>' +
    (PL.sec === 'mat' ? '<div class="pl-h"><div class="seg">' + [['', 'Все'], ['spr', 'Матрасы'], ['top', 'Топперы']].map(function (c) { return opt('only', c[0], PL.only, c[1]); }).join('') + '</div>' +
      '<div class="seg">' + opt('plfab', 'all', PL.fab, 'Все ткани') + ['jac', 'vis', 'syn'].map(function (k) { return opt('plfab', k, PL.fab, K.FAB[k].name); }).join('') + '</div>' +
      '<div class="seg">' + [1, 1.5, 2].map(function (n) { return opt('fth', n, PL.fth || 1, 'Ткань ' + ftx(n)); }).join('') + '</div></div>' +
      '<div class="row2" style="grid-template-columns:repeat(4,1fr);margin-top:6px">' + fl('sizes', 'Ширины (длина 200)', PL.sizes) + fl('spr', 'Высоты пружинных', PL.H.spr) + fl('ppu', 'Высоты ППУ', PL.H.ppu) + fl('top', 'Высоты топперов', PL.H.top) + '</div>' : '') +
    '<div class="btns"><button class="btn" id="pp">Распечатать / PDF</button><button class="btn g" id="px">Скачать Excel</button></div>' +
    '<div class="sub" style="margin-top:8px">' + (PL.sec === 'mat' ? 'Нажмите на цену, чтобы открыть расчёт. «—» — такой размер не собирается по правилам.' : 'Доплата за один слой с одной стороны. С двух сторон — в два раза больше.') + '</div></div>';
  if (PL.sec === 'mat') {
    MODELS().filter(function (p) { return !PL.only || (PL.only === 'top' ? p.cat === 'top' : p.cat !== 'top'); }).forEach(function (p) {
      var hs = PL.H[p.cat];
      h += '<div class="card pl pt-' + p.cat + '"><div class="ptt"><b>' + esc(p.name) + '</b><span>' + { spr: 'пружинный', ppu: 'беспружинный', top: 'топпер' }[p.cat] + ' · ' + desc(p) + '</span></div><div class="tbl"><table class="ptab"><thead><tr><th>Размер</th>' + hs.map(function (x) { return '<th>' + x + ' см</th>'; }).join('') + '</tr></thead><tbody>';
      plFabs().forEach(function (fab) {
        h += '<tr class="fb"><td colspan="' + (hs.length + 1) + '">' + K.FAB[fab].name + ' <small>' + ftx(PL.fth || 1) + '</small></td></tr>' +
          PL.sizes.map(function (w) { return '<tr><td>' + w + '×200</td>' + hs.map(function (x) { var val = plVal(p, w, x, fab); return val == null ? '<td class="na">—</td>' : '<td class="click" data-go="' + p.id + ':' + w + ':' + x + ':' + fab + '">' + fmt(val) + '</td>'; }).join('') + '</tr>'; }).join('');
      });
      h += '</tbody></table></div></div>';
    });
  } else {
    [['X_LAT', 'Латекс', t.lat, 'упругий и долговечный, точечная поддержка'], ['X_MEM', 'Мемори (память формы)', t.mem, 'подстраивается под тело, снимает давление']].forEach(function (a) {
      h += '<div class="card pl pt-top"><div class="ptt"><b>' + a[1] + ' ' + a[2] + ' см</b><span>' + a[3] + '</span></div><div class="tbl"><table class="ptab"><thead><tr><th>Размер</th><th>Одна сторона</th><th>Две стороны</th></tr></thead><tbody>' +
        PL.sizes.map(function (w) { var x = addon(a[0], a[2], w); return '<tr><td>' + w + '×200</td><td>' + fmt(x) + '</td><td>' + fmt(x * 2) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
    });
  }
  v.innerHTML = h;
  $$('[data-pl]', v).forEach(function (e) { e.onchange = function () { var l = list(e.value); if (!l.length) return; if (e.dataset.pl === 'sizes') PL.sizes = l; else PL.H[e.dataset.pl] = l; plSave(); listTab(); }; });
  [['only', 'only'], ['mode', 'mode'], ['plfab', 'fab'], ['sec', 'sec'], ['fth', 'fth']].forEach(function (k) { $$('[data-' + k[0] + ']', v).forEach(function (b) { b.onclick = function () { PL[k[1]] = k[0] === 'fth' ? +b.dataset[k[0]] : b.dataset[k[0]]; plSave(); listTab(); }; }); });
  $$('[data-go]', v).forEach(function (td) { td.onclick = function () { var s = td.dataset.go.split(':'), pp = PRE(s[0]); C.preset = pp.id; C.cat = pp.cat; C.top = pp.top.slice(); C.bot = pp.bot.slice(); C.dens = pp.dens || 20; C.spring = 'auto'; C.W = +s[1]; C.L = 200; C.H = +s[2]; C.fab = s[3]; C.fabTh = PL.fth || 1; tab = 'calc'; render(); $('#i-W').value = C.W; $('#i-L').value = C.L; $('#i-H').value = C.H; paint(); }; });
  $('#pp').onclick = function () { window.print(); };
  $('#px').onclick = exportList;
}
function desc(p) { var nm = { k: 'кокос', p: 'ППУ', m: 'мемори', l: 'латекс' }, f = function (a) { return a.length ? a.map(function (t) { return nm[t]; }).join(' + ') : '—'; };
  return (p.cat === 'top' ? f(p.top) : 'верх: ' + f(p.top) + ' · низ: ' + f(p.bot)) + (p.dens ? ' · ППУ ' + p.dens + ' плотн.' : ''); }
// Excel с оформлением: шапка цветом, полосы по строкам, рамки, ткани отдельной строкой, цены с ₸
var XC = { spr: ['1F4E79', 'DDEBF7', 'F3F8FD'], ppu: ['13645A', 'D5EFEA', 'F1FAF8'], top: ['8A4B12', 'F8E5CF', 'FDF6EE'] };
function xb(c) { var t = { style: 'thin', color: { rgb: c || 'A6B8CC' } }; return { top: t, bottom: t, left: t, right: t }; }
function xsheet(blocks, title, cols) {
  // blocks: [{ cat, name, sub, head:[...], groups:[{ label, rows:[[size, v1, v2…]] }] }]
  var aoa = [[title], []], st = {}, merges = [{ s: { r: 0, c: 0 }, e: { r: 0, c: cols - 1 } }], R = 2;
  var put = function (r, c, s) { st[XLSX.utils.encode_cell({ r: r, c: c })] = s; };
  put(0, 0, { font: { bold: true, sz: 16, color: { rgb: '1B2733' } } });
  blocks.forEach(function (b) {
    var cc = XC[b.cat] || XC.spr;
    aoa.push([b.name + (b.sub ? '   ·   ' + b.sub : '')]); merges.push({ s: { r: R, c: 0 }, e: { r: R, c: cols - 1 } });
    for (var c = 0; c < cols; c++) put(R, c, { font: { bold: true, sz: 15, color: { rgb: 'FFFFFF' } }, fill: { fgColor: { rgb: cc[0] } }, alignment: { vertical: 'center' }, border: xb(cc[0]) });
    R++;
    aoa.push(b.head.concat(Array(Math.max(0, cols - b.head.length)).fill('')));
    for (c = 0; c < cols; c++) put(R, c, { font: { bold: true, sz: 12, color: { rgb: '1B2733' } }, fill: { fgColor: { rgb: cc[1] } }, alignment: { horizontal: c ? 'center' : 'left' }, border: xb() });
    R++;
    b.groups.forEach(function (g) {
      if (g.label) { aoa.push([g.label]); merges.push({ s: { r: R, c: 0 }, e: { r: R, c: cols - 1 } });
        for (c = 0; c < cols; c++) put(R, c, { font: { bold: true, sz: 13, color: { rgb: cc[0] } }, fill: { fgColor: { rgb: 'FFFFFF' } }, border: xb() }); R++; }
      g.rows.forEach(function (row, i) {
        aoa.push(row);
        for (c = 0; c < cols; c++) put(R, c, { font: { sz: 12, bold: !c, color: { rgb: '1B2733' } }, fill: { fgColor: { rgb: i % 2 ? cc[2] : 'FFFFFF' } }, alignment: { horizontal: c ? 'right' : 'left' }, border: xb(), numFmt: c ? '#,##0 "₸"' : undefined });
        R++;
      });
    });
    aoa.push([]); R++;
  });
  aoa = aoa.map(function (r) { return r.map(function (x) { return typeof x === 'string' ? tr(x) : x; }); });
  var ws = XLSX.utils.aoa_to_sheet(aoa);
  Object.keys(st).forEach(function (k) { if (!ws[k]) ws[k] = { t: 's', v: '' }; ws[k].s = st[k]; if (st[k].numFmt && typeof ws[k].v === 'number') ws[k].z = st[k].numFmt; });
  ws['!merges'] = merges; ws['!cols'] = [{ wch: 16 }].concat(Array(cols - 1).fill({ wch: 15 }));
  ws['!rows'] = aoa.map(function (r, i) { return { hpt: i === 0 ? 26 : 20 }; });
  return ws;
}
function modelBlock(p) {
  var hs = PL.H[p.cat];
  return { cat: p.cat, name: p.name, sub: { spr: 'пружинный', ppu: 'беспружинный', top: 'топпер' }[p.cat] + ' · ' + desc(p), head: ['Размер'].concat(hs.map(function (x) { return x + ' см'; })),
    groups: plFabs().map(function (fab) { return { label: 'Ткань: ' + K.FAB[fab].name + ' ' + ftx(PL.fth || 1) + '', rows: PL.sizes.map(function (w) { return [w + '×200'].concat(hs.map(function (x) { var v2 = plVal(p, w, x, fab); return v2 == null ? '—' : v2; })); }) }; }) };
}
// листы прайс-листа (одни и те же для кнопки на вкладке «Прайс-лист» и для «Ещё» → «Выгрузить в Excel»)
function priceSheets(wb) {
  var head = 'Прайс-лист — ' + (PL.mode === 'cost' ? 'себестоимость' : 'цены оптом') + ', ₸ за 1 шт · длина 200 см · ' + new Date().toLocaleDateString('ru-RU');
  [['spr', 'Матрасы'], ['top', 'Топперы']].forEach(function (c) {
    var ms = MODELS().filter(function (p) { return c[0] === 'spr' ? p.cat !== 'top' : p.cat === c[0]; }); if (!ms.length) return;
    var cols = 1 + Math.max.apply(null, ms.map(function (p) { return PL.H[p.cat].length; }));
    XLSX.utils.book_append_sheet(wb, xsheet(ms.map(modelBlock), head, cols), tr(c[1]));
  });
  var t = TH();
  XLSX.utils.book_append_sheet(wb, xsheet([['X_LAT', 'Латекс ' + t.lat + ' см', t.lat], ['X_MEM', 'Мемори ' + t.mem + ' см', t.mem]].map(function (a) {
    return { cat: 'top', name: a[1], sub: (PL.mode === 'cost' ? 'себестоимость' : 'доплата оптом') + ' за слой', head: ['Размер', 'Одна сторона', 'Две стороны'], groups: [{ rows: PL.sizes.map(function (w) { var x = addon(a[0], a[2], w); return [w + '×200', x, x * 2]; }) }] };
  }), 'Латекс и мемори — ' + new Date().toLocaleDateString('ru-RU'), 3), tr('Латекс и мемори'));
}
function exportList() {
  try { var wb = XLSX.utils.book_new(); priceSheets(wb); XLSX.writeFile(wb, 'Прайс-лист_матрасы.xlsx'); toast('Файл выгружен'); } catch (e) { toast('Не удалось выгрузить'); }
}

/* ---------- Сырьё ---------- */
function usersCard() {
  return '<div class="card"><div class="lab">Логины и пароли <b>' + (S.users ? 'изменены' : 'стандартные') + '</b></div><div class="sub" style="margin-bottom:8px">Начальник может менять «Сырьё», остальные — только считать. Новый пароль — впишите и нажмите «Сохранить» у строки. Чтобы правки были в файле у всех — потом кнопка «Сохранить» вверху.</div><div class="tbl"><table class="medit"><thead><tr><th>Логин</th><th>Имя</th><th>Права</th><th>Новый пароль</th><th></th></tr></thead><tbody>' +
    USERS().map(function (u, i) { return '<tr data-ui="' + i + '"><td><input class="in" data-uf="login" value="' + esc(u.login) + '" autocapitalize="none"></td><td><input class="in" data-uf="name" value="' + esc(u.name || '') + '"></td><td><select class="in" data-uf="role"><option value="user"' + (u.role !== 'admin' ? ' selected' : '') + '>считать</option><option value="admin"' + (u.role === 'admin' ? ' selected' : '') + '>начальник (всё)</option></select></td><td><input class="in" data-uf="pw" type="password" autocomplete="new-password" placeholder="не менять"></td><td class="mb"><button type="button" class="btn" data-usv="' + i + '">Сохранить</button><button type="button" class="btn r" data-udel="' + i + '">Удалить</button></td></tr>'; }).join('') +
    '</tbody></table></div><div class="btns"><button type="button" class="btn g" id="u-add">Добавить логин</button></div></div>';
}
function bindUsers(v) {
  var all = function () { return USERS().map(function (x) { return Object.assign({}, x); }); };
  $$('[data-usv]', v).forEach(function (b) { b.onclick = function () {
    var i = +b.dataset.usv, tr = b.closest('tr'), us = all(), u = us[i], g = function (k) { return $('[data-uf="' + k + '"]', tr).value.trim(); };
    var l = g('login').toLowerCase(), pw = $('[data-uf="pw"]', tr).value;
    if (!/^[a-z0-9._-]{2,30}$/.test(l)) { toast('Логин: латиница и цифры, от 2 символов'); return; }
    if (us.some(function (x, k) { return k !== i && x.login === l; })) { toast('Такой логин уже есть'); return; }
    if (l !== u.login && !pw) { toast('При смене логина впишите пароль заново'); return; }
    if (pw && pw.length < 4) { toast('Пароль — от 4 символов'); return; }
    var was = u.login; u.login = l; u.name = g('name') || l; u.role = $('[data-uf="role"]', tr).value; if (pw) u.h = hp(l, pw);
    if (!us.some(function (x) { return x.role === 'admin'; })) { toast('Должен остаться хотя бы один начальник'); return; }
    S.users = us; save();
    if (ME && ME.login === was) { ME = u; try { localStorage.setItem('pm_auth', JSON.stringify({ login: u.login, h: u.h })); } catch (e) {} }
    toast('Логин «' + l + '» сохранён'); rawTab(); }; });
  $$('[data-udel]', v).forEach(function (b) { b.onclick = function () {
    var us = all(), i = +b.dataset.udel; if (ME && us[i].login === ME.login) { toast('Нельзя удалить себя'); return; }
    us.splice(i, 1); if (!us.some(function (x) { return x.role === 'admin'; })) { toast('Должен остаться хотя бы один начальник'); return; }
    S.users = us; save(); toast('Логин удалён'); rawTab(); }; });
  $('#u-add').onclick = function () { var us = all(), n = 1; while (us.some(function (x) { return x.login === 'user' + n; })) n++;
    us.push({ login: 'user' + n, name: 'Сотрудник ' + n, role: 'user', h: '' }); S.users = us; save(); toast('Добавлен user' + n + ' — задайте ему пароль'); rawTab(); };
}
function rawTab() {
  var t = TH(), v = $('#view');
  var h = '<div class="card savebar"><div><div class="lab">Сохранить все правки в файл</div><div class="sub">Скачается новый «Калькулятор_матрасов.html» — уже с вашими ценами, моделями и правилами. Открывайте его вместо старого (и на другом телефоне или компьютере). На этом устройстве правки и так сохраняются сами.</div></div><button type="button" class="btn" id="svh">Сохранить</button></div>' +
    '<div class="grid2"><div class="card"><div class="lab">Наценка</div><div class="sub" style="margin-bottom:10px">Можно вводить выражения, например 18500/30</div><div class="row2">' +
    '<div class="fld" style="padding-right:12px"><label>Матрасы, %</label><input data-mkk="mat" inputmode="decimal" value="' + Math.round(MK('spr') * 1000) / 10 + '"></div>' +
    '<div class="fld" style="padding-right:12px"><label>Топперы, %</label><input data-mkk="top" inputmode="decimal" value="' + Math.round(MK('top') * 1000) / 10 + '"></div></div></div>' +
    '<div class="card"><div class="lab">Толщины слоёв, см</div><div class="row2">' + [['coco', 'Кокос (один слой)'], ['mem', 'Мемори'], ['lat', 'Латекс'], ['bok', 'Боковина ППУ (еврокаркас)']].map(function (x) { return '<div class="fld" style="padding-right:12px"><label>' + x[1] + '</label><input data-th="' + x[0] + '" inputmode="decimal" value="' + t[x[0]] + '"></div>'; }).join('') + '</div></div></div>';
  var CN = { spr: 'пружинный', ppu: 'беспружинный', top: 'топпер' }, nm = { k: 'кокос', p: 'ППУ', m: 'мемори', l: 'латекс' }, sd = function (a) { return a.length ? a.map(function (x) { return nm[x]; }).join(' + ') : '—'; };
  h += '<div class="card"><div class="lab">Модели <b>' + (S.models ? 'изменены' : 'стандартные') + '</b></div><div class="sub" style="margin-bottom:8px">Это те же модели, что на «Расчёте» и в прайс-листе. Название, высота, нагрузка и срок — меняются здесь; кнопка «Состав» открывает модель на «Расчёте», чтобы поменять слои и нажать «Обновить».</div><div class="tbl"><table class="medit"><thead><tr><th>Название</th><th>Тип и состав</th><th>Высота</th><th>Нагрузка, кг</th><th>Срок, лет</th><th></th></tr></thead><tbody>' +
    MODELS().map(function (p, i) { return '<tr data-mi="' + i + '"><td><input class="in" data-mf="name" value="' + esc(p.name) + '"></td><td class="sub">' + CN[p.cat] + ' · ' + (p.cat === 'top' ? sd(p.top) : 'верх ' + sd(p.top) + ', низ ' + sd(p.bot)) + (p.dens ? ' · ППУ ' + p.dens : '') + '</td><td><input class="in" data-mf="H" inputmode="decimal" value="' + p.H + '"></td><td><input class="in" data-mf="kg" value="' + esc(p.kg || '') + '"></td><td><input class="in" data-mf="life" value="' + esc(p.life || '') + '"></td><td class="mb"><button type="button" class="btn g" data-medit="' + i + '">Состав</button><button type="button" class="btn r" data-mdel="' + i + '" aria-label="Удалить">Удалить</button></td></tr>'; }).join('') +
    '</tbody></table></div><div class="madd"><div class="lab">Добавить модель</div><div class="maddrow"><input class="in" id="ma-n" placeholder="Название, например Зима-лето Plus"><select class="in" id="ma-c"><option value="spr">пружинный</option><option value="ppu">беспружинный</option><option value="top">топпер</option></select><input class="in" id="ma-h" inputmode="decimal" placeholder="Высота, см"><select class="in" id="ma-k"><option value="1">кокос 1 слой</option><option value="0">без кокоса</option><option value="2">кокос 2 слоя</option><option value="3">кокос 3 слоя</option></select><button type="button" class="btn" id="ma-go">Добавить</button></div></div>' +
    '<div class="btns"><button type="button" class="btn g" id="m-reset">Вернуть стандартные модели</button></div></div>';
  var lim = K.LIM, sp = K.SPR, nf = function (k, v) { return '<input class="in" data-rl="' + k + '" inputmode="decimal" value="' + v + '">'; };
  h += '<div class="card"><div class="lab">Правила размеров и пружин <b>' + (S.rules ? 'изменены' : 'стандартные') + '</b></div><div class="tbl"><table class="redit"><tbody>' +
    '<tr><td>Ширина, см</td><td>от ' + nf('W0', lim.W[0]) + ' до ' + nf('W1', lim.W[1]) + '</td></tr>' +
    '<tr><td>Длина, см</td><td>от ' + nf('L0', lim.L[0]) + ' до ' + nf('L1', lim.L[1]) + '</td></tr>' +
    [['spr', 'Высота пружинного'], ['ppu', 'Высота беспружинного'], ['top', 'Высота топпера']].map(function (c) { return '<tr><td>' + c[1] + ', см</td><td>от ' + nf('H' + c[0] + '0', lim.H[c[0]][0]) + ' до ' + nf('H' + c[0] + '1', lim.H[c[0]][1]) + '</td></tr>'; }).join('') +
    [12, 14, 17].map(function (n) { return '<tr><td>Пружина ' + n + ' см — для матрасов</td><td>от ' + nf('S' + n + '0', sp[n].rng[0]) + ' до ' + nf('S' + n + '1', sp[n].rng[1]) + (n === 17 ? ', в исключение до ' + nf('S172', sp[17].max || 40) : '') + '</td></tr>'; }).join('') +
    '</tbody></table></div><div class="btns"><button type="button" class="btn g" id="r-reset">Вернуть стандартные правила</button></div></div>';
  RAWGRP.forEach(function (g) {
    h += '<div class="card"><div class="lab">' + esc(g[0]) + '</div>';
    g[1].map(function (id) { return rawBy[id]; }).filter(Boolean).forEach(function (r) {
      h += '<div class="rawrow"><div>' + esc(r.name) + (r.check && !S.raw[r.id] ? '<span class="tag">уточнить цену</span>' : '') + '</div><input class="in" data-r="' + r.id + '" inputmode="decimal" value="' + esc(S.raw[r.id] && S.raw[r.id].expr || P(r.id)) + '"></div>';
    });
    h += '</div>';
  });
  if (!canEdit()) h = '<div class="card lockbar"><div><div class="lab">🔒 Сырьё — только просмотр</div><div class="sub">Чтобы менять цены, модели и правила, введите пароль начальника.</div></div><form id="ulk"><input class="in" id="ulk-p" type="password" autocomplete="current-password" placeholder="Пароль начальника"><button class="btn" type="submit">Открыть</button></form></div>' + h;
  else h += usersCard();
  v.innerHTML = h; eyes(v);
  if (!canEdit()) {
    $$('input,select,button', v).forEach(function (e) { if (!e.closest('.lockbar')) e.disabled = true; });
    $('#ulk').onsubmit = function (e) { e.preventDefault(); var pw = $('#ulk-p').value, ok = USERS().some(function (u) { return u.role === 'admin' && hp(u.login, pw) === u.h; });
      if (!ok) { toast('Неверный пароль'); $('#ulk-p').value = ''; return; } UNLOCK = true; toast('Можно менять'); rawTab(); };
    return;
  }
  bindUsers(v);
  $('#svh').onclick = saveHtml;
  $$('[data-medit]', v).forEach(function (b) { b.onclick = function () { var m = MODELS()[+b.dataset.medit]; tab = 'calc'; PANEL = 'form'; render(); setPreset(m.id); VIEW = ''; paint(); panelPaint(true); }; });
  $('#ma-go').onclick = function () {
    var name = $('#ma-n').value.trim(), cat = $('#ma-c').value, Hh = num($('#ma-h').value), k = +$('#ma-k').value, side = []; for (var i = 0; i < k; i++) side.push('k');
    if (!name) { toast('Впишите название модели'); $('#ma-n').focus(); return; }
    if (Hh == null || isNaN(Hh)) Hh = cat === 'top' ? 5 : 20;
    if (!(Hh >= K.LIM.H[cat][0] && Hh <= K.LIM.H[cat][1])) { toast('Высота для этого типа: ' + K.LIM.H[cat][0] + '–' + K.LIM.H[cat][1] + ' см'); return; }
    var m = { id: 'u' + Date.now(), cat: cat, name: name, top: side.slice(), bot: cat === 'top' ? [] : side.slice(), H: Hh };
    if (cat !== 'spr') m.dens = 20;
    S.models = MODELS().map(function (x) { return Object.assign({}, x); }).concat([m]); save(); toast('Модель «' + name + '» добавлена — есть на «Расчёте» и в прайсе'); rawTab();
  };
  $$('[data-mkk]', v).forEach(function (e) { e.onchange = function () { var n = num(e.value); if (n != null && !isNaN(n)) { S.markup[e.dataset.mkk] = n / 100; save(); toast('Наценка сохранена'); $('#mkpill').textContent = 'Наценка: матрасы ' + Math.round(MK('spr') * 1000) / 10 + '%, топперы ' + Math.round(MK('top') * 1000) / 10 + '%'; } }; });
  $$('[data-mf]', v).forEach(function (e) { e.onchange = function () { var i = +e.closest('tr').dataset.mi, k = e.dataset.mf, ms = MODELS().map(function (x) { return Object.assign({}, x); }), val = e.value.trim();
    if (k === 'H') { var n = num(val); if (n == null || isNaN(n) || n <= 0) { toast('Введите высоту числом'); e.value = ms[i].H; return; } val = n; }
    ms[i][k] = val; S.models = ms; save(); toast('Модель сохранена'); }; });
  $$('[data-mdel]', v).forEach(function (b) { b.onclick = function () { var ms = MODELS().map(function (x) { return Object.assign({}, x); }), i = +b.dataset.mdel;
    if (ms.length < 2) { toast('Должна остаться хотя бы одна модель'); return; }
    var gone = ms.splice(i, 1)[0]; S.models = ms; save(); toast('Модель «' + gone.name + '» удалена'); rawTab(); }; });
  $('#m-reset').onclick = function () { S.models = null; save(); toast('Модели как по умолчанию'); rawTab(); };
  $$('[data-rl]', v).forEach(function (e) { e.onchange = function () {
    var g = function (k) { var x = $('[data-rl="' + k + '"]', v); return x ? num(x.value) : null; }, bad = false, pair = function (a, b) { var x = g(a), y = g(b); if (x == null || y == null || isNaN(x) || isNaN(y) || x <= 0 || y < x) bad = true; return [x, y]; };
    var r = { W: pair('W0', 'W1'), L: pair('L0', 'L1'), H: { spr: pair('Hspr0', 'Hspr1'), ppu: pair('Hppu0', 'Hppu1'), top: pair('Htop0', 'Htop1') }, SPR: {} };
    [12, 14].forEach(function (n) { r.SPR[n] = pair('S' + n + '0', 'S' + n + '1'); }); r.SPR[17] = pair('S170', 'S171').concat([g('S172') || 40]);
    if (bad) { toast('Проверьте: «от» должно быть меньше «до»'); return; }
    S.rules = r; save(); applyRules(); toast('Правила сохранены'); }; });
  $('#r-reset').onclick = function () { S.rules = null; save(); applyRules(); toast('Правила как по умолчанию'); rawTab(); };
  $$('[data-th]', v).forEach(function (e) { e.onchange = function () { var n = num(e.value); if (n != null && !isNaN(n) && n >= 0) { S.th[e.dataset.th] = n; save(); toast('Толщина сохранена'); } else e.value = TH()[e.dataset.th]; }; });
  $$('[data-r]', v).forEach(function (e) { e.onchange = function () { var n = num(e.value); if (n == null || isNaN(n) || n < 0) { toast('Введите число'); e.value = P(e.dataset.r); return; } S.raw[e.dataset.r] = { price: n, expr: /[+\-*/]/.test(e.value) ? e.value : null }; save(); toast('Сохранено, расчёты обновятся'); }; });
}

/* ---------- Как пользоваться ---------- */
var HELP = [
  ['Посчитать матрас за 10 секунд', ['На вкладке «Расчёт» выберите модель — нажмите на её карточку с фото.', 'Размер: нажмите кнопку (160×200 и т.д.) или впишите свою ширину и длину.', 'Высота ставится сама, как у модели. Нужна другая — впишите или потяните ползунок.', 'Дополнительные опции (блок 3): латекс и мемори — с одной или с двух сторон, кокос 1–3 слоя — с одной или с двух сторон. Нажали ещё раз — опция снимется.', 'Там же ткань (жаккард, вискоза, синтетика) толщиной 1, 1,5 или 2 см, пружина и плотность ППУ (по умолчанию 20).', 'Пружина: «как есть» — подберётся сама по высоте; 12, 14 или 17 — соберётся именно с ней; «своя» — для частных и оптовых заказов: впишите высоту пружины (например 13 или 16 см) и цену за 1 м.', 'Готово: справа (на телефоне — под фото) три цены. Всё на одном экране, крутить вниз не нужно.']],
  ['Что значат три цены', ['Себестоимость — во сколько матрас обходится цеху: материалы, работа, производство.', 'Опт партнёрам — себестоимость плюс наценка (сейчас 25%). Эту цену называйте мебельным салонам.', 'Kaspi — не ниже — минимальная цена на Kaspi, чтобы не уйти в минус с учётом комиссии 15% и доставки.']],
  ['Клиент хочет нестандартный состав', ['Под ценами откройте вкладку «Изменить состав».', 'Жёсткость верха и низа задаётся кокосом: низкая — без кокоса, средняя — 1 слой, выше средней — 2, жёсткая — 3.', 'Можно добавить ППУ под ткань, мемори или латекс — отдельно сверху и снизу. «Сделать низ как верх» — одинаковая жёсткость с двух сторон.', 'Там же узор ткани, количество штук и своя наценка для этого заказа.']],
  ['Ошибки и предупреждения', ['Красная рамка или красный текст — так собрать нельзя (например, слои не помещаются в высоту). Калькулятор подскажет, что поменять.', 'Жёлтый ⚠ — можно, но необычно: спецзаказ больше 200 см, перепутаны ширина и длина, слишком высокий матрас.']],
  ['Продажа на Kaspi', ['Вкладка «Kaspi» под ценами. Впишите цену, по которой ставите на Kaspi, и выберите доставку (Zammler или город).', 'Сразу видно комиссию, доставку и чистую прибыль. Красное — продажа в минус.']],
  ['Фото, 3D и карточка сборки', ['Над картинкой переключатели: «Фото» — настоящее фото модели, «3D» — модель по слоям (кнопка «Разобрать»), «Карточка сборки» — схема для цеха. Она рисуется из расчёта: поменяли высоту, пружину, кокос — карточка сразу другая.', 'Нажмите на фото — откроется на весь экран.', 'Кнопка «Карточка сборки» под ценами печатает лист для цеха под этот заказ: размер, высота, слои с толщинами.', 'Вкладка «Слои» — тот же состав списком, там же фото модели и карточка сборки. «Из чего цена» — себестоимость по статьям.']],
  ['Прайс-лист для партнёров', ['Вкладка «Прайс-лист», два раздела: ① матрасы — по каждой ткани и высоте, ② латекс и мемори — доплата за одну сторону по размерам.', 'Можно переключить «Цена оптом» / «Себестоимость» и ткань, поменять список размеров и высот.', 'Нажмите на цену — откроется её расчёт. «Распечатать / PDF» и «Скачать Excel» — чтобы отправить партнёру.']],
  ['Вход и пароли', ['При открытии калькулятор спрашивает логин и пароль. Логины выдаёт начальник.', 'Считать могут все. Менять «Сырьё» (цены, модели, правила, логины) — только начальник, или по паролю начальника на вкладке «Сырьё».', 'Выйти — «Ещё» → «Выйти».']],
  ['Цены сырья и наценка', ['Вкладка «Сырьё»: цены всех материалов, наценка и толщины слоёв. Поменяли цену — все расчёты сразу пересчитаются.', 'Оранжевая пометка «уточнить цену» — цена примерная, впишите настоящую.', 'Там же «Модели» (название, высота, нагрузка, срок, удалить) и «Правила» (допустимые размеры и какая пружина на какую высоту).', 'Новая модель: внизу блока «Модели» → «Добавить модель» (название, тип, высота, кокос). Кнопка «Состав» у модели открывает её на «Расчёте», там меняются слои → «Обновить».', 'Кнопка «Сохранить» вверху «Сырья» скачивает новый HTML-файл уже со всеми правками — открывайте его вместо старого, на любом устройстве.', 'Цены хранятся на этом телефоне или компьютере. Чтобы перенести на другой — «Ещё» → «Скачать копию», на другом — «Восстановить».']]
];
function helpTab() {
  $('#view').innerHTML = '<div class="help">' + HELP.map(function (h, i) { return '<div class="card"><div class="step"><i>' + (i + 1) + '</i>' + esc(h[0]) + '</div><ul>' + h[1].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>';
}

/* ---------- Ещё ---------- */
function moreTab() {
  $('#view').innerHTML = '<div class="grid2"><div class="card"><div class="lab">Excel</div><div class="sub">Выгрузить цены сырья и прайс-лист, или загрузить новые цены сырья из файла (лист «Сырье», как в вашей таблице).</div><div class="btns"><button class="btn" id="ex">Выгрузить в Excel</button><button class="btn g" id="im">Загрузить из Excel</button></div></div>' +
    '<div class="card"><div class="lab">Вход</div><div class="sub">Вы вошли как <b>' + esc(ME ? ME.name + ' (' + ME.login + ')' : '—') + '</b>' + (canEdit() ? ' · можно менять «Сырьё»' : ' · только расчёт') + '</div><div class="btns"><button class="btn g" id="lo">Выйти</button></div></div>' +
    '<div class="card"><div class="lab">Сохранить в файл</div><div class="sub">Новый HTML со всеми правками внутри — открыл, и всё уже сохранено.</div><div class="btns"><button class="btn" id="svh2">Сохранить HTML</button></div></div>' +
    '<div class="card"><div class="lab">Резервная копия</div><div class="sub">Правки сохраняются на этом устройстве. Копия нужна, чтобы перенести их на другой телефон или компьютер.</div><div class="btns"><button class="btn g" id="bj">Скачать копию</button><button class="btn g" id="rj">Восстановить</button></div></div>' +
    '<div class="card"><div class="lab">Как считается</div><div class="sub" style="line-height:1.6">Высота = ткань с двух сторон + кокос + мемори + латекс + пружина; остальное добирается поролоном по цене за 1 м³.<br>Пружина по высоте: 12 см — 14–18 см (исключение), 14 см — 16–23 см, 17 см — 18–30 см (до 40 в исключительных случаях).<br>Жёсткость стороны: низкая — без кокоса, средняя — 1, выше средней — 2, жёсткая — 3 слоя.</div></div>' +
    '<div class="card"><div class="lab">Сбросить всё</div><div class="sub">Вернуть цены сырья и толщины как в исходной таблице, наценку — 25%.</div><div class="btns"><button class="btn r" id="rst">Сбросить</button></div></div></div>' +
    '<div class="sub" style="text-align:center;margin-top:16px">' + (saveOK ? 'Данные хранятся на этом устройстве' : 'Внимание: браузер не даёт сохранять данные') + '</div>';
  $('#ex').onclick = function () {
    try { var wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(RAWV().map(function (x) { return [x.name, P(x.id)]; }).concat([['Наценка топпер', MK('top')], ['Наценка матрас', MK('spr')]])), 'Сырье');
      priceSheets(wb); XLSX.writeFile(wb, 'Калькулятор_матрасы.xlsx'); toast('Файл выгружен'); } catch (e) { toast('Не удалось выгрузить'); }
  };
  $('#im').onclick = guard(function () { $('#fx').click(); });
  $('#svh2').onclick = saveHtml;
  $('#lo').onclick = logout;
  $('#bj').onclick = function () { dl(new Blob([JSON.stringify(S)], { type: 'application/json' }), 'kalkulyator-backup.json'); };
  $('#rj').onclick = guard(function () { $('#fj').click(); });
  $('#rst').onclick = guard(function () { if (confirm(tr('Сбросить все правки цен, наценок и толщин?'))) { S = { v: 1, raw: {}, markup: Object.assign({}, MK_DEF), over: {}, th: {}, mkSet: true }; save(); applyRules(); toast('Сброшено'); render(); } });
}
var nn = function (s) { return String(s).toLowerCase().replace(/\s+/g, ' ').trim(); };
$('#fx').onchange = function (e) {
  var f = e.target.files[0]; e.target.value = ''; if (!f) return;
  f.arrayBuffer().then(function (buf) {
    var wb = XLSX.read(buf), sn = wb.SheetNames.filter(function (n) { return nn(n) === 'сырье' || nn(n) === 'сырьё'; })[0];
    if (!sn) { toast('Не нашёл лист «Сырье»'); return; }
    var rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1 }), n = 0;
    rows.forEach(function (r) { var name = nn(r[0] || ''), val = r[1]; if (!name || typeof val !== 'number') return;
      if (name === 'наценка топпер') { S.markup.top = val; n++; return; } if (name === 'наценка матрас') { S.markup.mat = val; n++; return; }
      if (name === nn('Пружина 1890 * 10000* 16')) name = nn('Пружина 1890 * 10000* 17');
      var it = RAW.filter(function (x) { return nn(x.name) === name; })[0]; if (it) { S.raw[it.id] = { price: val, expr: null }; n++; } });
    save(); toast('Обновлено значений: ' + n); render();
  }).catch(function () { toast('Не удалось прочитать файл'); });
};
$('#fj').onchange = function (e) { var f = e.target.files[0]; e.target.value = ''; if (!f) return; f.text().then(function (t) { var s = JSON.parse(t); if (s.v !== 1) throw 0; S = s; S.th = S.th || {}; S.mkSet = true; save(); applyRules(); toast('Восстановлено'); render(); }).catch(function () { toast('Неверный файл'); }); };
try { if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {}
render();
loginGate();
trAll();
})();
