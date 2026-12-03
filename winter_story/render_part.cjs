const {chromium}=require('/home/user/Main/dauren-2d-studio/node_modules/playwright');const {spawn}=require('child_process');
(async()=>{const a=+process.argv[2],b2=+process.argv[3],out=process.argv[4];const br=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await br.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/anim.html');
const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','fast',out],{stdio:['pipe','inherit','inherit']});
for(let f=a;f<b2;f++){await p.evaluate(t=>render(t),f/30);const buf=await p.screenshot({type:'jpeg',quality:94});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await br.close();console.log('part done',a);})();
