import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});await server.listen();
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/scripts/touch-fit-fixture.html?touch=1');
 const pad=page.locator('.ugn-touch-pad');await pad.waitFor();
 const p=await pad.boundingBox(),cx=p.x+p.width/2,cy=p.y+p.height/2;
 const state=()=>page.evaluate(()=>window.touchFixture.input.motion);
 await page.mouse.move(cx,cy);await page.mouse.down();
 await page.mouse.move(cx+10,cy);const fine=await state();assert.ok(fine.strafe>0&&fine.strafe<.3);
 await page.mouse.move(cx+38,cy);assert.ok((await state()).strafe>.95);
 await page.mouse.move(cx,cy-44);assert.equal((await state()).sprint,true);
 await page.mouse.up();assert.equal((await state()).forward,0);assert.equal((await state()).sprint,false);
 assert.deepEqual(await page.evaluate(()=>[...window.touchFixture.keys]),[]);
 await page.getByRole('button',{name:'Device settings'}).tap();await page.locator('.ugn-look summary').tap();
 await page.getByRole('button',{name:'Thumb sprint at outer ring'}).tap();assert.equal(await page.getByRole('button',{name:'Thumb sprint at outer ring'}).getAttribute('aria-pressed'),'false');
 await page.getByRole('button',{name:'Resume',exact:true}).tap();
 await page.mouse.move(cx,cy);await page.mouse.down();await page.mouse.move(cx,cy-44);
 assert.equal((await state()).sprint,false);assert.ok((await state()).forward>.95);
 await page.setViewportSize({width:844,height:390});await page.waitForFunction(()=>window.touchFixture.input.motion.forward===0);
 await page.mouse.up();
 assert.deepEqual(errors,[]);
 console.log('PASS analog precision, full movement, sprint toggle, pointer release and rotation');
}finally{await browser.close();await server.close()}
