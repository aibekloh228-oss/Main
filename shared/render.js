/* Рендер матраса в разрезе (SVG, изометрия). MR.draw(svg, {W,L,H,line,dims,assemble}) */
var MR=(function(){
 'use strict';
 var NS='http://www.w3.org/2000/svg',C=0.866,uid=0;
 function mk(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e}
 function cssv(n,d){var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||d}
 // слои снизу вверх
 function layers(id,H){
  var spr=/standart|zimaleto|terapia|elit/.test(id),cok=/zimaleto|ppuk1|tkok/.test(id)?1:/terapia|elit|ppuk2/.test(id)?2:0;
  var q=Math.min(2,Math.max(0.6,H*0.09)),L=[['q',q]];
  if(cok===2)L.push(['k',1.6]);
  if(spr){
   L.push(['f',0.7]);var core=Math.max(6,H-2*q-1.6*cok-1.4);var sp=Math.min(14,core);
   L.push(['s',sp]);L.push(['f',0.7]);if(core-sp>0.2)L.push(['p',core-sp]);
  }else{var rest=H-2*q-1.6*cok;if(rest>0.15)L.push(['p',rest])}
  if(cok>=1)L.push(['k',1.6]);
  L.push(['q',q]);
  var s=L.reduce(function(a,x){return a+x[1]},0);
  return L.map(function(x){return [x[0],x[1]/s*H]});
 }
 var NAMES={q:'Стёганый чехол',k:'Кокосовая койра',f:'Термовойлок',s:'Пружинный блок',p:'ППУ'};
 function defs(svg,id,col){
  var d=mk('defs',{},svg);
  // освещение граней
  var g1=mk('linearGradient',{id:id+'gt',x1:0,y1:0,x2:1,y2:1},d);mk('stop',{offset:0,'stop-color':col.top1},g1);mk('stop',{offset:1,'stop-color':col.top2},g1);
  var g2=mk('linearGradient',{id:id+'gs',x1:0,y1:0,x2:1,y2:0},d);mk('stop',{offset:0,'stop-color':col.side1},g2);mk('stop',{offset:1,'stop-color':col.side2},g2);
  var g3=mk('linearGradient',{id:id+'gf',x1:0,y1:0,x2:0,y2:1},d);mk('stop',{offset:0,'stop-color':'#fff','stop-opacity':.18},g3);mk('stop',{offset:1,'stop-color':'#000','stop-opacity':.12},g3);
  var sh=mk('filter',{id:id+'blur',x:'-50%',y:'-50%',width:'200%',height:'200%'},d);mk('feGaussianBlur',{stdDeviation:14},sh);
  return d;
 }
 function pat(d,id,w,h,tr,draw){var p=mk('pattern',{id:id,width:w,height:h,patternUnits:'userSpaceOnUse',patternTransform:tr},d);draw(p);return p}
 function draw(svg,o){
  o=o||{};var W=+o.W||160,L=+o.L||200,H=+o.H||20,line=o.line||'standart';
  while(svg.firstChild)svg.removeChild(svg.firstChild);
  var id='mr'+(++uid)+'-';
  var vb=svg.viewBox.baseVal,vw=vb&&vb.width?vb.width:600,vh=vb&&vb.height?vb.height:420;
  var HZ=o.hz||1.9,pad=o.dims?70:24;
  var s=Math.min((vw-pad*2)/((W+L)*C),(vh-pad*1.4)/((W+L)*0.5+H*HZ));
  var ox=vw/2+(L-W)*C*s/2,oy=(vh-((W+L)*0.5*s+H*HZ*s))/2+H*HZ*s-(o.dims?10:0);
  function P(x,y,z){return [ox+(x-y)*C*s,oy+(x+y)*0.5*s-z*HZ*s]}
  function pts(a){return a.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')}
  var col={top1:cssv('--mr-top1','#ffffff'),top2:cssv('--mr-top2','#e9ecef'),side1:cssv('--mr-side1','#f1f2f4'),side2:cssv('--mr-side2','#d5d9de'),
   pipe:cssv('--mr-pipe','#2d6fe0'),stitch:cssv('--mr-stitch','rgba(0,0,0,.12)'),
   q:cssv('--mr-q','#f4f4f2'),k:'#9b6a3c',f:'#e6e3dc',s:cssv('--mr-s','#e9edf2'),p:cssv('--mr-p','#f6e7a6'),spring:cssv('--mr-spring','#7b8794')};
  var d=defs(svg,id,col);
  // узоры: стёжка сверху (в см, в изометрии), койра, поры ППУ, войлок, полоски боковины
  var mt=function(a,b,c,dd,e,f){return 'matrix('+[a,b,c,dd,e,f].map(function(v){return v.toFixed(4)}).join(',')+')'};
  var topTr=mt(C*s,0.5*s,-C*s,0.5*s,ox,oy-H*HZ*s);
  var qs=Math.max(14,Math.min(W,L)/7);
  pat(d,id+'pq',qs,qs,topTr,function(p){
   mk('path',{d:'M0,'+qs/2+' L'+qs/2+',0 L'+qs+','+qs/2+' L'+qs/2+','+qs+'Z',fill:'none',stroke:col.stitch,'stroke-width':0.5,'stroke-dasharray':'1.2 0.9'},p);
   mk('circle',{cx:qs/2,cy:qs/2,r:qs*0.22,fill:'rgba(255,255,255,.35)'},p);
   mk('circle',{cx:qs/2,cy:qs/2,r:0.7,fill:col.stitch},p);
  });
  var fr=mt(1,0.5/C,0,1,0,0);
  pat(d,id+'pk',6,4,fr,function(p){for(var i=0;i<5;i++)mk('path',{d:'M'+(i*1.3)+','+(i%2?0.6:2.6)+' l3,'+(i%2?1.2:-1.4),stroke:i%2?'#6d4521':'#c08a52','stroke-width':0.7,'stroke-linecap':'round'},p)});
  pat(d,id+'pp',7,5,fr,function(p){mk('circle',{cx:1.5,cy:1.5,r:0.9,fill:'rgba(0,0,0,.08)'},p);mk('circle',{cx:5,cy:3.6,r:0.6,fill:'rgba(0,0,0,.07)'},p);mk('circle',{cx:4,cy:0.8,r:0.4,fill:'rgba(255,255,255,.5)'},p)});
  pat(d,id+'pf',3,2,fr,function(p){mk('path',{d:'M0,1 h3',stroke:'rgba(0,0,0,.08)','stroke-width':0.6},p)});
  pat(d,id+'ps',5,10,mt(1,-0.5/C,0,1,0,0),function(p){mk('rect',{x:0,y:0,width:2.5,height:10,fill:'rgba(0,0,0,.035)'},p)});

  var root=mk('g',{},svg);
  // тень
  var sh=P(W/2,L/2,0);
  mk('ellipse',{cx:sh[0],cy:sh[1]+10,rx:(W+L)*C*s*0.5,ry:(W+L)*0.25*s*0.55,fill:cssv('--mr-shadow','rgba(20,30,40,.28)'),filter:'url(#'+id+'blur)'},root);
  var Ls=layers(line,H),z=0;
  Ls.forEach(function(ly,i){
   var t=ly[0],h=ly[1],z0=z,z1=z+h,g=mk('g',{'class':'mr-ly'},root);
   if(o.assemble)g.style.animationDelay=(0.08*(Ls.length-i))+'s';
   // боковина справа (ткань) — для всех слоёв один «чехол»
   var right=[P(W,0,z0),P(W,L,z0),P(W,L,z1),P(W,0,z1)];
   mk('polygon',{points:pts(right),fill:'url(#'+id+'gs)'},g);
   mk('polygon',{points:pts(right),fill:'url(#'+id+'ps)'},g);
   // фронт — разрез
   var front=[P(0,L,z0),P(W,L,z0),P(W,L,z1),P(0,L,z1)];
   mk('polygon',{points:pts(front),fill:col[t]},g);
   if(t==='k')mk('polygon',{points:pts(front),fill:'url(#'+id+'pk)'},g);
   if(t==='p')mk('polygon',{points:pts(front),fill:'url(#'+id+'pp)'},g);
   if(t==='f')mk('polygon',{points:pts(front),fill:'url(#'+id+'pf)'},g);
   if(t==='q'){var m1=P(0,L,(z0+z1)/2),m2=P(W,L,(z0+z1)/2);mk('line',{x1:m1[0],y1:m1[1],x2:m2[0],y2:m2[1],stroke:col.stitch,'stroke-width':1,'stroke-dasharray':'3 3'},g)}
   if(t==='s'){
    var n=Math.max(4,Math.round(W/13)),turns=4;
    for(var k=0;k<n;k++){
     var x=(k+0.5)*W/n,rw=W/n*0.4,dd='';
     for(var j=0;j<=turns*12;j++){var a=j/12*Math.PI*2,zz=z0+0.5+(h-1)*j/(turns*12),p=P(x+Math.sin(a)*rw,L,zz);dd+=(j?' L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)}
     mk('path',{d:dd,fill:'none',stroke:col.spring,'stroke-width':Math.max(0.8,s*0.55),'stroke-linejoin':'round',opacity:.9},g);
    }
   }
   mk('polygon',{points:pts(front),fill:'url(#'+id+'gf)'},g);
   z=z1;
  });
  // верх
  var top=[P(0,0,H),P(W,0,H),P(W,L,H),P(0,L,H)],gt=mk('g',{'class':'mr-top'},root);
  if(o.assemble)gt.style.animationDelay='0s';
  mk('polygon',{points:pts(top),fill:'url(#'+id+'gt)'},gt);
  mk('polygon',{points:pts(top),fill:'url(#'+id+'pq)'},gt);
  // кант
  var e=function(a,b){return 'M'+a[0].toFixed(1)+','+a[1].toFixed(1)+' L'+b[0].toFixed(1)+','+b[1].toFixed(1)};
  var pw=Math.max(1.6,s*1.1);
  mk('path',{d:e(P(0,0,H),P(W,0,H))+e(P(W,0,H),P(W,L,H))+e(P(W,L,H),P(0,L,H))+e(P(0,L,H),P(0,0,H))+e(P(W,0,0),P(W,L,0))+e(P(W,L,0),P(0,L,0)),fill:'none',stroke:col.pipe,'stroke-width':pw,'stroke-linecap':'round','stroke-linejoin':'round'},gt);
  if(o.dims){
   var lab=function(p,t,anchor,dx,dy){var tx=mk('text',{x:(p[0]+(dx||0)).toFixed(1),y:(p[1]+(dy||0)).toFixed(1),'class':'mr-dim','text-anchor':anchor||'middle'},svg);tx.textContent=t};
   var a1=P(0,L+10,0),a2=P(W,L+10,0);mk('path',{d:e(a1,a2),'class':'mr-dl'},svg);lab(P(W/2,L+10,0),Math.round(W)+' см','end',-6,18);
   var b1=P(W+10,0,0),b2=P(W+10,L,0);mk('path',{d:e(b1,b2),'class':'mr-dl'},svg);lab(P(W+10,L/2,0),Math.round(L)+' см','start',8,18);
   var c1=P(0,L,0),c2=P(0,L,H);var c1b=[c1[0]-14,c1[1]],c2b=[c2[0]-14,c2[1]];mk('path',{d:e(c1b,c2b),'class':'mr-dl'},svg);lab([c1b[0]-6,(c1b[1]+c2b[1])/2+4],Math.round(H)+' см','end');
  }
 }
 return {draw:draw,layers:layers,NAMES:NAMES};
})();
