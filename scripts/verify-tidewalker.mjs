import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.1,day:.25}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Fishing Rod',1]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Fishing Rod',...Array(8).fill(null)]}));
  const terrain=[];
  for(let x=-3;x<=3;x++)for(let z=3;z<=12;z++)for(let y=12;y<=20;y++){
   let name=null;
   if(z>=10){if(y<=15)name='Stone';}
   else if(y===12||y<=15&&(x===-3||x===3||z===3))name='Stone';else if(y<=15)name='Water';
   terrain.push([[x,y,z].join(','),name]);
  }
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 const pad=page.locator('.ugn-touch-pad');await pad.waitFor();await page.getByRole('button',{name:'Jump',exact:true}).waitFor();
 const cdp=await page.context().newCDPSession(page);const start=(x,y)=>cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});const end=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/dry.png',timeout:90000});
 let b=await pad.boundingBox();await start(b.x+b.width/2,b.y+b.height*.2);
 const dive=page.getByRole('button',{name:'Dive',exact:true});await dive.waitFor();await end();console.log('PASS actual joystick enters water and touch labels change');
 b=await dive.boundingBox();await start(b.x+b.width/2,b.y+b.height/2);
 await page.waitForFunction(()=>/Air (?:1[0-9]|[1-9])\/20/.test(document.querySelector('.ugn-effects')?.textContent??''),{},{timeout:90000});
 const status=page.locator('#ugn-dive-status');
 await status.waitFor({state:'visible'});
 await page.waitForFunction(()=>/Surface [2-9] blocks above.*Fish nearby: [1-6]/.test(document.querySelector('#ugn-dive-status')?.textContent??''));
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/immersed.png',timeout:90000});
 await end();console.log('PASS holding Dive consumes air, shows depth and bounded nearby shoal');
 await page.getByRole('button',{name:'Cast',exact:true}).tap();
 await page.getByText('Surface before casting.',{exact:true}).waitFor();
 assert.equal(await page.locator('#ugn-tidecast').isVisible(),false);
 console.log('PASS submerged fishing refused without a cast');
 const swimUp=page.getByRole('button',{name:'Swim up',exact:true});await swimUp.waitFor();b=await swimUp.boundingBox();await start(b.x+b.width/2,b.y+b.height/2);
 await page.waitForFunction(()=>!document.querySelector('.ugn-effects')?.textContent.includes('Air '),{},{timeout:90000});await end();await status.waitFor({state:'hidden'});
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/surfaced.png',timeout:90000});
 assert.deepEqual(errors,[]);console.log('PASS actual Swim up restores air without page errors');
}finally{await browser.close();await server.close()}
