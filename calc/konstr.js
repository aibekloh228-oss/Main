/* Конструктор матраса: считает себестоимость по составу слоёв.
   Логика (со слов руководителя и по карточкам сборки):
   • Высота матраса = ткань с двух сторон + кокос + мемори + латекс + пружина + поролон.
     Поролон добирает всю оставшуюся высоту и считается по объёму (цена за 1 м³).
   • Пружина подбирается по высоте: 12 см — для 14–18 см (исключение), 14 см — самая ходовая (16–23 см),
     17 см — от 18 до 30 см (в исключительных случаях до 40).
   • Жёсткость каждой стороны задаётся кокосом: низкая — без кокоса, средняя — 1, выше средней — 2, жёсткая — 3 слоя.
   • Мемори и латекс — премиальные слои под тканью, с одной или с двух сторон.
   • Состав стороны записывается списком «снаружи внутрь»: k — кокос, p — поролон, m — мемори, l — латекс.
     Например, Элит: сверху ['p','k'] — под тканью поролон, под ним кокос, дальше термовойлок и пружина.
   Цены сырья берутся из листа «Сырьё» (их можно менять в калькуляторе). */
var KONSTR = (function () {
  // толщины слоёв, см (можно поменять на вкладке «Сырьё» → «Толщины»)
  var TH = { fab: 1, coco: 1, mem: 4, lat: 2, bok: 8 };   // bok — толщина боковины ППУ (еврокаркаса), см   // по карточкам сборки: мемори 4 см, латекс 2 см
  var CATS = { spr: 'Пружинный', ppu: 'Беспружинный', top: 'Топпер' };
  var LIM = {
    W: [40, 250], Wn: [80, 200], L: [70, 250], Ln: [186, 200],   // по доске: длина 70–250, ширина 40–250
    H: { spr: [14, 40], ppu: [8, 40], top: [2, 10] },
    Hn: { spr: [16, 30], ppu: [10, 30], top: [3, 8] }
  };
  var SPR = {
    12: { raw: 'X_S12', rng: [14, 18], note: 'только в исключительном случае, для матрасов 14–18 см' },
    14: { raw: 'B11', rng: [16, 23], note: 'самая ходовая, для матрасов 16–23 см' },
    17: { raw: 'B12', rng: [18, 30], max: 40, note: 'для матрасов 18–30 см, в исключительных случаях до 40 см' }
  };
  var FAB = {
    syn: { name: 'Синтетика', raw: 'X_FS', raw15: 'X_FS15', raw2: 'X_FS2', d: 'Полностью синтетическая ткань. Практичная, износостойкая, легко чистится, держит форму и цвет.' },
    jac: { name: 'Жаккард', raw: 'B5', raw15: 'X_FJ15', raw2: 'X_FJ2', d: 'Самая популярная. 50% хлопок, 50% синтетика: прочность синтетики и приятное на ощупь плетение с узором.' },
    vis: { name: 'Вискоза', raw: 'X_FV', raw15: 'X_FV15', raw2: 'X_FV2', d: 'Мягкий трикотаж: хлопок с синтетикой. Тянется, дышит и ощущается как одежда. Премиальный вариант.' }
  };
  var FIRM = ['Низкая', 'Средняя', 'Выше средней', 'Жёсткая'];
  var NAME = { k: 'Кокосовая койра', p: 'ППУ', m: 'Мемори', l: 'Латекс', f: 'Термовойлок', s: 'Пружинный блок', q: 'Ткань чехла' };
  var RAW = [
    { id: 'X_KASPI', sec: 'Продажа на Kaspi', name: 'Комиссия Kaspi, %', price: 15 },
    { id: 'X_DLM', sec: 'Продажа на Kaspi', name: 'Доставка Zammler — матрас', price: 4000 },
    { id: 'X_DLT', sec: 'Продажа на Kaspi', name: 'Доставка Zammler — топпер', price: 2000 },
    // ППУ по плотности, цена за 1 м³ (18 — из листа Excel «ППУ 18 плотность 50*1500*2000», 20 — 50 000 по доске, 22 — уточнить)
    { id: 'X_PPU18', sec: 'Конструктор', name: 'ППУ 18 плотность за 1 м³', price: 49000, check: true },
    { id: 'X_PPU', sec: 'Конструктор', name: 'ППУ 20 плотность за 1 м³', price: 50000 },
    { id: 'X_PPUH', sec: 'Конструктор', name: 'ППУ 22 плотность за 1 м³', price: 50000, check: true },
    { id: 'X_S12', sec: 'Конструктор', name: 'Пружина 12 см за 1 м (рулон 10 м — 80 000 ₸)', price: 8000 },
    { id: 'X_MEM', sec: 'Конструктор', name: 'Мемори (память формы) за 1 м³', price: 150000 },
    { id: 'X_LAT', sec: 'Конструктор', name: 'Латекс за 1 м³', price: 100000 },
    { id: 'X_FS', sec: 'Конструктор', name: 'Ткань синтетика за 1 м²', price: 1400 },
    { id: 'X_FV', sec: 'Конструктор', name: 'Ткань вискоза за 1 м²', price: 2000 },
    // ткань 1,5 и 2 см (стёганая потолще) — цены впишет начальник
    { id: 'X_FS15', sec: 'Конструктор', name: 'Ткань синтетика 1,5 см за 1 м²', price: 1400, check: true },
    { id: 'X_FJ15', sec: 'Конструктор', name: 'Ткань жаккард 1,5 см за 1 м²', price: 1730, check: true },
    { id: 'X_FV15', sec: 'Конструктор', name: 'Ткань вискоза 1,5 см за 1 м²', price: 2000, check: true },
    { id: 'X_FS2', sec: 'Конструктор', name: 'Ткань синтетика 2 см за 1 м²', price: 1400, check: true },
    { id: 'X_FJ2', sec: 'Конструктор', name: 'Ткань жаккард 2 см за 1 м²', price: 1730, check: true },
    { id: 'X_FV2', sec: 'Конструктор', name: 'Ткань вискоза 2 см за 1 м²', price: 2000, check: true },
    // боковина ППУ (еврокаркас) по объёму: периметр × высота пружины × толщина боковины
    { id: 'X_BOK', sec: 'Конструктор', name: 'ППУ боковина (еврокаркас) за 1 м³', price: 50000, check: true }
  ];
  // модели по карточкам: состав сторон «снаружи внутрь», высота по умолчанию, нагрузка и срок службы
  // модели — по карточкам сборки цеха (01–08) + топперы. top/bot — слои стороны снаружи внутрь; поролон добирает высоту
  var PRESETS = [
    { id: 'ppu1', cat: 'ppu', name: 'Цельный ППУ', top: [], bot: [], H: 20, dens: 20 },
    { id: 'ppuk1', cat: 'ppu', name: 'ППУ с кокосом с одной стороны', top: ['k'], bot: [], H: 20, dens: 20 },
    { id: 'ppuk2', cat: 'ppu', name: 'ППУ с кокосом с двух сторон', top: ['k'], bot: ['k'], H: 20, dens: 20 },
    { id: 'snickers', cat: 'ppu', name: 'Сникерс', top: ['k', 'p', 'k'], bot: ['k', 'p', 'k'], H: 21, dens: 20 },
    { id: 'zimaleto', cat: 'spr', name: 'Зима-лето', top: ['p'], bot: ['k'], H: 20, kg: '100–120', life: '3–5', sides: ['ЛЕТО · ППУ', 'ЗИМА · КОКОСОВАЯ КОЙРА'] },
    { id: 'standart', cat: 'spr', name: 'Стандарт', top: ['p'], bot: ['p'], H: 20, kg: '80–100', life: '3–5' },
    { id: 'elit', cat: 'spr', name: 'Элит', top: ['p', 'k'], bot: ['p', 'k'], H: 23, kg: '120–140', life: '5–7' },
    { id: 'terapia', cat: 'spr', name: 'Терапия', top: ['k'], bot: ['k'], H: 20, kg: '120–140', life: '5–7' },
    { id: 'tppu', cat: 'top', name: 'Топпер ППУ', top: [], bot: [], H: 5 },
    { id: 'tkok', cat: 'top', name: 'Топпер кокос', top: ['k'], bot: [], H: 5 },
    { id: 'tmem', cat: 'top', name: 'Топпер мемори + кокос', top: ['m', 'k'], bot: [], H: 8 },
    { id: 'tlat', cat: 'top', name: 'Топпер латекс + кокос', top: ['l', 'k'], bot: [], H: 5 }
  ];

  var DENS = { 18: 'X_PPU18', 20: 'X_PPU', 22: 'X_PPUH' };
  function autoSpring(H) { return H < 16 ? 12 : H <= 23 ? 14 : 17; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function cnt(a, t) { return a.filter(function (x) { return x === t; }).length; }
  // состав стороны из «ручных» настроек: кокос 0–3, мемори/латекс есть или нет, поролон снаружи кокоса или нет
  function side(o) { var a = []; if (o.l) a.push('l'); if (o.m) a.push('m'); if (o.p) a.push('p'); for (var i = 0; i < (o.k || 0); i++) a.push('k'); return a; }
  function parse(arr) { return { k: cnt(arr, 'k'), m: cnt(arr, 'm') > 0, l: cnt(arr, 'l') > 0, p: cnt(arr, 'p') > 0 }; }

  // o: {cat,W,L,H,top[],bot[],spring('auto'|12|14|17),fab,pat,dens(18|20|22)}, P(id) — цена сырья, th — толщины
  function calc(o, P, th) {
    th = th || TH;
    var cat = o.cat, W = +o.W, L = +o.L, H = +o.H, warn = [], err = '', tf = [1, 1.5, 2].indexOf(+o.fabTh) >= 0 ? +o.fabTh : th.fab, bok = th.bok != null ? th.bok : TH.bok;
    var top = (o.top || []).slice(), bot = cat === 'top' ? [] : (o.bot || []).slice();
    if (!(W >= LIM.W[0] && W <= LIM.W[1])) err = 'Ширина: от ' + LIM.W[0] + ' до ' + LIM.W[1] + ' см';
    else if (!(L >= LIM.L[0] && L <= LIM.L[1])) err = 'Длина: от ' + LIM.L[0] + ' до ' + LIM.L[1] + ' см';
    else if (!(H >= LIM.H[cat][0] && H <= LIM.H[cat][1])) err = 'Высота (' + CATS[cat].toLowerCase() + '): от ' + LIM.H[cat][0] + ' до ' + LIM.H[cat][1] + ' см';
    if (err) return { err: err };
    if (W > LIM.Wn[1] || L > LIM.Ln[1]) warn.push('Больше 200 см — спецзаказ. Обычно делаем до 200×200.');
    if (W < LIM.Wn[0]) warn.push('Ширина меньше 80 см — детский или нестандартный матрас. Проверьте, не перепутаны ли ширина и длина.');
    if (L < LIM.Ln[0]) warn.push('Длина меньше 186 см — детский или нестандартный матрас. Проверьте размер.');
    if (W > L) warn.push('Ширина больше длины — похоже, значения перепутаны местами.');
    if (H > LIM.Hn[cat][1]) warn.push(cat === 'spr' ? 'Выше 30 см — редкость (глубокие кровати). Оптимально 20–25 см.' : 'Высота больше обычной (до ' + LIM.Hn[cat][1] + ' см).');
    if (H < LIM.Hn[cat][0]) warn.push('Высота меньше обычной (от ' + LIM.Hn[cat][0] + ' см).');

    var S = 0, sp = null;
    if (cat === 'spr') {
      if (o.spring === 'x') {   // своя пружина для частных заказов: высота и цена за 1 м вписываются вручную
        sp = +o.sprH; if (!(sp > 0 && sp < H)) return { err: 'Своя пружина: впишите высоту пружины в см (меньше высоты матраса).' };
        if (!(+o.sprP > 0)) warn.push('Своя пружина: впишите цену за 1 м — пока она не считается.');
      } else {
        sp = o.spring === 'auto' || !SPR[o.spring] ? autoSpring(H) : +o.spring;
        var R = SPR[sp], hi = R.max || R.rng[1];
        if (H < R.rng[0] || H > hi) warn.push('Пружина ' + sp + ' см не подходит для высоты ' + H + ' см: ' + R.note + '.');
        else if (H > R.rng[1]) warn.push('Пружина ' + sp + ' см на ' + H + ' см — исключительный случай.');
        if (sp === 12) warn.push('Пружина 12 см — исключение, обычно ставим 14 см.');
      }
      S = sp;
    }
    var all = top.concat(bot), nk = cnt(all, 'k'), nm = cnt(all, 'm'), nl = cnt(all, 'l');
    var fixed = 2 * tf + nk * th.coco + nm * th.mem + nl * th.lat + S;
    var foam = r1(H - fixed);
    if (foam < -0.05) return { err: 'Не хватает высоты: слои занимают ' + r1(fixed) + ' см, а матрас ' + H + ' см. Уберите кокос, мемори или латекс, возьмите пружину ниже или увеличьте высоту.' };
    foam = Math.max(0, foam);
    // куда кладём поролон: в слоты «p» модели; у пружинных без слотов — рядом с пружиной, у ППУ — в середину
    var core = cat !== 'spr', slots = cnt(all, 'p') + (core ? 1 : 0);
    if (!slots && foam > 0.05) { top.push('p'); if (bot.length || cat === 'spr') bot.push('p'); slots = cnt(top.concat(bot), 'p'); }
    var slot = slots ? foam / slots : 0;
    if (cat === 'spr' && foam > 12) warn.push('Поролона ' + foam + ' см — пружина будет слабо чувствоваться. Возьмите пружину выше.');
    var thk = function (t) { return t === 'k' ? th.coco : t === 'm' ? th.mem : t === 'l' ? th.lat : slot; };

    var area = W / 100 * L / 100, per = 2 * (W + L) / 100, kL = L / 200, items = [];
    function add(name, sum, d) { if (sum > 0) items.push({ name: name, sum: sum, d: d || '' }); }
    if (cat === 'spr') {
      add('Пружинный блок ' + sp + ' см' + (o.spring === 'x' ? ' (своя)' : ''), (W - 16) / 100 * kL * (o.spring === 'x' ? +o.sprP || 0 : P(SPR[sp].raw)), r1((W - 16) / 100 * kL) + ' м');
      add('Термовойлок', 2 * W / 100 * kL * P('B13'), r1(2 * W / 100 * kL) + ' м');
      var bv = per * S / 100 * bok / 100;   // периметр (м) × высота пружины (м) × толщина боковины (м)
      add('Еврокаркас (боковина ППУ)', bv * P('X_BOK'), r1(per) + ' м × ' + S + ' см × ' + bok + ' см = ' + (Math.round(bv * 1000) / 1000) + ' м³');
    }
    if (nk) add('Кокос, ' + nk + ' сл.', nk * area / 3.2 * P('B1'), nk + ' × ' + r1(area) + ' м²');
    var dens = +o.dens || (o.firm ? 22 : 20);
    if (foam > 0) add('ППУ ' + dens + ' плотн., ' + foam + ' см', foam / 100 * area * P(DENS[dens] || 'X_PPU'), (Math.round(foam / 100 * area * 1000) / 1000) + ' м³');
    if (nm) add('Мемори ' + th.mem + ' см × ' + nm, nm * th.mem / 100 * area * P('X_MEM'), (Math.round(nm * th.mem / 100 * area * 1000) / 1000) + ' м³');
    if (nl) add('Латекс ' + th.lat + ' см × ' + nl, nl * th.lat / 100 * area * P('X_LAT'), (Math.round(nl * th.lat / 100 * area * 1000) / 1000) + ' м³');
    var F = FAB[o.fab] || FAB.jac;
    var fa = 2 * (W + 5) / 100 * (L + 5) / 100;   // ткань считаем за 1 м²: верх и низ чехла, +5 см на шов
    add('Ткань: ' + F.name.toLowerCase() + ' ' + String(tf).replace('.', ',') + ' см', fa * P(tf === 2 ? F.raw2 : tf === 1.5 ? F.raw15 : F.raw), r1(fa) + ' м²');
    add('Боковина (ткань)', (per + 0.2) * P('B8') * Math.max(1, H / 25), r1(per + 0.2) + ' м');
    add('Кантик', P('B14'));
    var tp = cat === 'top';
    add('Клей', P('B32') * (tp ? 0.5 : 1.5));
    if (tp) add('Резинка', P('B4'));
    add('Упаковка', P('B3') * (tp ? 0.5 : 1));
    add('Работа', P(tp ? 'B15' : 'B18'));
    add('Производство', P(tp ? 'B16' : 'B19'));
    var cost = items.reduce(function (s, x) { return s + x.sum; }, 0);

    // слои сверху вниз (для карточки сборки) и снизу вверх (для 3D)
    var down = [];
    top.forEach(function (t) { down.push([t, thk(t)]); });
    if (cat === 'spr') { down.push(['f', 0]); down.push(['s', S]); down.push(['f', 0]); }
    else if (core && slot > 0.05) down.push(['p', slot]);
    bot.slice().reverse().forEach(function (t) { down.push([t, thk(t)]); });
    down = down.filter(function (x) { return x[0] === 'f' || x[0] === 's' || x[1] > 0.05; });
    var Ls = [['q', tf]].concat(down.slice().reverse().map(function (x) { return x[0] === 'f' ? ['f', 0.8] : x[0] === 's' ? ['s', S - 1] : x; })).concat([['q', tf]]);
    return { cost: cost, items: items, warn: warn, foam: foam, spring: sp, layers: Ls, down: down, fixed: fixed, firmTop: cnt(o.top || [], 'k'), firmBot: cnt(o.bot || [], 'k') };
  }

  return { calc: calc, TH: TH, CATS: CATS, LIM: LIM, SPR: SPR, FAB: FAB, FIRM: FIRM, NAME: NAME, RAW: RAW, PRESETS: PRESETS, DENS: DENS, autoSpring: autoSpring, side: side, parse: parse };
})();
