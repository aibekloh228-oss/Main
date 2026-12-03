/* ================= персонажи (реалистичные пропорции) ================= */
const OF={
 hero:{male:true,skin:'#efc8a2',skinD:'#d2a07a',hair:'#6a4a2c',hairH:'#b98d52',hairD:'#46301c',iris:'#7d6038',coat:'#2b2e35',coatD:'#1b1d23',shirt:'#f6f4ee',pants:'#16181e',boots:'#0f1015',lip:'#b9665c',stubble:true,polo:true},
 girl:{male:false,skin:'#f3d3b9',skinD:'#d9ab8f',hair:'#7a4527',hairH:'#bb7a44',hairD:'#4d2b16',iris:'#5a3b24',coat:'#c8312e',coatD:'#8d1f20',trim:'#f4f1ec',hat:'#d52f31',hatCuff:'#e8504f',pants:'#3d5f93',boots:'#5a3a28',lip:'#c4505a',beanie:true},
 guy:{male:true,skin:'#ebc4a0',skinD:'#cd9f7a',hair:'#17181e',hairH:'#3d4150',hairD:'#0b0c10',iris:'#3a2a1c',coat:'#15171d',coatD:'#0b0c10',pants:'#16181e',boots:'#0f1015',lip:'#b3655e',long:true,collar:true}
};
function limb(p0,a1,l1,a2,l2,w,col){const k=[p0[0]+Math.sin(a1)*l1,p0[1]+Math.cos(a1)*l1],e=[k[0]+Math.sin(a2)*l2,k[1]+Math.cos(a2)*l2];
  g.lineCap='round';g.lineJoin='round';g.strokeStyle=OUT;g.lineWidth=w+8;g.beginPath();g.moveTo(...p0);g.lineTo(...k);g.lineTo(...e);g.stroke();g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...p0);g.lineTo(...k);g.lineTo(...e);g.stroke();return [p0,k,e];}
function bouquet(x,y,s,rot){
  g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.lineWidth=4;g.strokeStyle=OUT;
  g.fillStyle='#e6d6b2';g.beginPath();g.moveTo(-8,70);g.lineTo(-46,-26);g.lineTo(46,-26);g.lineTo(8,70);g.closePath();g.fill();g.stroke();
  g.strokeStyle='#2c7a45';g.lineWidth=6;for(const a of[-.5,-.25,0,.25,.5]){g.beginPath();g.moveTo(0,40);g.lineTo(Math.sin(a)*60,-60);g.stroke();}
  g.lineWidth=4;g.strokeStyle=OUT;for(const [dx,dy,r] of[[-52,-70,24],[-18,-92,26],[22,-86,25],[54,-62,24],[0,-60,22],[-30,-48,20],[32,-44,20]]){g.fillStyle='#cf2733';circ(dx,dy,r);g.fill();g.stroke();g.strokeStyle='#8c1620';g.lineWidth=3;g.beginPath();g.arc(dx,dy,r*.55,.4,4.2);g.stroke();g.strokeStyle=OUT;g.lineWidth=4;}
  g.fillStyle='#2f8a4c';for(const sx of[-1,1]){g.beginPath();g.ellipse(sx*54,-12,30,13,sx*.6,0,7);g.fill();g.stroke();}
  g.fillStyle='#c43a3a';g.fillRect(-14,-6,28,12);g.strokeRect(-14,-6,28,12);g.restore();}
