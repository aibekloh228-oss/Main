/* ================= персонажи в стиле «Дрейка»: крупная голова, толстые контуры ================= */
const OF={
 hero:{male:true,skin:'#efc8a2',skinD:'#d2a07a',hair:'#6a4a2c',hairH:'#c09656',hairD:'#3f2a18',iris:'#7d6038',coat:'#2e3138',coatD:'#1b1d23',shirt:'#f6f4ee',pants:'#17191f',boots:'#0f1015',lip:'#b9665c',stubble:true,polo:true},
 girl:{male:false,skin:'#f3d3b9',skinD:'#d9ab8f',hair:'#7a4527',hairH:'#c0804a',hairD:'#4d2b16',iris:'#5a3b24',coat:'#c8312e',coatD:'#8d1f20',trim:'#f4f1ec',hat:'#d52f31',hatCuff:'#e8504f',pants:'#3d5f93',boots:'#5a3a28',lip:'#c4505a',beanie:true,flare:true},
 guy:{male:true,skin:'#ebc4a0',skinD:'#cd9f7a',hair:'#17181e',hairH:'#40445a',hairD:'#0b0c10',iris:'#3a2a1c',coat:'#15171d',coatD:'#0b0c10',pants:'#17191f',boots:'#0f1015',lip:'#b3655e',long:true,collar:true}
};
function limbPts(p,a1,l1,a2,l2){const k=[p[0]+Math.sin(a1)*l1,p[1]+Math.cos(a1)*l1];return [p,k,[k[0]+Math.sin(a2)*l2,k[1]+Math.cos(a2)*l2]];}
function strokeLimb(pts,w,col){g.lineCap='round';g.lineJoin='round';g.strokeStyle=OUT;g.lineWidth=w+12;g.beginPath();g.moveTo(...pts[0]);g.lineTo(...pts[1]);g.lineTo(...pts[2]);g.stroke();g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...pts[0]);g.lineTo(...pts[1]);g.lineTo(...pts[2]);g.stroke();}
function bouquet(x,y,s,rot){
  g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.lineWidth=4;g.strokeStyle=OUT;
  g.fillStyle='#e6d6b2';g.beginPath();g.moveTo(-8,70);g.lineTo(-46,-26);g.lineTo(46,-26);g.lineTo(8,70);g.closePath();g.fill();g.stroke();
  g.strokeStyle='#2c7a45';g.lineWidth=6;for(const a of[-.5,-.25,0,.25,.5]){g.beginPath();g.moveTo(0,40);g.lineTo(Math.sin(a)*60,-60);g.stroke();}
  g.lineWidth=4;g.strokeStyle=OUT;for(const [dx,dy,r] of[[-52,-70,24],[-18,-92,26],[22,-86,25],[54,-62,24],[0,-60,22],[-30,-48,20],[32,-44,20]]){g.fillStyle='#cf2733';circ(dx,dy,r);g.fill();g.stroke();g.strokeStyle='#8c1620';g.lineWidth=3;g.beginPath();g.arc(dx,dy,r*.55,.4,4.2);g.stroke();g.strokeStyle=OUT;g.lineWidth=4;}
  g.fillStyle='#2f8a4c';for(const sx of[-1,1]){g.beginPath();g.ellipse(sx*54,-12,30,13,sx*.6,0,7);g.fill();g.stroke();}
  g.fillStyle='#c43a3a';g.fillRect(-14,-6,28,12);g.strokeRect(-14,-6,28,12);g.restore();}
function boot(e,O,fl){g.save();g.translate(e[0],e[1]);g.lineWidth=6;g.strokeStyle=OUT;g.fillStyle=O.boots;rr(-34,-30,88,52,20);g.fill();g.stroke();g.fillStyle='#e8edf6';g.fillRect(-32,14,84,10);g.strokeRect(-32,14,84,10);
  if(!O.male){g.fillStyle=O.trim;rr(-34,-34,70,14,6);g.fill();g.stroke();}g.restore();}
