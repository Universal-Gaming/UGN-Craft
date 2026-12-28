// Real controls/settings modules without WebGL, using the same production CSS.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox']});
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen();
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/scripts/touch-fit-fixture.html?touch=1');
 const pad=page.locator('.ugn-touch-pad'),actions=page.locator('.ugn-touch-actions'),look=page.locator('.ugn-look');
 await pad.waitFor();
 await page.getByRole('button',{name:'Device settings'}).tap();await look.locator('summary').tap();
 await look.getByRole('slider',{name:'Touch control size'}).fill('140');
 await look.getByRole('slider',{name:'Raise touch controls'}).fill('40');
 await look.getByRole('button',{name:'Left-handed layout'}).tap();
 await page.getByRole('button',{name:'Resume',exact:true}).tap();
 const checkFit=async(v)=>{
  await page.setViewportSize(v);
  // Fixed controls are measured in actual CSS pixels; wait for layout vars
  // to incorporate the new viewport rather than measuring the pre-resize DOM.
  await page.waitForFunction(v=>innerWidth===v.width&&Math.abs(parseFloat(getComputedStyle(document.body).getPropertyValue('--ugn-touch-pad'))-Math.round(112*Math.max(.82,Math.min(1.4,(innerWidth-60)/248,(innerHeight-123)/116))))<1,v,{timeout:10000});
  const r=await page.evaluate(()=>{const get=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};return {p:get('.ugn-touch-pad'),a:get('.ugn-touch-actions'),b:get('.ugn-touch-actions button'),width:innerWidth,height:innerHeight}});
  assert.ok(r.p.x>r.a.x+r.a.w);assert.ok(r.b.w>=44&&r.b.h>=44);assert.ok(r.p.x+r.p.w<=r.width+1&&r.a.x>=0);assert.ok(r.p.y>=0&&r.a.y>=0);
  console.log('PASS resized',v.width,v.height,Math.round(r.p.w),Math.round(r.b.w),Math.round(r.b.h));
 };
 for(const v of [{width:320,height:640},{width:640,height:280},{width:390,height:844}])await checkFit(v);
 const p=await pad.boundingBox(),knob=pad.locator('div');
 await page.mouse.move(p.x+p.width/2,p.y+p.height/2);await page.mouse.down();await page.mouse.move(p.x+p.width*.72,p.y+p.height*.5);assert.match(await knob.getAttribute('style'),/translate\(-50%, -50%\) translate\(/);
 await page.mouse.up();assert.match(await knob.getAttribute('style'),/transform: translate\(-50%, -50%\);/);
 assert.deepEqual(errors,[]);console.log('PASS resized joystick tracks pointer and recenters after release');
}finally{await browser.close();await server.close();}