function wave(a,b,n,amp,ph=0){const pts=[];for(let i=0;i<=n;i++){const u=i/n;pts.push([lerp(a[0],b[0],u)+Math.sin(u*Math.PI*3+ph)*amp,lerp(a[1],b[1],u)]);}return pts;}
function headShape(){g.beginPath();g.moveTo(-40,-6);g.bezierCurveTo(-41,-48,-22,-58,0,-58);g.bezierCurveTo(22,-58,41,-48,40,-6);g.bezierCurveTo(39,24,22,52,0,57);g.bezierCurveTo(-22,52,-39,24,-40,-6);g.closePath();}
function eye(x,y,O,look,lash,sad,closed){
  g.save();g.translate(x,y);
  if(closed){g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.moveTo(-11,0);g.quadraticCurveTo(0,6,11,0);g.stroke();g.restore();return;}
  g.beginPath();g.moveTo(-12,1);g.quadraticCurveTo(0,-10,12,0);g.quadraticCurveTo(0,8,-12,1);g.closePath();g.fillStyle='#fbfbf8';g.fill();
  g.save();g.clip();g.fillStyle=O.iris;circ(look*3,-1,6.2);g.fill();g.fillStyle='#0b0b0d';circ(look*3,-1,3);g.fill();g.fillStyle='rgba(255,255,255,.9)';circ(look*3-2,-3,1.5);g.fill();g.restore();
  g.strokeStyle=OUT;g.lineWidth=3.2;g.lineCap='round';g.beginPath();g.moveTo(-12,1);g.quadraticCurveTo(0,-10,12,0);g.stroke();
  g.lineWidth=1.6;g.beginPath();g.moveTo(-10,2);g.quadraticCurveTo(0,8,11,1);g.stroke();
  if(lash){g.lineWidth=2.4;for(const [a,b] of[[8,-3],[11,-1],[13,2]]){g.beginPath();g.moveTo(a,b+1);g.lineTo(a+4,b-4);g.stroke();}}
  g.restore();}
