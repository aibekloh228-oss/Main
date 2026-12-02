const {chromium}=require('/home/user/Main/dauren-2d-studio/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:1600,height:1600}});await p.goto('file://'+__dirname+'/map.html');await p.locator('canvas').screenshot({path:'island_map.png'});await b.close();})();