function headShapeT(){g.beginPath();g.ellipse(0,0,92,108,0,0,7);}
function eyeT(x,y,O,look,lash,closed){
  g.save();g.translate(x,y);
  if(closed){g.strokeStyle=OUT;g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(-17,0);g.quadraticCurveTo(0,10,17,0);g.stroke();g.restore();return;}
  g.beginPath();g.ellipse(0,0,19,14,0,0,7);g.fillStyle='#fbfbf8';g.fill();g.lineWidth=5;g.strokeStyle=OUT;g.stroke();
  g.save();g.beginPath();g.ellipse(0,0,18,13,0,0,7);g.clip();g.fillStyle=O.iris;circ(look*5,1,10.5);g.fill();g.fillStyle='#0b0b0d';circ(look*5,1,5.2);g.fill();g.fillStyle='rgba(255,255,255,.95)';circ(look*5-3,-3,2.8);g.fill();g.restore();
  g.fillStyle=O.skin;g.beginPath();g.ellipse(0,-12,21,7,0,Math.PI,0);g.fill();g.strokeStyle=OUT;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(-19,-4);g.quadraticCurveTo(0,-22,19,-4);g.stroke();
  if(lash){g.lineWidth=4;for(const [a,b] of[[12,-12],[17,-8],[20,-3]]){g.beginPath();g.moveTo(a,b+2);g.lineTo(a+6,b-6);g.stroke();}}
  g.restore();}
function faceT(O,d,fx){
  const sad=d.expr==='sad',smile=d.expr==='smile',laugh=d.expr==='laugh';
  if(O.male&&O.stubble){g.fillStyle='rgba(55,36,24,.30)';for(let i=0;i<150;i++){const a=rnd(i)*Math.PI,r=rnd(i+9);const x=Math.cos(a)*74*(.5+r*.5),y=34+Math.sin(a)*60*(.3+r*.7);if(y>34&&y<98&&Math.abs(x)<76){circ(x,y,1.8);g.fill();}}g.fillStyle='rgba(55,36,24,.20)';g.beginPath();g.ellipse(fx*.5,72,38,22,0,0,7);g.fill();}
  if(!O.male){g.fillStyle='rgba(235,120,120,.38)';for(const bx of[-46,46]){g.beginPath();g.ellipse(bx+fx*.6,32,17,10,0,0,7);g.fill();}}
  const lk=d.look??.45;eyeT(-34+fx,-8,O,lk,!O.male,d.closed);eyeT(34+fx,-8,O,lk,!O.male,d.closed);
  g.strokeStyle=O.hairD;g.lineCap='round';g.lineWidth=O.male?9:6;
  g.beginPath();if(sad){g.moveTo(-58+fx,-26);g.quadraticCurveTo(-40+fx,-42,-14+fx,-44);g.moveTo(58+fx,-26);g.quadraticCurveTo(40+fx,-42,14+fx,-44);}else{g.moveTo(-58+fx,-32);g.quadraticCurveTo(-36+fx,-46,-12+fx,-38);g.moveTo(58+fx,-32);g.quadraticCurveTo(36+fx,-46,12+fx,-38);}g.stroke();
  g.strokeStyle='rgba(120,70,50,.9)';g.lineWidth=5;g.beginPath();g.moveTo(fx+2,-6);g.lineTo(fx+8,24);g.quadraticCurveTo(fx-2,34,fx-12,28);g.stroke();g.beginPath();g.moveTo(fx+10,32);g.quadraticCurveTo(fx+20,32,fx+22,26);g.stroke();
  const my=58;g.lineJoin='round';
  if(laugh){g.fillStyle='#4a1a1c';g.beginPath();g.moveTo(fx-26,my-4);g.quadraticCurveTo(fx,my+40,fx+26,my-4);g.quadraticCurveTo(fx,my+4,fx-26,my-4);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(fx-21,my-3);g.quadraticCurveTo(fx,my+7,fx+21,my-3);g.lineTo(fx+19,my+4);g.quadraticCurveTo(fx,my+12,fx-19,my+4);g.fill();g.fillStyle='#e8606a';g.beginPath();g.ellipse(fx,my+22,12,7,0,0,7);g.fill();g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(fx-26,my-4);g.quadraticCurveTo(fx,my+40,fx+26,my-4);g.stroke();}
  else{const up=smile?-8:(sad?7:0);
    g.fillStyle=O.lip;g.beginPath();g.moveTo(fx-24,my+up*.5);g.quadraticCurveTo(fx-10,my-10,fx,my-6);g.quadraticCurveTo(fx+10,my-10,fx+24,my+up*.5);g.quadraticCurveTo(fx,my+4+(smile?5:0),fx-24,my+up*.5);g.fill();
    g.beginPath();g.moveTo(fx-22,my+up*.5);g.quadraticCurveTo(fx,my+22+(smile?5:0)-(sad?6:0),fx+22,my+up*.5);g.quadraticCurveTo(fx,my+4,fx-22,my+up*.5);g.fill();
    g.strokeStyle='rgba(60,20,20,.9)';g.lineWidth=4.4;g.beginPath();g.moveTo(fx-24,my+up*.5);g.quadraticCurveTo(fx,my+4+(smile?6:0)-(sad?3:0),fx+24,my+up*.5);g.stroke();}
}
function strandsT(O,list){g.strokeStyle=O.hairH;g.lineWidth=4;g.lineCap='round';for(const [a,b,c,dd,e,f] of list){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(c,dd,e,f);g.stroke();}}
function hairBackT(O){
  g.fillStyle=O.hair;g.strokeStyle=OUT;g.lineWidth=6;
  if(O.long){g.beginPath();g.moveTo(-92,-30);g.bezierCurveTo(-112,40,-104,200,-84,270);g.lineTo(84,270);g.bezierCurveTo(104,200,112,40,92,-30);g.closePath();g.fill();g.stroke();}
  else if(O.beanie){g.beginPath();g.moveTo(-92,-30);g.bezierCurveTo(-118,50,-112,150,-88,214);g.lineTo(88,214);g.bezierCurveTo(112,150,118,50,92,-30);g.closePath();g.fill();g.stroke();}
  else{g.beginPath();g.moveTo(-92,-30);g.bezierCurveTo(-106,24,-100,74,-76,106);g.lineTo(-28,92);g.lineTo(0,112);g.lineTo(30,92);g.lineTo(76,106);g.bezierCurveTo(100,74,106,24,92,-30);g.closePath();g.fill();g.stroke();}}