function faceDetails(O,d,fx){
  const sad=d.expr==='sad',smile=d.expr==='smile',laugh=d.expr==='laugh';
  // скулы/тень
  g.fillStyle=O.skinD;g.globalAlpha=.35;g.beginPath();g.ellipse(-26+fx*.6,22,10,16,.2,0,7);g.fill();g.globalAlpha=1;
  if(!O.male){g.fillStyle='rgba(235,120,120,.35)';for(const bx of[-24,24]){g.beginPath();g.ellipse(bx+fx,22,11,7,0,0,7);g.fill();}}
  if(O.stubble){g.fillStyle='rgba(60,40,28,.32)';for(let i=0;i<120;i++){const a=rnd(i)*Math.PI,r=rnd(i+9);const x=Math.cos(a)*34*(.55+r*.45),y=24+Math.sin(a)*34*(.35+r*.65)*.9;if(y>20&&y<54&&Math.abs(x)<36)circ(x,y,1.1);g.fill();}g.fillStyle='rgba(60,40,28,.22)';g.beginPath();g.ellipse(fx*.6,36,18,9,0,0,7);g.fill();}
  // глаза
  const lk=d.look??.4;eye(-17+fx,-6,O,lk,!O.male,sad,d.closed);eye(17+fx,-6,O,lk,!O.male,sad,d.closed);
  // брови
  g.fillStyle=O.hairD;g.strokeStyle=O.hairD;g.lineCap='round';const bt=O.male?5:3.2;
  g.lineWidth=bt;g.beginPath();if(sad){g.moveTo(-30+fx,-18);g.quadraticCurveTo(-20+fx,-27,-8+fx,-28);g.moveTo(30+fx,-18);g.quadraticCurveTo(20+fx,-27,8+fx,-28);}else{g.moveTo(-30+fx,-21);g.quadraticCurveTo(-19+fx,-28,-7+fx,-24);g.moveTo(30+fx,-21);g.quadraticCurveTo(19+fx,-28,7+fx,-24);}g.stroke();
  // нос
  g.strokeStyle='rgba(120,70,50,.85)';g.lineWidth=2.6;g.beginPath();g.moveTo(fx+2,-4);g.lineTo(fx+5,15);g.quadraticCurveTo(fx-1,21,fx-6,18);g.stroke();g.beginPath();g.moveTo(fx+5,19);g.quadraticCurveTo(fx+10,19,fx+11,15);g.stroke();
  g.fillStyle='rgba(140,80,60,.25)';g.beginPath();g.ellipse(fx+8,18,6,4,0,0,7);g.fill();
  // губы
  const my=34;g.lineJoin='round';
  if(laugh){g.fillStyle='#4a1a1c';g.beginPath();g.moveTo(fx-15,my-3);g.quadraticCurveTo(fx,my+22,fx+15,my-3);g.quadraticCurveTo(fx,my+2,fx-15,my-3);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(fx-12,my-2);g.quadraticCurveTo(fx,my+4,fx+12,my-2);g.lineTo(fx+11,my+2);g.quadraticCurveTo(fx,my+7,fx-11,my+2);g.fill();g.strokeStyle=OUT;g.lineWidth=2.2;g.beginPath();g.moveTo(fx-15,my-3);g.quadraticCurveTo(fx,my+22,fx+15,my-3);g.stroke();}
  else{
    const up=smile?-4:(sad?3:0);
    g.fillStyle=O.lip;g.beginPath();g.moveTo(fx-14,my+up*.5);g.quadraticCurveTo(fx-6,my-6,fx,my-3);g.quadraticCurveTo(fx+6,my-6,fx+14,my+up*.5);g.quadraticCurveTo(fx,my+2+(smile?3:0),fx-14,my+up*.5);g.fill();
    g.fillStyle=O.lip;g.beginPath();g.moveTo(fx-13,my+up*.5);g.quadraticCurveTo(fx,my+13+(smile?3:0)-(sad?3:0),fx+13,my+up*.5);g.quadraticCurveTo(fx,my+2,fx-13,my+up*.5);g.fill();
    g.strokeStyle='rgba(60,20,20,.85)';g.lineWidth=2.4;g.beginPath();g.moveTo(fx-14,my+up*.5);g.quadraticCurveTo(fx,my+2+(smile?4:0)-(sad?1:0),fx+14,my+up*.5);g.stroke();
    if(sad&&O.stubble){g.strokeStyle='rgba(60,20,20,.6)';g.lineWidth=2;g.beginPath();g.moveTo(fx-14,my+3);g.lineTo(fx-17,my+7);g.moveTo(fx+14,my+3);g.lineTo(fx+17,my+7);g.stroke();}}
}
function hairBack(O){
  if(O.long){g.fillStyle=O.hair;g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(-46,-24);g.bezierCurveTo(-60,20,-56,110,-44,170);g.lineTo(44,170);g.bezierCurveTo(56,110,60,20,46,-24);g.closePath();g.fill();g.stroke();}
  else if(O.beanie){g.fillStyle=O.hair;g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(-46,-18);g.bezierCurveTo(-64,30,-60,90,-46,120);g.lineTo(46,120);g.bezierCurveTo(60,90,64,30,46,-18);g.closePath();g.fill();g.stroke();}
  else{g.fillStyle=O.hair;g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(-46,-20);g.bezierCurveTo(-58,14,-54,48,-40,66);g.lineTo(-12,58);g.lineTo(0,70);g.lineTo(14,58);g.lineTo(40,66);g.bezierCurveTo(54,48,58,14,46,-20);g.closePath();g.fill();g.stroke();}}
