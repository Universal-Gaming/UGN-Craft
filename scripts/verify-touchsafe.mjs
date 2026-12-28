import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.25,day:.25}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Iron Pickaxe',1]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Iron Pickaxe',...Array(8).fill(null)]}));
  const terrain=[];for(let x=-3;x<=3;x++)for(let z=5;z<=12;z++)for(let y=15;y<=22;y++)terrain.push([[x,y,z].join(','),y===15?'Stone':null]);localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
  window.touchCaptureRecords=[];
  document.addEventListener('pointerdown',e=>{const el=e.target.closest('.ugn-touch-pad,.ugn-touch-actions button,canvas');if(el)window.touchCaptureRecords.push({el,id:e.pointerId})},true);
 });
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1';await page.goto(url,{waitUntil:'domcontentloaded'});
 const pad=page.locator('.ugn-touch-pad'),actions=page.locator('.ugn-touch-actions button'),menu=page.locator('#ugn-pause-toggle');await pad.waitFor();await actions.nth(2).waitFor();
 const cdp=await page.context().newCDPSession(page);
 const p=await pad.boundingBox(),a=await actions.nth(2).boundingBox(),points=[{x:Math.round(p.x+p.width/2),y:Math.round(p.y+p.height/2-30),id:0},{x:Math.round(a.x+a.width/2),y:Math.round(a.y+a.height/2),id:1},{x:195,y:320,id:2}];
 const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 const captures=()=>page.evaluate(()=>window.touchCaptureRecords.map(({el,id})=>({id,captured:el.hasPointerCapture(id),target:el.tagName+':'+el.className})));
 await send('touchStart',points);await page.waitForFunction(()=>window.touchCaptureRecords.length>=3&&window.touchCaptureRecords.slice(-3).every(({el,id})=>el.hasPointerCapture(id)));
 assert.equal((await captures()).filter(p=>p.captured).length,3);
 await menu.evaluate(e=>e.click());await page.locator('#ugn-pause').waitFor({state:'visible'});
 await page.waitForFunction(()=>window.touchCaptureRecords.every(({el,id})=>!el.hasPointerCapture(id)));
 assert.equal((await captures()).filter(p=>p.captured).length,0);
 await page.getByRole('button',{name:'Resume game',exact:true}).evaluate(e=>e.click());await page.locator('#ugn-pause').waitFor({state:'hidden'});
 await send('touchMove',points.map(p=>({...p,x:p.x+1})));assert.equal((await captures()).filter(p=>p.captured).length,0);
 await send('touchEnd',[]);await send('touchStart',[{...points[1],id:4}]);
 await page.waitForFunction(()=>window.touchCaptureRecords.at(-1).el.hasPointerCapture(window.touchCaptureRecords.at(-1).id));
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
 await page.waitForFunction(()=>window.touchCaptureRecords.every(({el,id})=>!el.hasPointerCapture(id)));
 await send('touchEnd',[]);assert.deepEqual(errors,[]);
 console.log('PASS three simultaneous real touch captures released on pause, old fingers cannot resume actions, fresh press works, and blur releases capture');
}finally{await browser.close();await server.close()}
