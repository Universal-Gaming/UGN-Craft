import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Iron Pickaxe',1],['Shield',1],['String',2]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Iron Pickaxe','Shield','String',...Array(6).fill(null)]}));
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-diagnostics','1');
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.2,10],yaw:0,pitch:-.5,day:.25}));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 await page.locator('#hotbar .ugn-slot').first().waitFor();
 await page.waitForFunction(()=>/FPS/.test(document.querySelector('#ugn-perf-status')?.textContent),{},{timeout:90000});
 const slots=page.locator('#hotbar .ugn-slot');
 assert.match(await slots.first().getAttribute('title'),/Iron Pickaxe/);
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/pickaxe.png',timeout:90000});
 await slots.nth(1).tap();await page.getByRole('button',{name:'Block',exact:true}).waitFor();
 await page.getByRole('button',{name:'Block',exact:true}).tap();
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/shield.png',timeout:90000});
 await slots.nth(2).tap();
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/resource.png',timeout:90000});
 await slots.first().tap();
 assert.deepEqual(errors,[]);
 console.log('PASS first-person tool, shield and fallback material switching in mobile survival');
}finally{await browser.close();await server.close()}
