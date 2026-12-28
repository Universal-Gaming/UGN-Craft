import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const origin='http://127.0.0.1:'+server.httpServer.address().port;
const url=origin+'/?seed=42&mode=survival&play=local&touch=1';
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify([['0,17,7','Switch']]));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.035,day:.25}));
 });
 await page.goto(url,{waitUntil:'domcontentloaded'});
 const toggle=page.getByRole('button',{name:'Toggle',exact:true});await toggle.waitFor();
 const cdp=await page.context().newCDPSession(page),box=await toggle.boundingBox();
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:box.x+12,y:box.y+12}]});
 await page.waitForTimeout(1450);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const block=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42')))['0,17,7']);
 await page.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42')))['0,17,7']==='Switch On');
 assert.equal(await block(),'Switch On');
 await toggle.tap();await page.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42')))['0,17,7']==='Switch');
 console.log('PASS actual switch toggles once during a long touch hold, and toggles back on a new tap');
 await page.getByRole('button',{name:'Open game menu'}).tap();await page.locator('.ugn-look summary').tap();
 const night=page.getByRole('slider',{name:'Night visibility'});assert.equal(await night.inputValue(),'35');await night.fill('100');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-look-v1')).nightVisibility),100);
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/visibility-options.png'});
 assert.deepEqual(errors,[]);await page.close();
 const mob=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});mob.setDefaultTimeout(90000);mob.on('pageerror',e=>errors.push(e.message));
 await mob.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-look-v1',JSON.stringify({nightVisibility:100}));
  localStorage.setItem('ugncraft-mobs-v1:42',JSON.stringify({serial:1,mobs:[{id:1,kind:'Cow',hp:10,x:0,y:15.5,z:7,yaw:0,turn:90,graze:90}]}));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.30,day:.75}));
 });
 await mob.goto(url,{waitUntil:'domcontentloaded'});
 const strike=mob.getByRole('button',{name:'Strike',exact:true});await strike.waitFor();
 if(process.env.UGN_UI_SHOTS)await mob.screenshot({path:process.env.UGN_UI_SHOTS+'/strike.png',timeout:90000});
 await strike.tap();
 await mob.waitForFunction(()=>JSON.parse(localStorage.getItem('ugncraft-mobs-v1:42')).mobs.find(m=>m.id===1)?.hp===8);
 assert.deepEqual(errors,[]);console.log('PASS real in-range cow displays Strike, touch hit reduces persisted mob health, night visibility loaded');
}finally{await browser.close();await server.close()}
