const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
const TL=JSON.parse(fs.readFileSync('timeline.json'));
(async()=>{
 const mode=process.argv[2];
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file://'+process.cwd()+'/anim.html');await p.evaluate(t=>setTL(t),TL);
 if(mode==='test'){
  fs.mkdirSync('test',{recursive:true});
  const ts=process.argv.slice(3).map(Number);
  for(const t of ts){await p.evaluate(t=>render(t),t);await p.screenshot({path:`test/f_${String(t).replace('.','_')}.png`});}
  await b.close();return;}
 const total=TL[TL.length-1].end,fps=30,n=Math.ceil(total*fps);
 const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','medium','silent.mp4'],{stdio:['pipe','inherit','inherit']});
 for(let f=0;f<n;f++){await p.evaluate(t=>render(t),f/fps);
  const buf=await p.screenshot({type:'jpeg',quality:93});
  if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
  if(f%100==0)console.log('frame',f,'/',n);}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done');
})();
