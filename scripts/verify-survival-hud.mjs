import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-vitals:42',JSON.stringify({health:3,hunger:15}));
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-diagnostics','1');
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 await page.getByText('Critical health · Find cover and food',{exact:true}).waitFor({timeout:90000});
 const meter=page.getByRole('meter',{name:'Health'});assert.equal(await meter.getAttribute('aria-valuenow'),'3');
 assert.equal(await page.locator('#ugn-survival-overlay').evaluate(e=>getComputedStyle(e).pointerEvents),'none');
 await page.waitForFunction(()=>/FPS/.test(document.querySelector('#ugn-perf-status')?.textContent),{},{timeout:90000});
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/survival-hud.png',timeout:90000});
 assert.deepEqual(errors,[]);
 console.log('PASS survival HUD, accessible health and non-blocking critical-state overlay');
}finally{await browser.close();await server.close()}
