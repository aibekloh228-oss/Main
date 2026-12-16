const {chromium}=require('playwright'); const fs=require('fs'); const {spawn}=require('child_process');
(async()=>{
 const [from,to,out]=[+process.argv[2],+process.argv[3],process.argv[4]];
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
 await p.goto('file://'+process.cwd()+'/render.html');
 const tl=JSON.parse(fs.readFileSync('timeline.json')); const env=JSON.parse(fs.readFileSync('env.json'));
 await p.evaluate(([a,b])=>setData(a,b),[tl,env]);
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p',out]);
 const N=Math.round(tl.total*30);
 for(let f=from; f<Math.min(to,N); f++){
   await p.evaluate(t=>frame(t),f/30);
   const buf=await p.screenshot({type:'jpeg',quality:93});
   if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));
   if(f%300==0) console.log(out,f,'/',N);
 }
 ff.stdin.end(); await new Promise(r=>ff.on('close',r)); await b.close();
})();
