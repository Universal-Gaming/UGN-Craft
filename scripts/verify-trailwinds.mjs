import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});await server.listen();
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:680,height:800},hasTouch:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' @ '+m.location().url)});
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/scripts/trailwinds-gallery.html');
 await page.waitForFunction(()=>window.fixtureStats);
 const data=await page.evaluate(()=>window.fixtureStats);
 assert.ok(data.movement[0]>20,JSON.stringify(data));assert.equal(data.movement[1],0);assert.deepEqual(data.restored,[0,0]);assert.equal(data.draws,2);
 await page.emulateMedia({reducedMotion:'reduce'});assert.deepEqual((await page.evaluate(()=>window.sampleWind())).movement,[0,0]);
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.getByText('Camera, visibility & touch controls',{exact:true}).click();
 const toggle=page.getByRole('button',{name:'Plant breeze animation'});assert.equal(await toggle.getAttribute('aria-pressed'),'true');await toggle.tap();
 assert.equal(await toggle.getAttribute('aria-pressed'),'false');assert.deepEqual((await page.evaluate(()=>window.sampleWind())).movement,[0,0]);
 await page.reload();await page.waitForFunction(()=>window.fixtureStats);
 assert.equal((await page.evaluate(()=>window.fixtureStats)).preference,false);assert.deepEqual((await page.evaluate(()=>window.fixtureStats)).movement,[0,0]);assert.deepEqual(errors,[]);
 console.log('PASS plant-only WebGL movement with composed cavernlight shader, rigid held equivalent, zero extra draws, exact reset, OS reduced motion and saved touch preference',data);
}finally{await browser.close();await server.close()}
