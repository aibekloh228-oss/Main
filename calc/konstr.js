/* Конструктор матраса: считает себестоимость по составу слоёв.
   Логика (со слов руководителя):
   • Высота матраса = ткань с двух сторон + кокос + мемори + латекс + пружина + поролон.
     Поролон добирает всю оставшуюся высоту и считается по объёму (цена за 1 м³).
   • Пружина подбирается по высоте: 12 см — для 14–18 см (исключение), 14 см — самая ходовая (16–23 см),
     17 см — от 18 до 30 см (в исключительных случаях до 40).
   • Жёсткость каждой стороны задаётся кокосом: низкая — без кокоса, средняя — 1, выше средней — 2, жёсткая — 3 слоя.
     Стороны зеркальные или разные (как «Зима-лето»).
   • Мемори 3 см и латекс 2 см — премиальные слои, с одной или с двух сторон.
   • Ткань: синтетика, жаккард, вискоза.
   Цены сырья берутся из листа «Сырьё» (их можно менять в калькуляторе). */
var KONSTR = (function () {
  // толщины слоёв, см (можно поменять на вкладке «Сырьё» → «Толщины»)
  var TH = { fab: 1, coco: 1, mem: 3, lat: 2 };
  var CATS = { spr: 'Пружинный', ppu: 'Беспружинный (ППУ)', top: 'Топпер' };
  // допустимые размеры: жёсткие границы и «обычные» значения (вне них — предупреждение)
  var LIM = {
    W: [40, 250], Wn: [80, 200], L: [90, 250], Ln: [186, 200],
    H: { spr: [14, 40], ppu: [8, 40], top: [2, 15] },
    Hn: { spr: [16, 30], ppu: [10, 30], top: [3, 10] }
  };
  var SPR = {
    12: { raw: 'X_S12', rng: [14, 18], note: 'только в исключительном случае, для матрасов 14–18 см' },
    14: { raw: 'B11', rng: [16, 23], note: 'самая ходовая, для матрасов 16–23 см' },
    17: { raw: 'B12', rng: [18, 30], max: 40, note: 'для матрасов 18–30 см, в исключительных случаях до 40 см' }
  };
  var FAB = {
    syn: { name: 'Синтетика', raw: 'X_FS', d: 'Полностью синтетическая ткань. Практичная, износостойкая, легко чистится, держит форму и цвет.' },
    jac: { name: 'Жаккард', raw: 'B5', d: 'Самая популярная. 50% хлопок, 50% синтетика: прочность синтетики и приятное на ощупь плетение с узором.' },
    vis: { name: 'Вискоза', raw: 'X_FV', d: 'Мягкий трикотаж: хлопок с синтетикой. Тянется, дышит и ощущается как одежда. Премиальный вариант.' }
  };
  var FIRM = ['Низкая', 'Средняя', 'Выше средней', 'Жёсткая'];
  // новые позиции сырья для конструктора (добавляются к листу «Сырьё» из Excel)
  var RAW = [
    { id: 'X_KASPI', sec: 'Продажа на Kaspi', name: 'Комиссия Kaspi, %', price: 15 },
    { id: 'X_DLM', sec: 'Продажа на Kaspi', name: 'Доставка Zammler — матрас', price: 4000 },
    { id: 'X_DLT', sec: 'Продажа на Kaspi', name: 'Доставка Zammler — топпер', price: 2000 },
    { id: 'X_PPU', sec: 'Конструктор', name: 'Поролон (ППУ) за 1 м³', price: 50000 },
    { id: 'X_PPUH', sec: 'Конструктор', name: 'Поролон повышенной жёсткости за 1 м³', price: 50000, check: true },
    { id: 'X_S12', sec: 'Конструктор', name: 'Пружина 12 см за 1 м', price: 8000 },   // как 14 см, пока нет своей цены
    { id: 'X_MEM', sec: 'Конструктор', name: 'Мемори (память формы) за 1 м³', price: 180000, check: true },   // оценка по журналу продаж
    { id: 'X_LAT', sec: 'Конструктор', name: 'Латекс за 1 м³', price: 200000, check: true },   // оценка по журналу продаж
    { id: 'X_FS', sec: 'Конструктор', name: 'Ткань синтетика за 1 м', price: 1300, check: true },
    { id: 'X_FV', sec: 'Конструктор', name: 'Ткань вискоза за 1 м', price: 2300, check: true }
  ];
  // шаблоны моделей (для быстрого выбора и для прайс-листа)
  var PRESETS = [
    { id: 'standart', cat: 'spr', name: 'Стандарт', a: 0, b: 0 },
    { id: 'zimaleto', cat: 'spr', name: 'Зима-лето', a: 1, b: 0 },
    { id: 'elit', cat: 'spr', name: 'Элит', a: 1, b: 1 },
    { id: 'terapia', cat: 'spr', name: 'Терапия', a: 2, b: 2 },
    { id: 'ppu', cat: 'ppu', name: 'ППУ', a: 0, b: 0 },
    { id: 'ppuk1', cat: 'ppu', name: 'ППУ + кокос', a: 1, b: 0 },
    { id: 'ppuk2', cat: 'ppu', name: 'ППУ + 2 кокоса', a: 1, b: 1 },
    { id: 'ppuh', cat: 'ppu', name: 'ППУ жёсткий', a: 1, b: 1, firm: true },
    { id: 'tppu', cat: 'top', name: 'Топпер ППУ', a: 0, b: 0 },
    { id: 'tkok', cat: 'top', name: 'Топпер кокос', a: 1, b: 0 },
    { id: 'tmem', cat: 'top', name: 'Топпер мемори', a: 0, b: 0, mem: 1 },
    { id: 'tlat', cat: 'top', name: 'Топпер латекс', a: 0, b: 0, lat: 1 }
  ];

  function autoSpring(H) { return H < 16 ? 12 : H <= 23 ? 14 : 17; }
  function r1(x) { return Math.round(x * 10) / 10; }

  // o: {cat,W,L,H,a,b,spring('auto'|12|14|17),fab,pat,mem(0..2),lat(0..2),firm(bool)}, P(id) — цена сырья, th — толщины
  function calc(o, P, th) {
    th = th || TH;
    var cat = o.cat, W = +o.W, L = +o.L, H = +o.H, warn = [], err = '';
    var a = Math.max(0, Math.min(3, o.a | 0)), b = Math.max(0, Math.min(3, o.b | 0));
    var mem = Math.max(0, Math.min(2, o.mem | 0)), lat = Math.max(0, Math.min(2, o.lat | 0));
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
      sp = o.spring === 'auto' || !SPR[o.spring] ? autoSpring(H) : +o.spring;
      var R = SPR[sp], hi = R.max || R.rng[1];
      if (H < R.rng[0] || H > hi) warn.push('Пружина ' + sp + ' см не подходит для высоты ' + H + ' см: ' + R.note + '.');
      else if (H > R.rng[1]) warn.push('Пружина ' + sp + ' см на ' + H + ' см — исключительный случай.');
      if (sp === 12) warn.push('Пружина 12 см — исключение, обычно ставим 14 см.');
      S = sp;
    }
    var fixed = 2 * th.fab + (a + b) * th.coco + mem * th.mem + lat * th.lat + S;
    var foam = r1(H - fixed);
    if (foam < -0.05) return { err: 'Не хватает высоты: слои занимают ' + r1(fixed) + ' см, а матрас ' + H + ' см. Уберите кокос, мемори или латекс, возьмите пружину ниже или увеличьте высоту.' };
    foam = Math.max(0, foam);
    if (cat === 'spr' && foam > 12) warn.push('Поролона ' + foam + ' см поверх пружины — пружина будет слабо чувствоваться. Возьмите пружину выше.');

    var area = W / 100 * L / 100, per = 2 * (W + L) / 100, kL = L / 200, items = [];
    function add(name, sum, d) { if (sum > 0) items.push({ name: name, sum: sum, d: d || '' }); }
    if (cat === 'spr') {
      add('Пружинный блок ' + sp + ' см', (W - 16) / 100 * kL * P(SPR[sp].raw), r1((W - 16) / 100 * kL) + ' м');
      add('Термовойлок', 2 * W / 100 * kL * P('B13'), r1(2 * W / 100 * kL) + ' м');
      add('Боковина ППУ', Math.max(3, Math.round(per / 1.85)) * P('B31'), Math.max(3, Math.round(per / 1.85)) + ' шт');
    }
    if (a + b) add('Кокос, ' + (a + b) + ' сл.', (a + b) * area / 3.2 * P('B1'), (a + b) + ' × ' + r1(area) + ' м²');
    if (foam > 0) add('Поролон ' + foam + ' см' + (o.firm ? ' (жёсткий)' : ''), foam / 100 * area * P(o.firm ? 'X_PPUH' : 'X_PPU'), (Math.round(foam / 100 * area * 1000) / 1000) + ' м³');
    if (mem) add('Мемори ' + th.mem + ' см × ' + mem, mem * th.mem / 100 * area * P('X_MEM'), (Math.round(mem * th.mem / 100 * area * 1000) / 1000) + ' м³');
    if (lat) add('Латекс ' + th.lat + ' см × ' + lat, lat * th.lat / 100 * area * P('X_LAT'), (Math.round(lat * th.lat / 100 * area * 1000) / 1000) + ' м³');
    var F = FAB[o.fab] || FAB.jac;
    add('Ткань: ' + F.name.toLowerCase(), 2 * (W + 5) / 100 * kL * P(F.raw), r1(2 * (W + 5) / 100 * kL) + ' м');
    add('Боковина (ткань)', (per + 0.2) * P('B8') * Math.max(1, H / 25), r1(per + 0.2) + ' м');
    add('Кантик', P('B14'));
    var top = cat === 'top';
    add('Клей', P('B32') * (top ? 0.5 : 1.5));
    if (top) add('Резинка', P('B4'));
    add('Упаковка', P('B3') * (top ? 0.5 : 1));
    add('Работа', P(top ? 'B15' : 'B18'));
    add('Производство', P(top ? 'B16' : 'B19'));
    var cost = items.reduce(function (s, x) { return s + x.sum; }, 0);

    // слои снизу вверх (сторона B снизу, сторона A сверху) — для 3D и разреза
    var Ls = [['q', th.fab]], half = foam / 2;
    if (lat === 2) Ls.push(['l', th.lat]);          // с двух сторон — латекс и мемори есть и снизу
    if (mem === 2) Ls.push(['m', th.mem]);
    for (var i = 0; i < b; i++) Ls.push(['k', th.coco]);
    if (cat === 'spr') { if (half > 0.05) Ls.push(['p', half]); Ls.push(['f', 0.5]); Ls.push(['s', S - 1]); Ls.push(['f', 0.5]); if (half > 0.05) Ls.push(['p', half]); }
    else if (foam > 0.05) Ls.push(['p', foam]);
    for (i = 0; i < a; i++) Ls.push(['k', th.coco]);
    if (mem) Ls.push(['m', th.mem]);                // с одной стороны — сверху (сторона А)
    if (lat) Ls.push(['l', th.lat]);
    Ls.push(['q', th.fab]);
    return { cost: cost, items: items, warn: warn, foam: foam, spring: sp, layers: Ls, fixed: fixed };
  }

  return { calc: calc, TH: TH, CATS: CATS, LIM: LIM, SPR: SPR, FAB: FAB, FIRM: FIRM, RAW: RAW, PRESETS: PRESETS, autoSpring: autoSpring };
})();
