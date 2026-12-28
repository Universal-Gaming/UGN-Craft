import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer,preview} from 'vite';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const gallery=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});await gallery.listen();
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
try{
 const errors=[],track=page=>{page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())})};
 const art=await browser.newPage({viewport:{width:1100,height:600}});track(art);await art.goto('http://127.0.0.1:'+gallery.httpServer.address().port+'/scripts/skyscape-gallery.html');
 await art.waitForFunction(()=>window.fixtureStats,{},{timeout:90000});
 const stats=await art.evaluate(()=>window.fixtureStats);assert.equal(stats.length,2);for(const s of stats){assert.ok(s.clouds>=30&&s.clouds<=168);assert.ok(s.draws<=6);assert.ok(s.triangles<3000)}
 assert.deepEqual(errors,[]);if(process.env.UGN_UI_SHOTS)await art.screenshot({path:process.env.UGN_UI_SHOTS+'/gallery.png'});console.log('PASS actual WebGL day/twilight sky fixture, immersion hides clouds',stats);await art.close();
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});track(page);
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-diagnostics','1');
  localStorage.setItem('ugncraft-checkpoint-v1:42:creative',JSON.stringify({position:[0,24,10],yaw:0,pitch:.40,day:.25}));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=creative&play=local&touch=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>/FPS/.test(document.querySelector('#ugn-perf-status')?.textContent),{},{timeout:90000});
 assert.deepEqual(errors,[]);if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/mobile.png',timeout:90000});
 console.log('PASS actual mobile world WebGL',await page.locator('#ugn-perf-status').innerText());
}finally{await browser.close();await server.close();await gallery.close()}
