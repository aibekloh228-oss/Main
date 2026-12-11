/* Общий скрипт сайтов. Контакты — config.js, тексты — i18n-kk.js / i18n-ru.js */
(function(){
 'use strict';
 var C=window.SITE||{},T=window.T||{},LANG=T.lang||'kk';
 ENGINE.use(PUB);
 var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
 var fmt=function(n){return (Math.round(n)||0).toLocaleString('ru-RU').replace(/[  ]/g,' ')+' ₸'};
 var tpl=function(s,o){return String(s||'').replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})};
 var loc=function(v){return v&&typeof v==='object'?(v[LANG]||v.ru||''):(v||'')};
 function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
 function num(v){v=String(v).replace(',','.').replace(/[^\d.]/g,'');return v===''?NaN:+v}
 function q(k){var m=new RegExp('[?&]'+k+'=([^&]*)').exec(location.search);return m?decodeURIComponent(m[1]):null}
 var LINE=function(id){return ENGINE.LINES.filter(function(l){return l.id===id})[0]};
 var NM=function(id){return (T.names&&T.names[id])||LINE(id).name};
 var M=T.M||{};
 if(T.layers)MR.NAMES=T.layers;
 var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

 /* ---------- Контакты ---------- */
 var waNum=String(C.whatsapp||'').replace(/\D/g,'');
 function waLink(text){return 'https://wa.me/'+waNum+(text?'?text='+encodeURIComponent(text):'')}
 $$('[data-wa]').forEach(function(a){a.href=waLink(tpl(T.waHello,{b:C.brand||''}));a.target='_blank';a.rel='noopener noreferrer'});
 $$('[data-phone]').forEach(function(a){a.href='tel:+'+String(C.phone||'').replace(/\D/g,'');a.textContent=C.phone||''});
 $$('[data-insta]').forEach(function(a){if(!C.instagram){var li=a.closest('li')||a.closest('div');(li||a).hidden=true;return}a.href='https://instagram.com/'+C.instagram.replace('@','');a.target='_blank';a.rel='noopener noreferrer';a.textContent='@'+C.instagram.replace('@','')});
 $$('[data-addr]').forEach(function(e){e.textContent=loc(C.address)});
 $$('[data-hours]').forEach(function(e){e.textContent=loc(C.hours)});
 $$('[data-year]').forEach(function(e){e.textContent=new Date().getFullYear()});
 // переключатель языка сохраняет параметры (модель, размер)
 $$('[data-lang]').forEach(function(a){a.addEventListener('click',function(){if(location.search)a.href=a.getAttribute('href').split('?')[0]+location.search;try{localStorage.setItem('lang',a.getAttribute('hreflang'))}catch(e){}})});

 /* ---------- Меню ---------- */
 var burger=$('.burger');
 if(burger)burger.addEventListener('click',function(){var o=document.body.classList.toggle('menu-open');burger.setAttribute('aria-expanded',o)});
 var hdr=$('.hdr');if(hdr){var onS=function(){hdr.classList.toggle('stuck',window.scrollY>8)};window.addEventListener('scroll',onS,{passive:true});onS()}

 /* ---------- SVG-рендеры (карточки, запасной вариант) ---------- */
 function renderAll(root){$$('svg[data-mr]',root).forEach(function(s){var l=s.getAttribute('data-mr');MR.draw(s,{line:l,W:+s.getAttribute('data-w')||160,L:+s.getAttribute('data-l')||200,H:+s.getAttribute('data-h')||ENGINE.hRange(l)[2],dims:s.hasAttribute('data-dims')})})}

 /* ---------- 3D ---------- */
 var has3d=!!(window.M3D&&M3D.ok());
 function mount3d(box,o){
  if(!has3d)return null;
  var cv=box.querySelector('canvas.m3d');if(!cv){cv=el('canvas','m3d');box.insertBefore(cv,box.firstChild)}
  cv.hidden=false;cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label',o.label||'3D');
  var ctl=M3D.mount(cv,o);
  if(!ctl){cv.hidden=true;return null}
  box.classList.add('is-3d');
  var hint=box.querySelector('.m3d-hint');if(hint){hint.hidden=false;cv.addEventListener('pointerdown',function(){hint.classList.add('gone')},{once:true})}
  var bt=box.querySelector('[data-explode]');
  if(bt){bt.hidden=false;bt.addEventListener('click',function(){var on=ctl.exploded<0.5;ctl.explode(on?1:0);bt.textContent=on?T.assemble:T.explode;bt.setAttribute('aria-pressed',on)})}
  return ctl;
 }
 var stages={};
 $$('.stage[data-m3d]').forEach(function(b){
  var l=b.getAttribute('data-m3d'),o={line:l,W:+b.getAttribute('data-w')||160,L:+b.getAttribute('data-l')||200,H:+b.getAttribute('data-h')||ENGINE.hRange(l)[2],auto:b.hasAttribute('data-auto'),sway:!b.hasAttribute('data-auto'),zoom:+b.getAttribute('data-zoom')||1,label:NM(l)};
  b.__o=o;
  var ctl=b.closest('#model')?null:mount3d(b,o);
  if(ctl)stages[b.className]=ctl;
  b.__ctl=ctl;
 });
 
 /* ---------- Showcase: поза матраса зависит от прокрутки ---------- */
 (function(){
  var sc=$('[data-showcase]');if(!sc)return;
  var cv=$('.sc-cv',sc),secs=$$('.sc-sec',sc);
  if(!has3d||!cv)return;
  var ctl=M3D.mount(cv,{line:'elit',W:160,L:200,H:28,auto:false,zoom:1,yaw:-0.6,pitch:0.32});
  if(!ctl)return;
  sc.classList.add('is-on');
  var narrow=function(){return window.innerWidth<=820};
  // x,y — доли радиуса модели; yaw/tilt — повороты; ex — разборка 0..1
  var KD=[{x:.8,y:0,s:0.73,yaw:-.7,tilt:.0,roll:0,ex:0},
          {x:-.8,y:0,s:0.66,yaw:-1.15,tilt:.12,roll:0,ex:1},
          {x:.8,y:0,s:0.73,yaw:1.35,tilt:.05,roll:.08,ex:0},
          {x:-.8,y:0,s:0.69,yaw:3.0,tilt:-.1,roll:-.06,ex:0},
          {x:.8,y:0,s:0.73,yaw:5.0,tilt:.1,roll:0,ex:.55}];
  var KM=[{x:0,y:.7,s:0.72,yaw:-.7,tilt:0,roll:0,ex:0},
          {x:0,y:.74,s:0.61,yaw:-1.15,tilt:.12,roll:0,ex:1},
          {x:0,y:.7,s:0.72,yaw:1.35,tilt:.05,roll:.08,ex:0},
          {x:0,y:.7,s:0.72,yaw:3.0,tilt:-.1,roll:-.06,ex:0},
          {x:0,y:.72,s:0.67,yaw:5.0,tilt:.1,roll:0,ex:.55}];
  var bgs=secs.map(function(e){return e.getAttribute('data-bg')});
  function mix(a,b,t){var o={};for(var k in a)o[k]=a[k]+(b[k]-a[k])*t;return o}
  var ease=function(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2};
  var lastBg='';
  function tick(){
   var vh=window.innerHeight,K=narrow()?KM:KD,mid=window.scrollY+vh/2,pos=0;
   var cs=secs.map(function(e){return e.offsetTop+e.offsetHeight/2});
   if(mid<=cs[0])pos=0;else if(mid>=cs[cs.length-1])pos=cs.length-1;
   else for(var i=0;i<cs.length-1;i++)if(mid>=cs[i]&&mid<cs[i+1]){pos=i+ease((mid-cs[i])/(cs[i+1]-cs[i]));break}
   var i0=Math.min(Math.floor(pos),K.length-2),t=pos-i0;
   if(pos>=K.length-1){i0=K.length-2;t=1}
   var p=mix(K[i0],K[i0+1],t);
   // уходим из зоны шоукейса: матрас уезжает вверх
   var end=sc.offsetTop+sc.offsetHeight-window.scrollY;
   if(end<vh)p.y+=(1-Math.max(0,end)/vh)*1.6;
   ctl.pose(p);
   var bi=Math.round(pos),bg=bgs[Math.min(bi,bgs.length-1)];
   if(bg!==lastBg){document.body.style.backgroundColor=bg;lastBg=bg}
   sc.style.setProperty('--sc-fade',bg);
  }
  var ticking=false;
  function req(){if(ticking)return;ticking=true;requestAnimationFrame(function(){ticking=false;tick()})}
  window.addEventListener('scroll',req,{passive:true});window.addEventListener('resize',req);
  tick();
 })();
 renderAll();

 /* ---------- «Что внутри»: разбор по прокрутке ---------- */
 var ins=$('[data-inside]');
 if(ins){
  var st=ins.querySelector('.stage'),ctl=st&&st.__ctl,items=$$('.inside-list li',ins);
  if(ctl&&!reduce){ctl.explode(0);ins.classList.add('is-scroll')}
  var onIns=function(){
   var r=ins.getBoundingClientRect(),vh=innerHeight,span=Math.max(1,r.height-vh),k=Math.min(1,Math.max(0,-r.top/span));
   if(!ins.classList.contains('is-scroll'))k=0.85;
   if(ctl)ctl.explode(Math.min(1,k/0.45));
   var act=k<0.45?-1:Math.min(items.length-1,Math.floor((k-0.45)/0.55*items.length));
   items.forEach(function(li,i){li.classList.toggle('on',act<0||i===act);li.classList.toggle('cur',i===Math.max(0,act))});
  };
  window.addEventListener('scroll',onIns,{passive:true});onIns();
 }

 /* ---------- Цены «от» ---------- */
 $$('[data-from]').forEach(function(e){var id=e.getAttribute('data-from'),r=ENGINE.calc(id,80,200,ENGINE.hRange(id)[2]);if(!r.err)e.textContent=tpl(T.from_,{p:fmt(r.cost)})});

 /* ---------- Каталог: фильтр ---------- */
 var fl=$$('[data-filter]');
 if(fl.length){
  var setF=function(c){fl.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-filter')===c)});$$('[data-cat]').forEach(function(card){card.hidden=!(c==='all'||card.getAttribute('data-cat')===c)})};
  fl.forEach(function(b){b.addEventListener('click',function(){setF(b.getAttribute('data-filter'));history.replaceState(null,'',b.getAttribute('data-filter')==='all'?location.pathname:'?t='+b.getAttribute('data-filter'))})});
  setF(q('t')||'all');
 }

 /* ---------- Страница модели ---------- */
 var mp=$('#model');
 if(mp){
  var id=q('m');if(!LINE(id))id='standart';
  var line=LINE(id),info=M[id]||{},hr=ENGINE.hRange(id);
  document.title=NM(id)+T.brandSep+(C.brand||'')+' '+T.mattresses;
  $('#m-name').textContent=NM(id);
  $('#m-cat').textContent=T.cats[line.cat];$('#m-cat').href='catalog.html?t='+line.cat;
  $('#m-feel').textContent=info.feel||'';$('#m-firm').textContent=info.firm||'';$('#m-who').textContent=info.who||'';$('#m-comp').textContent=info.comp||'';
  var heights=line.refs.map(function(r){return r[0]});
  $('#m-heights').textContent=tpl(T.heightsTxt,{list:heights.join(', '),a:hr[0],b:hr[1]});
  var ms=$('.mdl-stage',mp),mo={line:id,W:line.cat==='top'?160:160,L:200,H:heights[heights.length-1],sway:true,label:NM(id)};
  var svg=ms.querySelector('svg');svg.setAttribute('data-mr',id);svg.setAttribute('data-h',mo.H);
  ms.__ctl=mount3d(ms,mo);
  renderAll(mp);
  var lw=$('#m-layers'),seen={};
  MR.layers(id,heights[heights.length-1]).slice().reverse().forEach(function(x){if(seen[x[0]])return;seen[x[0]]=1;var li=el('li');li.appendChild(el('span','swatch sw-'+x[0]));li.appendChild(el('span','',MR.NAMES[x[0]]));lw.appendChild(li)});
  var tb=$('#m-table'),sizes=[80,90,120,140,160,180,200];
  var thr=el('tr');thr.appendChild(el('th','',T.sizeCol));heights.forEach(function(h){thr.appendChild(el('th','',tpl(T.heightCol,{h:h})))});tb.querySelector('thead').appendChild(thr);
  sizes.forEach(function(w){var tr=el('tr');tr.appendChild(el('th','',w+'×200'));heights.forEach(function(h){var td=el('td'),a=el('a','',fmt(ENGINE.calc(id,w,200,h).cost));a.href='calculator.html?m='+id+'&w='+w+'&l=200&h='+h;td.appendChild(a);tr.appendChild(td)});tb.querySelector('tbody').appendChild(tr)});
  $('#m-calc').href='calculator.html?m='+id;
  $('#m-from').textContent=fmt(ENGINE.calc(id,80,200,heights[0]).cost);
  var other=$('#m-other');
  ENGINE.lines(line.cat).filter(function(l){return l.id!==id}).forEach(function(l){var a=el('a','mini-card');a.href='model.html?m='+l.id;var s2=document.createElementNS('http://www.w3.org/2000/svg','svg');s2.setAttribute('viewBox','0 0 360 240');s2.setAttribute('data-mr',l.id);s2.setAttribute('aria-hidden','true');a.appendChild(s2);a.appendChild(el('b','',NM(l.id)));a.appendChild(el('span','',fmt(ENGINE.calc(l.id,80,200,ENGINE.hRange(l.id)[2]).cost)));other.appendChild(a)});
  renderAll(other);
 }

 /* ---------- Калькулятор (полный и мини) ---------- */
 $$('[data-calc]').forEach(function(box){
  var full=box.getAttribute('data-calc')==='full';
  var K={line:LINE(q('m'))?q('m'):'standart',W:+q('w')||160,L:+q('l')||200,H:+q('h')||0,qty:1,opts:{}};
  K.cat=LINE(K.line).cat;var hr0=ENGINE.hRange(K.line);if(!(K.H>=hr0[0]&&K.H<=hr0[1]))K.H=hr0[2];
  var f=function(s){return box.querySelector(s)};
  var catBox=f('[data-k=cat]'),lineBox=f('[data-k=line]'),iW=f('[data-k=w]'),iL=f('[data-k=l]'),iH=f('[data-k=h]'),rH=f('[data-k=hr]'),iQ=f('[data-k=q]');
  var stg=f('[data-calc-stage]'),svg=stg.querySelector('svg'),ctl=mount3d(stg,{line:K.line,W:K.W,L:K.L,H:K.H,sway:true,zoom:1.05,label:NM(K.line)});
  if(ctl)svg.style.display='none';
  function chip(txt,on,fn){var b=el('button','opt',txt);b.type='button';b.setAttribute('aria-pressed',on);b.addEventListener('click',fn);return b}
  function sync(){
   catBox.textContent='';Object.keys(ENGINE.CATS).forEach(function(k){catBox.appendChild(chip(T.cats[k],K.cat===k,function(){K.cat=k;K.line=ENGINE.lines(k)[0].id;K.H=ENGINE.hRange(K.line)[2];sync()}))});
   lineBox.textContent='';ENGINE.lines(K.cat).forEach(function(l){lineBox.appendChild(chip(NM(l.id),K.line===l.id,function(){K.line=l.id;var r=ENGINE.hRange(l.id);if(!(K.H>=r[0]&&K.H<=r[1]))K.H=r[2];sync()}))});
   var hr=ENGINE.hRange(K.line);
   if(rH){rH.min=hr[0];rH.max=hr[1];rH.value=K.H}
   [[iW,'W'],[iL,'L'],[iH,'H'],[iQ,'qty']].forEach(function(p){if(p[0]&&document.activeElement!==p[0])p[0].value=K[p[1]]});
   var lim=f('[data-k=hlim]');if(lim)lim.textContent=tpl(T.hlim,{a:hr[0],b:hr[1]});
   $$('[data-size]',box).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-size')===K.W+'x'+K.L)});
   update();
  }
  var shown=0,tw=0,lastDraw='',pend=0;
  function check(){
   var hr=ENGINE.hRange(K.line);
   if(!(K.W>=40&&K.W<=220))return tpl(T.errW,{a:40,b:220});
   if(!(K.L>=100&&K.L<=230))return tpl(T.errL,{a:100,b:230});
   if(!(K.H>=hr[0]&&K.H<=hr[1]))return tpl(T.errH,{name:NM(K.line),a:hr[0],b:hr[1]});
   return '';
  }
  function update(){
   var e=check(),r=e?{err:e}:ENGINE.calc(K.line,K.W,K.L,K.H),qt=Math.max(1,Math.min(99,Math.round(K.qty)||1));
   var out=f('[data-k=price]'),err=f('[data-k=err]'),order=f('[data-k=order]'),sum=f('[data-k=sum]');
   if(sum)sum.textContent=tpl(T.sum,{name:NM(K.line),w:K.W,l:K.L,h:K.H})+(qt>1?tpl(T.sumQty,{q:qt}):'');
   var more=f('[data-k=more]');if(more)more.href='calculator.html?m='+K.line+'&w='+K.W+'&l='+K.L+'&h='+K.H;
   var ml=f('[data-k=model]');if(ml)ml.href='model.html?m='+K.line;
   if(r.err){err.textContent=r.err+'. '+T.errFix;err.hidden=false;out.textContent='—';if(order){order.setAttribute('aria-disabled','true');order.removeAttribute('href')}return}
   err.hidden=true;
   var total=Math.round(r.cost)*qt,from=shown,t0=performance.now();cancelAnimationFrame(tw);
   (function step(t){var k=Math.min(1,(t-t0)/380);k=1-Math.pow(1-k,3);shown=from+(total-from)*k;out.textContent=fmt(shown);if(k<1)tw=requestAnimationFrame(step)})(t0);
   var one=f('[data-k=one]');if(one)one.textContent=qt>1?tpl(T.perPiece,{p:fmt(r.cost)}):'';
   var ol=Object.keys(K.opts).filter(function(k){return K.opts[k]}).map(function(k){return T.opts[k]});
   if(order){order.removeAttribute('aria-disabled');order.href=waLink(tpl(T.waOrder,{b:C.brand||'',name:NM(K.line),w:K.W,l:K.L,h:K.H,q:qt,p:fmt(total)})+(ol.length?tpl(T.waOpts,{list:ol.join(', ')}):''));order.target='_blank';order.rel='noopener noreferrer'}
   var key=K.line+'|'+K.W+'|'+K.L+'|'+K.H;
   if(key!==lastDraw){lastDraw=key;cancelAnimationFrame(pend);pend=requestAnimationFrame(function(){
    if(ctl)ctl.set({line:K.line,W:K.W,L:K.L,H:K.H});else MR.draw(svg,{line:K.line,W:K.W,L:K.L,H:K.H,dims:true});
   })}
  }
  function bind(inp,key,lo,hi){if(!inp)return;
   inp.addEventListener('input',function(){var n=num(inp.value);if(!isNaN(n)&&n>0){K[key]=n;if(key==='H'&&rH)rH.value=n;$$('[data-size]',box).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-size')===K.W+'x'+K.L)});update()}});
   inp.addEventListener('blur',function(){var h=key==='H'?ENGINE.hRange(K.line):[lo,hi],n=num(inp.value);if(isNaN(n))n=K[key];K[key]=Math.round(Math.max(h[0],Math.min(h[1],n)));inp.value=K[key];update()});
  }
  bind(iW,'W',40,220);bind(iL,'L',100,230);bind(iH,'H');bind(iQ,'qty',1,99);
  if(rH)rH.addEventListener('input',function(){K.H=+rH.value;if(iH)iH.value=K.H;update()});
  $$('[data-size]',box).forEach(function(b){b.addEventListener('click',function(){var p=b.getAttribute('data-size').split('x');K.W=+p[0];K.L=+p[1];sync()})});
  $$('[data-step]',box).forEach(function(b){b.addEventListener('click',function(){var p=b.getAttribute('data-step').split(':'),k=p[0],d=+p[1],lim={W:[40,220],L:[100,230],qty:[1,99]}[k]||ENGINE.hRange(K.line);K[k]=Math.max(lim[0],Math.min(lim[1],Math.round(K[k])+d));sync()})});
  $$('[data-opt]',box).forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-opt');K.opts[k]=!K.opts[k];b.setAttribute('aria-pressed',!!K.opts[k]);update()})});
  sync();
 });
})();
