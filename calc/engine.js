/* Движок расчёта «любой размер / любая высота».
   Опорные точки — позиции прайса. Считает для любой ширины, длины и высоты.

   1. Ширина — каждая статья состава (койра, ППУ, жаккард, пружина…) считается
      в деньгах по текущим ценам сырья на всех ширинах из прайса и плавно
      интерполируется между ними. На ширинах из прайса — ровно как в таблице.
   2. Длина — «площадные» статьи (ППУ, пружина, войлок, койра, жаккард)
      умножаются на длину/200; боковые — на периметр; работа, упаковка,
      кантик, клей, резинка не меняются.
   3. Высота — между моделями одной линейки (Стандарт 20 → 25 → 30 см) цена
      идёт плавно от одной к другой. Выше самой высокой модели (или ниже самой
      низкой) добавляется/убирается слой ППУ 20 плотности; цена 1 см берётся
      из листа «ППУ 20 плотность 80*1500*2000». Боковая ткань выше 25 см
      дорожает пропорционально высоте.

   Источник цен — либо полный прайс (DATA, только во внутреннем калькуляторе),
   либо обезличенный файл PUB (на сайтах: там уже готовые цены, без себестоимости). */
var ENGINE=(function(){
 var LINES=[
  {id:'standart',cat:'spr',name:'Стандарт',d:'Пружинный блок, термовойлок и слой ППУ',refs:[[20,'Стандарт',2],[25,'Стандарт 25 см',10],[30,'Стандарт 30 см',16]]},
  {id:'zimaleto',cat:'spr',name:'Зима-лето',d:'Кокос с одной стороны: одна сторона жёстче',refs:[[20,'Зима-лето',2],[25,'Зима-лето 25 см',8]]},
  {id:'terapia',cat:'spr',name:'Терапия',d:'Кокос с двух сторон, ортопедическая жёсткость',refs:[[20,'Терапия',0]]},
  {id:'elit',cat:'spr',name:'Элит',d:'Кокос с двух сторон плюс ППУ',refs:[[20,'Элит',2],[30,'Элит 30 см',16]]},
  {id:'ppu',cat:'ppu',name:'ППУ',d:'Монолитный пенополиуретан',refs:[[10,'ППУ 10 см',8],[20,'ППУ 20 см',17]]},
  {id:'ppuk1',cat:'ppu',name:'ППУ + кокос',d:'Пена и кокосовая койра с одной стороны',refs:[[10,'ППУ 1 ст. кокос 10 см',8],[20,'ППУ 1 ст. кокос 20 см',17]]},
  {id:'ppuk2',cat:'ppu',name:'ППУ + 2 кокоса',d:'Пена и кокос с двух сторон, жёсткий',refs:[[20,'ППУ 2 ст. кокос 20 см',17]]},
  {id:'tppu',cat:'top',name:'Топпер ППУ',d:'Мягкий слой поверх кровати или дивана',refs:[[5,'Топпер 5 см ППУ',3],[8,'Топпер 8 см ППУ',6.5]]},
  {id:'tkok',cat:'top',name:'Топпер кокос',d:'Кокос и ППУ, выравнивает диван',refs:[[5,'Топпер кокос 5 см',3]]},
  {id:'tsimple',cat:'top',name:'Топпер-чехол',d:'Жаккардовый наматрасник на резинке',refs:[[2,'Топпер простой (без наполнителя)',0]]}
 ];
 var CATS={spr:'Пружинные',ppu:'Беспружинные',top:'Топперы'};
 var AREA_IDS={B1:1,B2:1,B5:1,B11:1,B12:1,B13:1,B23:1,B24:1,B25:1,B26:1,B27:1,B28:1,B29:1,B30:1};
 var MAX_H=50,MIN_W=40,MAX_W=220,MIN_L=100,MAX_L=230,WASTE=1.07;
 var SRC=null;
 function sz(s){var p=String(s).split('*');return [+p[0],+p[1]]}
 function kind(comp){
  if(/бок/i.test(comp.name))return /мата/i.test(comp.name)?'side':'perim';
  var ids=Object.keys(comp.t);
  if(ids.length&&ids.every(function(id){return AREA_IDS[id]}))return 'area';
  return 'fixed';
 }
 function interp(xs,ys,x){
  if(xs.length===1)return ys[0];
  var i=0;while(i<xs.length-2&&x>xs[i+1])i++;
  return ys[i]+(ys[i+1]-ys[i])*(x-xs[i])/(xs[i+1]-xs[i]);
 }
 function perim(w,l){return 2*(w+l)/100+0.2}
 function findLine(id){return LINES.filter(function(x){return x.id===id})[0]}
 // Полный прайс. amt(v,i) — сумма статьи, price(id) — цена сырья, mult(v) — множитель (1 = себестоимость, 1+наценка = цена)
 function fromData(amt,price,mult){
  mult=mult||function(){return 1};
  var groups={},G={};
  DATA.variants.forEach(function(v){(groups[v.group]=groups[v.group]||[]).push(v)});
  Object.keys(groups).forEach(function(g){
   var vs=groups[g].slice().sort(function(a,b){return sz(a.size)[0]-sz(b.size)[0]});
   G[g]={ws:vs.map(function(v){return sz(v.size)[0]}),comps:vs[0].comps.map(function(c){
    return {name:c.name,k:kind(c),ys:vs.map(function(v){var j=v.comps.findIndex(function(x){return x.name===c.name});return j<0?0:amt(v,j)*mult(v)})}})};
  });
  var m=function(cat){return mult(DATA.variants.filter(function(x){return x.cat===cat})[0])};
  return {G:G,rate:{top:price('B30')/24*m('top'),mat:price('B30')/24*m('spr')}};
 }
 // Обезличенный файл для сайтов: без названий сырья и себестоимости
 function exportPub(src){
  var G={};
  Object.keys(src.G).forEach(function(g){ // статьи складываются по типу (площадь/периметр/бок/фикс.) — состав не раскрывается
   var by={};src.G[g].comps.forEach(function(c){var b=by[c.k]=by[c.k]||src.G[g].ws.map(function(){return 0});c.ys.forEach(function(y,i){b[i]+=y})});
   G[g]={ws:src.G[g].ws,comps:Object.keys(by).map(function(k){return {name:k,k:k,ys:by[k].map(function(y){return Math.round(y)})}})};
  });
  return {v:1,date:new Date().toISOString().slice(0,10),G:G,rate:{top:Math.round(src.rate.top*100)/100,mat:Math.round(src.rate.mat*100)/100}};
 }
 function hRange(id){var l=findLine(id);return [Math.max(1,Math.round((l.refs[0][0]-l.refs[0][2])*10)/10),l.cat==='top'?15:MAX_H,l.refs[0][0]]}
 function calc(lineId,W,L,H){
  var line=findLine(lineId);
  if(!line)return {err:'Выберите модель'};
  W=+W;L=+L;H=+H;
  if(!(W>=MIN_W&&W<=MAX_W))return {err:'Ширина: от '+MIN_W+' до '+MAX_W+' см'};
  if(!(L>=MIN_L&&L<=MAX_L))return {err:'Длина: от '+MIN_L+' до '+MAX_L+' см'};
  var hr=hRange(lineId);
  if(!(H>=hr[0]&&H<=hr[1]))return {err:'Высота «'+line.name+'»: от '+hr[0]+' до '+hr[1]+' см'};
  var kL=L/200,kP=perim(W,L)/perim(W,200);
  function atRef(ref){
   var g=SRC.G[ref[1]];
   return g.comps.map(function(c,i){
    var a=Math.max(0,interp(g.ws,c.ys,W));
    if(c.k==='area')a*=kL;else if(c.k==='perim'||c.k==='side')a*=kP;
    return {name:c.name||('c'+i),sum:a,side:c.k==='side'};
   });
  }
  var refs=line.refs,lo=refs[0],hi=null,items,dH=0,note;
  refs.forEach(function(r){if(r[0]<=H)lo=r});
  refs.forEach(function(r){if(!hi&&r[0]>H&&r[0]>lo[0])hi=r});
  if(hi&&H>lo[0]){
   var t=(H-lo[0])/(hi[0]-lo[0]),A=atRef(lo),B=atRef(hi),names=[];
   A.concat(B).forEach(function(x){if(names.indexOf(x.name)<0)names.push(x.name)});
   items=names.map(function(n){var a=A.filter(function(x){return x.name===n})[0],b=B.filter(function(x){return x.name===n})[0];return {name:n,sum:(a?a.sum:0)*(1-t)+(b?b.sum:0)*t}});
   note='между «'+lo[1]+'» и «'+hi[1]+'»';
  }else{
   items=atRef(lo);dH=Math.round((H-lo[0])*10)/10;
   items.forEach(function(x){if(x.side)x.sum*=Math.max(1,H/25)/Math.max(1,lo[0]/25)});
   note=dH?'на основе «'+lo[1]+'»':'«'+lo[1]+'»';
  }
  if(dH!==0){
   var rate=line.cat==='top'?SRC.rate.top:SRC.rate.mat;
   items.push({name:(dH>0?'Доп. слой ППУ +':'Тоньше слой ППУ −')+Math.abs(dH)+' см',sum:dH*rate*(W*L/1e4)*WASTE,extra:true});
  }
  items=items.map(function(x){return {name:x.name,sum:x.sum,extra:x.extra}});
  return {cost:items.reduce(function(a,x){return a+x.sum},0),items:items,note:note,line:line};
 }
 return {calc:calc,use:function(s){SRC=s},fromData:fromData,exportPub:exportPub,hRange:hRange,LINES:LINES,CATS:CATS,
  lines:function(cat){return LINES.filter(function(l){return !cat||l.cat===cat})}};
})();
