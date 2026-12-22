const{chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:2});p.on('pageerror',e=>console.log(e.message));await p.goto('file://'+__dirname+'/t3.html');
await p.evaluate(()=>{const s=document.getElementById('s');s.setAttribute('width',1080);s.setAttribute('height',1350);s.setAttribute('viewBox','0 0 1080 1350');
 // clean rounded sleeves
 arm2=function(k,sd,a){const w=k.sw,sh=[sd*(w-22),52],U=k.ul,Fo=k.fl;let dx=a[0]-sh[0],dy=a[1]-sh[1],d=Math.min(U+Fo-2,Math.hypot(dx,dy));const B=Math.atan2(dy,dx),A=Math.acos(cl((U*U+d*d-Fo*Fo)/(2*U*d),-1,1)),bd=a[4]==null?(a[1]>130?sd:-sd):a[4];
  const el=[sh[0]+Math.cos(B-bd*A)*U,sh[1]+Math.sin(B-bd*A)*U],h=[sh[0]+Math.cos(B)*d,sh[1]+Math.sin(B)*d],fa=Math.atan2(h[1]-el[1],h[0]-el[0])*57.3-90,D=`M${sh} L${el} L${h}`,W=58;
  return hnd(h[0],h[1],fa+(a[3]||0),a[2]||'rest',-sd)+P(D,'none',W+12,BK)+P(D,'none',W,k.sl)+P(`M${sh[0]-sd*16},${sh[1]-14} L${sh[0]-sd*22},${sh[1]+14}`,'none',W-6,k.sl)};
 const BB=()=>G('translate(0,-6) scale(1.12,1.05)',BEAN().replaceAll('#e23b3b','#8c8c8c').replaceAll('#8f1d1d','#4d4d4d'));
 const kh=hairT.kid; hairT.kid=o=>{const r=kh(o);return[r[0],P('M-88,-50 C-70,-24 -30,-18 -6,-50 C20,-20 66,-24 88,-50 L60,-84 H-60Z',BK,4)+BB()]};
 hairT.beard=o=>[P('M-94,-60 C-112,-20 -112,30 -104,62 L-90,48 L-84,64 L-72,44 L-74,-40Z M94,-60 C112,-20 112,30 104,62 L90,48 L84,64 L72,44 L74,-40Z','#dedede',5),P('M-88,-50 C-70,-28 -30,-24 -6,-50 C20,-24 66,-28 88,-50 L60,-84 H-60Z','#dedede',5)+BB()]; 
 const op=person; T3.beard={...T3.beard};
 window.old=o=>{ // same boy, long beard, same clothes
  const bd=P('M-90,2 C-78,44 -48,48 -30,42 Q0,24 30,42 C48,48 78,44 90,2 C104,110 74,250 6,330 C-66,250 -104,110 -90,2Z','#dedede',6)+P('M-34,110 Q-40,190 -14,250 M8,110 Q4,200 10,280 M42,100 Q46,170 26,230','none',3.5,'#9a9a9a')+E(6,62,16,7,'#3a3a3a',5);
  const k0=T3.beard;return op({...o,k:'beard'})+G(`translate(${o.x},${o.y}) scale(${o.s}) translate(0,-4) rotate(${o.tilt||0}) scale(1.42) translate(0,-100)`,bd)};
 const web=P('M0,0 L150,0 M0,0 L140,60 M0,0 L95,115 M0,0 L20,150 M0,0 M60,0 Q62,22 56,24 Q46,40 38,46 Q22,58 8,60 M112,0 Q112,40 104,45 Q92,70 71,86 Q44,108 15,112','none',4,'#8a8a8a');
 const panel=(y,g,i)=>`<clipPath id="pp${i}"><rect x="40" y="${y}" width="1000" height="500"/></clipPath><g clip-path="url(#pp${i})"><g transform="translate(0,${y})">${g}</g></g>`+RC(40,y,1000,500,'none',0,12);
 const bg=(sd,dx,dy)=>G(`translate(${dx},${dy}) scale(1.05)`,shelves(sd));
 const p1=bg(1,-20,-330)+person({k:'mom',x:300,y:312,s:1.02,mood:'happy',mouth:.5,look:[.6,.3],aL:[-104,330,'rest',0],aR:[222,-10,'point',0]})+person({k:'kid',x:800,y:382,s:.98,mood:'flat',look:[-.6,-.6],aL:[-92,278,'rest',0],aR:[92,278,'rest',0]});
 const p2=bg(1,-20,-330)+G('translate(46,6) scale(1.5)',web)+G('translate(1034,6) scale(-1.5,1.5)',web)+old({x:540,y:372,s:.96,mood:'bored',look:[0,0],aL:[-92,278,'rest',0],aR:[92,278,'rest',0]});
 s.innerHTML=RC(0,0,1080,1350,'#fff',0,0)+panel(150,p1,1)+panel(810,p2,2)});
await p.screenshot({path:'/home/user/Main/mem_komiks.png'});await b.close()})()
