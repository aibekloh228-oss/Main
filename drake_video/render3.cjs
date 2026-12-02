const {chromium}=require('/home/user/Main/dauren-2d-studio/node_modules/playwright');const fs=require('fs');const {spawn}=require('child_process');
(async()=>{const mode=process.argv[2];const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});
await p.goto('file://'+__dirname+'/anim3.html');
const textOn=process.argv[3]!=='clean';await p.evaluate(v=>{TEXT=v},textOn);
if(mode==='test'){fs.mkdirSync('test',{recursive:true});for(const t of process.argv.slice(4).map(Number)){await p.evaluate(t=>render(t),t);await p.screenshot({path:`test/f_${t}.png`});}await b.close();return;}
const fps=30,total=16.0,n=Math.round(total*fps);
const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-preset','medium',(textOn?'silent_text.mp4':'silent_clean.mp4')],{stdio:['pipe','inherit','inherit']});
for(let f=0;f<n;f++){await p.evaluate(t=>render(t),f/fps);const buf=await p.screenshot({type:'jpeg',quality:94});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(f%100==0)console.log('frame',f,'/',n);}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done');})();