function hairFrontT(O){
  g.fillStyle=O.hair;g.strokeStyle=OUT;g.lineWidth=6;
  if(O.beanie){
    for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*84,-44);g.bezierCurveTo(sx*104,10,sx*100,86,sx*90,160);g.quadraticCurveTo(sx*70,186,sx*56,160);g.bezierCurveTo(sx*70,100,sx*72,30,sx*66,-34);g.closePath();g.fill();g.stroke();}
    strandsT(O,[[-86,-10,-96,60,-84,140],[86,-10,96,60,84,140],[-76,0,-82,70,-70,130],[76,0,82,70,70,130]]);
    g.fillStyle=O.hat;g.beginPath();g.moveTo(-88,-50);g.bezierCurveTo(-98,-150,-34,-186,0,-186);g.bezierCurveTo(34,-186,98,-150,88,-50);g.closePath();g.fill();g.stroke();
    g.fillStyle='rgba(0,0,0,.14)';g.beginPath();g.moveTo(0,-186);g.bezierCurveTo(34,-186,98,-150,88,-50);g.lineTo(18,-54);g.closePath();g.fill();
    g.fillStyle=O.hatCuff;rr(-96,-78,192,40,16);g.fill();g.stroke();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=3.5;for(let k=-80;k<=80;k+=16){g.beginPath();g.moveTo(k,-74);g.lineTo(k,-42);g.stroke();}
  }else if(O.long){
    g.beginPath();g.moveTo(-90,-22);g.bezierCurveTo(-110,-112,-26,-134,0,-122);g.bezierCurveTo(26,-134,110,-112,90,-22);g.bezierCurveTo(78,-56,50,-80,4,-84);g.bezierCurveTo(-50,-80,-78,-56,-90,-22);g.closePath();g.fill();g.stroke();
    for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*86,-26);g.bezierCurveTo(sx*104,40,sx*100,130,sx*92,250);g.lineTo(sx*66,246);g.bezierCurveTo(sx*74,130,sx*72,40,sx*62,-14);g.closePath();g.fill();g.stroke();}
    strandsT(O,[[-56,-112,-70,-80,-66,-44],[40,-116,66,-84,70,-44],[-88,0,-96,100,-88,220],[88,0,96,100,88,220]]);
  }else{
    g.beginPath();g.moveTo(-94,-10);g.bezierCurveTo(-120,-116,-46,-156,10,-148);g.bezierCurveTo(88,-142,124,-72,96,-8);g.bezierCurveTo(90,-44,70,-66,50,-74);g.bezierCurveTo(48,-40,38,-22,22,-10);g.bezierCurveTo(14,-46,6,-70,0,-90);g.bezierCurveTo(-6,-60,-24,-34,-52,-22);g.bezierCurveTo(-66,-34,-84,-30,-94,-10);g.closePath();g.fill();g.stroke();
    for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*92,-24);g.bezierCurveTo(sx*116,14,sx*108,56,sx*92,88);g.bezierCurveTo(sx*86,60,sx*84,22,sx*78,-14);g.closePath();g.fill();g.stroke();}
    g.fillStyle=O.hairD;g.globalAlpha=.4;g.beginPath();g.moveTo(-26,-118);g.bezierCurveTo(24,-136,80,-110,94,-50);g.lineTo(66,-70);g.bezierCurveTo(46,-108,12,-114,-26,-118);g.fill();g.globalAlpha=1;
    strandsT(O,[[-70,-100,-36,-132,10,-138],[14,-136,62,-124,88,-76],[-40,-60,-16,-86,-2,-108],[30,-56,44,-84,40,-112],[-90,-34,-102,-4,-92,34],[90,-34,102,-4,92,34],[-12,-122,-44,-108,-68,-76]]);
    g.strokeStyle=O.hair;g.lineWidth=6;g.beginPath();g.moveTo(-16,-146);g.quadraticCurveTo(-8,-170,10,-166);g.moveTo(30,-146);g.quadraticCurveTo(48,-168,62,-150);g.stroke();}}