function strands(O,list){g.strokeStyle=O.hairH;g.lineWidth=2.4;g.lineCap='round';for(const [a,b,c,dd,e,f] of list){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(c,dd,e,f);g.stroke();}}
function hairFront(O,d){
  if(O.beanie){ // шапка + пряди по бокам
    g.fillStyle=O.hair;g.strokeStyle=OUT;g.lineWidth=4;
    for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*40,-30);g.bezierCurveTo(sx*52,0,sx*50,40,sx*44,80);g.quadraticCurveTo(sx*34,96,sx*28,84);g.bezierCurveTo(sx*36,50,sx*38,10,sx*34,-26);g.closePath();g.fill();g.stroke();}
    strands(O,[[-44,-8,-50,30,-42,70],[44,-8,50,30,42,70],[-38,0,-42,30,-36,58],[38,0,42,30,36,58]]);
    g.fillStyle=O.hat;g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(-46,-24);g.bezierCurveTo(-52,-84,-18,-102,0,-102);g.bezierCurveTo(18,-102,52,-84,46,-24);g.closePath();g.fill();g.stroke();
    g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.moveTo(0,-102);g.bezierCurveTo(18,-102,52,-84,46,-24);g.lineTo(10,-26);g.closePath();g.fill();
    g.fillStyle=O.hatCuff;rr(-50,-40,100,22,10);g.fill();g.stroke();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2.4;for(let k=-40;k<=40;k+=10){g.beginPath();g.moveTo(k,-38);g.lineTo(k,-20);g.stroke();}
  }else if(O.long){
    g.fillStyle=O.hair;g.strokeStyle=OUT;g.lineWidth=4;
    g.beginPath();g.moveTo(-46,-12);g.bezierCurveTo(-58,-64,-14,-72,0,-66);g.bezierCurveTo(14,-72,58,-64,46,-12);g.bezierCurveTo(40,-30,26,-44,2,-46);g.bezierCurveTo(-26,-44,-40,-30,-46,-12);g.closePath();g.fill();g.stroke();
    for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*44,-14);g.bezierCurveTo(sx*52,20,sx*50,70,sx*46,130);g.lineTo(sx*34,128);g.bezierCurveTo(sx*38,70,sx*38,20,sx*32,-8);g.closePath();g.fill();g.stroke();}
    strands(O,[[-30,-60,-36,-40,-34,-22],[20,-62,34,-44,36,-22],[-44,0,-48,50,-44,110],[44,0,48,50,44,110]]);
  }else{ // герой: лохматая причёска с чёлкой «шторками»
    g.fillStyle=O.hair;g.strokeStyle=OUT;g.lineWidth=4;
    g.beginPath();g.moveTo(-48,-6);g.bezierCurveTo(-64,-58,-24,-82,6,-76);g.bezierCurveTo(46,-72,64,-34,50,-4);g.bezierCurveTo(48,-20,38,-30,28,-36);g.bezierCurveTo(26,-18,20,-8,12,-4);g.bezierCurveTo(8,-30,2,-42,0,-46);g.bezierCurveTo(-6,-30,-14,-16,-26,-8);g.bezierCurveTo(-34,-12,-42,-10,-48,-6);g.closePath();g.fill();g.stroke();
    // клоки у висков и над ушами
    for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*46,-14);g.bezierCurveTo(sx*58,8,sx*54,30,sx*46,44);g.bezierCurveTo(sx*44,30,sx*42,10,sx*40,-8);g.closePath();g.fill();g.stroke();}
    g.fillStyle=O.hairD;g.globalAlpha=.4;g.beginPath();g.moveTo(-14,-60);g.bezierCurveTo(10,-70,40,-56,48,-26);g.lineTo(34,-36);g.bezierCurveTo(24,-56,6,-60,-14,-60);g.fill();g.globalAlpha=1;
    strands(O,[[-36,-52,-18,-66,6,-70],[8,-70,32,-64,44,-40],[-20,-30,-8,-44,-2,-56],[16,-26,22,-42,20,-58],[-46,-20,-52,-4,-46,16],[44,-20,52,-4,46,16],[-6,-62,-22,-54,-34,-40]]);
    // выбившиеся пряди над головой
    g.strokeStyle=O.hair;g.lineWidth=3.2;g.beginPath();g.moveTo(-8,-74);g.quadraticCurveTo(-4,-86,6,-84);g.moveTo(14,-74);g.quadraticCurveTo(24,-84,30,-76);g.stroke();}}
