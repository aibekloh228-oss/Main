const{chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/v.html');const tl=JSON.parse(fs.readFileSync('tl.json'));await p.evaluate(d=>setData(d),tl);
const[m,a,z,o]=process.argv.slice(2);
if(m=='still'){const ts=a.split(',').map(Number);for(let i=0;i<ts.length;i++){await p.evaluate(t=>frame(t),ts[i]);await p.screenshot({path:`${z}_${String(i).padStart(2,'0')}.jpg`,type:'jpeg',quality:85})}}
else{const N=Math.round(tl.total*15),ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','15','-c:v','mjpeg','-i','-','-vf','fps=30','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p',o]);
for(let f=+a;f<Math.min(+z,N);f++){await p.evaluate(t=>frame(t),f/15+.001);const u=await p.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(u))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close()})()