function person(x,y,s,P,O){
  const d={facing:1,bob:0,wp:0,wa:0,aR:.12,eR:.1,aL:-.12,eL:-.1,headTilt:0,headDown:0,expr:'neutral',bq:false,lean:0,sit:false,...P};
  g.save();g.translate(x,y);g.scale(s*d.facing,s);
  g.fillStyle='rgba(20,28,45,.35)';g.beginPath();g.ellipse(0,6,150,22,0,0,7);g.fill();
  const hipY=(d.sit?-150:-262)+d.bob,scY=hipY-208,swing=d.sit?.22:d.wa*Math.sin(d.wp),legW=O.male?48:44,lean=d.lean*40;
  const lt=d.sit?75:122,ls=d.sit?135:120;
  const lr=limbPts([44,hipY],swing,lt,d.sit?.04:swing*.4-Math.max(0,Math.sin(d.wp))*d.wa*.5,ls),ll=limbPts([-44,hipY],-swing,lt,d.sit?-.04:-swing*.4-Math.max(0,-Math.sin(d.wp))*d.wa*.5,ls);
  strokeLimb(ll,legW,O.pants);strokeLimb(lr,legW,O.pants);boot(ll[2],O);boot(lr[2],O);
  if(!O.male){g.strokeStyle='rgba(20,40,80,.5)';g.lineWidth=3;for(const f of[ll,lr]){g.beginPath();g.moveTo(f[0][0]+10,f[0][1]);g.lineTo(f[1][0]+10,f[1][1]);g.lineTo(f[2][0]+10,f[2][1]);g.stroke();}}
  const shL=[-96+lean,scY+20],shR=[96+lean,scY+20];
  const armLB=limbPts(shL,d.aL,102,d.aL+d.eL,98);strokeLimb(armLB,38,O.coat);
  // торс (пальто)
  g.save();g.translate(lean,0);g.strokeStyle=OUT;g.lineWidth=6;
  if(O.polo){
    g.fillStyle=O.shirt;g.beginPath();g.moveTo(-52,scY);g.lineTo(52,scY);g.lineTo(56,hipY+40);g.lineTo(-56,hipY+40);g.closePath();g.fill();g.stroke();
    g.lineWidth=4;g.beginPath();g.moveTo(0,scY+6);g.lineTo(0,scY+140);g.stroke();for(let k=0;k<3;k++){g.fillStyle='#e3dccb';circ(0,scY+44+k*38,6);g.fill();g.stroke();}
    g.lineWidth=6;g.fillStyle=O.coat;for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*100,scY);g.lineTo(sx*52,scY);g.lineTo(sx*64,hipY+60);g.lineTo(sx*92,hipY+150);g.lineTo(sx*112,hipY+150);g.lineTo(sx*78,hipY+40);g.closePath();g.fill();g.stroke();}
    g.fillStyle=O.coatD;for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*52,scY);g.lineTo(sx*18,scY+70);g.lineTo(sx*54,scY+140);g.lineTo(sx*66,hipY+60);g.closePath();g.fill();g.stroke();}
    g.fillStyle=O.coat;for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*46,scY+4);g.lineTo(sx*84,scY-8);g.lineTo(sx*100,scY+18);g.lineTo(sx*60,scY+44);g.closePath();g.fill();g.stroke();}
  }else{
    g.fillStyle=O.coat;g.beginPath();
    if(O.flare){g.moveTo(-104,scY);g.lineTo(104,scY);g.lineTo(76,hipY-26);g.lineTo(118,hipY+150);g.lineTo(-118,hipY+150);g.lineTo(-76,hipY-26);}
    else{g.moveTo(-104,scY);g.lineTo(104,scY);g.lineTo(84,hipY+20);g.lineTo(96,hipY+140);g.lineTo(-96,hipY+140);g.lineTo(-84,hipY+20);}
    g.closePath();g.fill();g.stroke();
    g.save();g.clip();const sh=g.createLinearGradient(-104,0,104,0);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=sh;g.fillRect(-140,scY-10,280,500);g.restore();
    g.strokeStyle='rgba(0,0,0,.42)';g.lineWidth=4;g.beginPath();g.moveTo(0,scY+10);g.lineTo(0,hipY+150);g.stroke();
    if(O.flare){g.fillStyle=O.coatD;g.strokeStyle=OUT;g.lineWidth=5;rr(-82,hipY-46,164,22,6);g.fill();g.stroke();g.fillStyle='#d9b46a';rr(-12,hipY-50,24,30,4);g.fill();g.stroke();
      g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=4;g.beginPath();g.moveTo(-40,hipY);g.quadraticCurveTo(-52,hipY+80,-64,hipY+140);g.moveTo(44,hipY);g.quadraticCurveTo(58,hipY+80,70,hipY+140);g.stroke();}
    if(O.collar){g.fillStyle=O.coat;g.strokeStyle=OUT;g.lineWidth=6;g.beginPath();g.moveTo(-60,scY-40);g.lineTo(60,scY-40);g.lineTo(76,scY+14);g.lineTo(-76,scY+14);g.closePath();g.fill();g.stroke();}
  }
  g.restore();
  // шея + голова
  const nb=[lean,scY-6];
  g.save();g.translate(nb[0],nb[1]);g.rotate(d.headTilt+d.headDown*.32);g.translate(0,d.headDown*14);
  g.fillStyle=O.skinD;g.strokeStyle=OUT;g.lineWidth=6;rr(-28,-52,56,64,12);g.fill();g.stroke();
  if(O.polo){g.fillStyle=O.skinD;g.beginPath();g.moveTo(-30,-8);g.lineTo(0,30);g.lineTo(30,-8);g.fill();g.strokeStyle='#cfd2d8';g.lineWidth=3.4;g.beginPath();g.moveTo(-26,-2);g.quadraticCurveTo(0,40,26,-2);g.stroke();
    g.fillStyle=O.shirt;g.strokeStyle=OUT;g.lineWidth=5;for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*2,10);g.lineTo(sx*46,-22);g.lineTo(sx*60,12);g.lineTo(sx*14,38);g.closePath();g.fill();g.stroke();}}
  if(O.flare){g.fillStyle=O.trim;g.strokeStyle=OUT;g.lineWidth=5;g.beginPath();g.ellipse(0,2,76,26,0,0,7);g.fill();g.stroke();for(let k=0;k<12;k++){const a=k/12*Math.PI*2;circ(Math.cos(a)*68,Math.sin(a)*20+2,13);g.fill();g.stroke();}}
  g.translate(0,-148);
  hairBackT(O);
  g.fillStyle=O.skin;g.strokeStyle=OUT;g.lineWidth=6;
  for(const sx of[-1,1]){g.beginPath();g.ellipse(sx*92,4,14,26,0,0,7);g.fill();g.stroke();}
  headShapeT();g.fill();g.stroke();
  g.save();headShapeT();g.clip();const hsg=g.createLinearGradient(-92,0,92,0);hsg.addColorStop(0,'rgba(0,0,0,0)');hsg.addColorStop(1,'rgba(90,50,30,.26)');g.fillStyle=hsg;g.fillRect(-100,-120,200,240);g.restore();
  faceT(O,d,14);hairFrontT(O);
  g.restore();
  const armRF=limbPts(shR,d.aR,102,d.aR+d.eR,98);strokeLimb(armRF,38,O.coat);
  for(const [arm,isR] of[[armLB,false],[armRF,true]]){const e=arm[2];g.fillStyle=O.skin;g.strokeStyle=OUT;g.lineWidth=6;circ(e[0],e[1],28);g.fill();g.stroke();
    if(O.polo&&!isR){g.strokeStyle='#cfd2d8';g.lineWidth=4;g.beginPath();g.arc(e[0]+8,e[1]+10,8,0,7);g.stroke();}}
  if(d.bq){const e=armRF[2];bouquet(e[0]-6,e[1]-36,.78,-.12);}
  g.restore();
  return {mx:x+(lean+18)*s*d.facing,my:y+(scY-6-148+54)*s,shY:scY};
}
