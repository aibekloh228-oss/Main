const {chromium}=require('/home/user/Main/dauren-2d-studio/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:2560,height:1440}});
await p.goto('file://'+__dirname+'/art2.html');
await p.evaluate(()=>avatar());await p.locator('canvas').screenshot({path:'avatar_v2_800.png'});
await p.evaluate(()=>banner());await p.locator('canvas').screenshot({path:'banner_v2_2560x1440.png'});await b.close();})();
