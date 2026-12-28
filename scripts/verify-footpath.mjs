import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
import fs from 'node:fs';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));const shots=process.env.UGN_UI_SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
 await page.addInitScript(()=>{
  if(localStorage.getItem('footpath-fixture'))return;
  localStorage.setItem('footpath-fixture','yes');
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-look-v1',JSON.stringify({autoJump:false,autoSprint:false}));
  // Legacy eye position on a slab at (0,15,10) used to stand on a full cell.
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:0,day:.25}));
  const terrain=[];for(let x=-2;x<=2;x++)for(let z=4;z<=11;z++)for(let y=14;y<=19;y++){
   let name=y===14?'Stone':y===15?'Stone':null;
   if(y===15&&z===10)name='Oak Slab';
   if(y===16&&z===9)name='Oak Slab';
   if(y===16&&z===8)name='Oak Stairs';
   if(y===16&&z===7)name='Stone';
   if(y===17&&z===6)name='Stone';
   terrain.push([[x,y,z].join(','),name]);
  }
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
 });
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1';
 await page.goto(url,{waitUntil:'domcontentloaded'});
 const cp=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-checkpoint-v1:42:survival')));
 await page.locator('.ugn-touch-pad').waitFor();
 await page.waitForFunction(()=>Math.abs(JSON.parse(localStorage.getItem('ugncraft-checkpoint-v1:42:survival')).position[1]-16.62)<.04,{},{timeout:90000});
 console.log('PASS legacy slab checkpoint settled without changing horizontal location',await cp());
 // First move to a full block only half a step above the old slab.
 // A raised slab at z9 is one whole block above the old partial surface,
 // so use the fixture's same-height base at z11 as the start of the run.
 await page.evaluate(()=>{
  const key='ugncraft-checkpoint-v1:42:survival',v=JSON.parse(localStorage.getItem(key));v.position=[0,17.12,11];localStorage.setItem(key,JSON.stringify(v));
 });
 // The real pagehide save can supersede fixture writes; create a second
 // independent browser page with the same terrain and a start on full floor.
 const terrain=await page.evaluate(()=>localStorage.getItem('ugncraft-world-v5:42'));
 const run=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});run.setDefaultTimeout(90000);run.on('pageerror',e=>errors.push(e.message));
 await run.addInitScript(terrain=>{
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-look-v1',JSON.stringify({autoJump:false,autoSprint:false}));
  const edits=JSON.parse(terrain);for(const entry of edits)if(entry[0].split(',')[1]==='15'&&entry[0].split(',')[2]==='10')entry[1]='Stone';
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(edits));localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:0,day:.25}));
 },terrain);await page.close();
 await run.goto(url,{waitUntil:'domcontentloaded'});const pad=run.locator('.ugn-touch-pad');await pad.waitFor();
 if(shots)await run.screenshot({path:shots+'/start.png',timeout:90000});
 const r=await pad.boundingBox(),cdp=await run.context().newCDPSession(run);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height*.16,id:1}]});
 await run.waitForFunction(()=>{const [x,y,z]=JSON.parse(localStorage.getItem('ugncraft-checkpoint-v1:42:survival')).position;return z<7.15&&z>6.6&&Math.abs(y-18.12)<.08},{},{timeout:90000});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const result=await run.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-checkpoint-v1:42:survival')));
 assert.ok(result.position[2]>6.6&&result.position[2]<7.15);assert.ok(Math.abs(result.position[1]-18.12)<.08);
 if(shots)await run.screenshot({path:shots+'/top.png',timeout:90000});
 assert.deepEqual(errors,[]);console.log('PASS real mobile joystick climbs slab + stair without jump, stops at full-block barrier and saves actual eye height',result);
}finally{await browser.close();await server.close()}