function person(x,y,s,P,O){
  const d={facing:1,bob:0,wp:0,wa:0,aR:.12,eR:.1,aL:-.12,eL:-.1,headTilt:0,headDown:0,expr:'neutral',bq:false,lean:0,...P};
  g.save();g.translate(x,y);g.scale(s*d.facing,s);
  g.fillStyle='rgba(20,28,45,.35)';g.beginPath();g.ellipse(0,6,124,18,0,0,7);g.fill();
  const hipY=-330+d.bob,shY=-572+d.bob,hs=O.male?80:68,hh=O.male?52:58,swing=d.wa*Math.sin(d.wp),lw=O.male?44:42,lean=d.lean*40;
  // ноги
  const fbk=limb([-hh*.5,hipY],-swing,170,-swing*.35-Math.max(0,-Math.sin(d.wp))*d.wa*.55,160,lw,O.pants);
  const ffr=limb([hh*.5,hipY],swing,170,swing*.35-Math.max(0,Math.sin(d.wp))*d.wa*.55,160,lw,O.pants);
  for(const f of[fbk,ffr]){const e=f[2];g.fillStyle=O.boots;g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(e[0]-22,e[1]-18);g.lineTo(e[0]+22,e[1]-18);g.lineTo(e[0]+60,e[1]+10);g.quadraticCurveTo(e[0]+66,e[1]+22,e[0]+54,e[1]+24);g.lineTo(e[0]-24,e[1]+24);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(235,240,255,.55)';g.fillRect(e[0]-24,e[1]+18,82,6);}
  if(O.pants==='#3d5f93'){g.strokeStyle='rgba(20,40,80,.55)';g.lineWidth=2.4;for(const f of[fbk,ffr]){g.beginPath();g.moveTo(f[0][0]+8,f[0][1]);g.lineTo(f[1][0]+8,f[1][1]);g.lineTo(f[2][0]+8,f[2][1]);g.stroke();}}
  // задняя рука
  const shL=[-hs+lean,shY+18],shR=[hs+lean,shY+18];
  const armLB=limb(shL,d.aL,125,d.aL+d.eL,115,O.male?34:30,O.coat);
  // торс
  g.save();g.translate(lean,0);
  g.strokeStyle=OUT;g.lineWidth=4;
  if(O.polo){ // белая рубашка-поло под расстёгнутым пальто
    g.fillStyle=O.shirt;g.beginPath();g.moveTo(-40,shY);g.lineTo(40,shY);g.lineTo(46,hipY+30);g.lineTo(-46,hipY+30);g.closePath();g.fill();g.stroke();
    g.beginPath();g.moveTo(0,shY+4);g.lineTo(0,shY+130);g.stroke();for(let k=0;k<3;k++){g.fillStyle='#e3dccb';circ(0,shY+36+k*34,4.5);g.fill();g.stroke();}
    // пальто двумя панелями
    g.fillStyle=O.coat;for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*hs,shY);g.lineTo(sx*40,shY);g.lineTo(sx*50,hipY+40);g.lineTo(sx*78,hipY+160);g.lineTo(sx*hs+sx*10,hipY+160);g.lineTo(sx*(hh+8),hipY+30);g.closePath();g.fill();g.stroke();}
    g.fillStyle=O.coatD;for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*40,shY);g.lineTo(sx*14,shY+60);g.lineTo(sx*46,shY+120);g.lineTo(sx*52,hipY+40);g.closePath();g.fill();g.stroke();}
    g.fillStyle=O.coat;for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*34,shY+6);g.lineTo(sx*66,shY-6);g.lineTo(sx*80,shY+14);g.lineTo(sx*48,shY+34);g.closePath();g.fill();g.stroke();}
  }else{
    g.fillStyle=O.coat;g.beginPath();
    if(!O.male){g.moveTo(-hs,shY);g.lineTo(hs,shY);g.lineTo(hh+4,hipY-20);g.lineTo(hh+44,hipY+150);g.lineTo(-hh-44,hipY+150);g.lineTo(-hh-4,hipY-20);}
    else{g.moveTo(-hs,shY);g.lineTo(hs,shY);g.lineTo(hh+4,hipY+10);g.lineTo(hh+12,hipY+130);g.lineTo(-hh-12,hipY+130);g.lineTo(-hh-4,hipY+10);}
    g.closePath();g.fill();g.stroke();
    g.save();g.clip();const sh=g.createLinearGradient(-hs,0,hs,0);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=sh;g.fillRect(-hs-60,shY-10,hs*2+120,500);g.restore();
    g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=3;g.beginPath();g.moveTo(0,shY+6);g.lineTo(0,hipY+150);g.stroke();
    if(!O.male){g.fillStyle=O.coatD;g.strokeStyle=OUT;g.lineWidth=3.5;rr(-hh-8,hipY-34,2*hh+16,16,4);g.fill();g.stroke();g.fillStyle='#d9b46a';rr(-9,hipY-36,18,20,3);g.fill();g.stroke();
      g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=3;g.beginPath();g.moveTo(-30,hipY+10);g.quadraticCurveTo(-36,hipY+80,-44,hipY+140);g.moveTo(34,hipY+10);g.quadraticCurveTo(40,hipY+80,48,hipY+140);g.stroke();}
    if(O.collar){g.fillStyle=O.coat;g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(-44,shY-30);g.lineTo(44,shY-30);g.lineTo(54,shY+10);g.lineTo(-54,shY+10);g.closePath();g.fill();g.stroke();}
  }
  g.restore();
  // голова
  const nx=lean,ny=shY-6;
  g.save();g.translate(nx,ny);g.rotate(d.headTilt+d.headDown*.32);g.translate(0,d.headDown*10);
  // шея
  g.fillStyle=O.skinD;g.strokeStyle=OUT;g.lineWidth=4;rr(-18,-30,36,40,8);g.fill();g.stroke();
  if(O.polo){g.fillStyle=O.skinD;g.beginPath();g.moveTo(-20,-6);g.lineTo(0,18);g.lineTo(20,-6);g.fill(); // вырез на груди
    g.strokeStyle='#c9ccd2';g.lineWidth=2.4;g.beginPath();g.moveTo(-17,-2);g.quadraticCurveTo(0,26,17,-2);g.stroke();}   // тонкая цепочка
  if(O.polo){g.fillStyle=O.shirt;g.strokeStyle=OUT;g.lineWidth=3.5;for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*2,6);g.lineTo(sx*30,-16);g.lineTo(sx*40,6);g.lineTo(sx*10,26);g.closePath();g.fill();g.stroke();}}
  if(!O.male&&!O.polo){g.fillStyle=O.trim;g.strokeStyle=OUT;g.lineWidth=3.5;g.beginPath();g.ellipse(0,0,50,18,0,0,7);g.fill();g.stroke();for(let k=0;k<10;k++){const a=k/10*Math.PI*2;circ(Math.cos(a)*46,Math.sin(a)*14,9);g.fill();g.stroke();}}
  g.translate(0,-84-8);   // центр головы
  hairBack(O);
  g.fillStyle=O.skin;g.strokeStyle=OUT;g.lineWidth=4;headShape();g.fill();g.stroke();
  // уши
  g.fillStyle=O.skin;for(const sx of[-1,1]){g.beginPath();g.ellipse(sx*41,2,6,12,0,0,7);g.fill();g.stroke();}
  g.save();headShape();g.clip();const hsg=g.createLinearGradient(-40,0,40,0);hsg.addColorStop(0,'rgba(0,0,0,0)');hsg.addColorStop(1,'rgba(90,50,30,.28)');g.fillStyle=hsg;g.fillRect(-60,-70,120,140);g.restore();
  faceDetails(O,d,9);
  hairFront(O,d);
  g.restore();
  // передняя рука
  const armRF=limb(shR,d.aR,125,d.aR+d.eR,115,O.male?34:30,O.coat);
  for(const [arm,isR] of[[armLB,false],[armRF,true]]){const e=arm[2];g.fillStyle=O.skin;g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.ellipse(e[0],e[1],20,23,0,0,7);g.fill();g.stroke();
    if(O.polo&&!isR){g.strokeStyle='#c9ccd2';g.lineWidth=3;g.beginPath();g.arc(e[0]+4,e[1]+6,5,0,7);g.stroke();}}
  if(d.bq){const e=armRF[2];bouquet(e[0]-6,e[1]-36,.72,-.12);}
  g.restore();
  return {mx:x+(lean+9+3)*s*d.facing,my:y+(shY-6-84-8+32)*s,shY};
}
