const {chromium}=require('/home/user/Main/dauren-2d-studio/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:576,height:1024}});
await p.goto('file://'+__dirname+'/cap.html');await p.screenshot({path:'caption.png',omitBackground:true});await b.close();})();
