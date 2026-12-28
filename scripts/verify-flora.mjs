import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer,preview} from 'vite';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const gallery=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});await gallery.listen();
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
try{
 const art=await browser.newPage({viewport:{width:1200,height:650}}),errors=[];art.on('pageerror',e=>errors.push(e.message));
 await art.goto('http://127.0.0.1:'+gallery.httpServer.address().port+'/scripts/flora-gallery.html');
 await art.waitForFunction(()=>window.fixtureStats,{},{timeout:90000});
 const stats=await art.evaluate(()=>window.fixtureStats);assert.equal(stats.species,5);assert.equal(stats.draws,6);assert.ok(stats.triangles<1300);assert.deepEqual(errors,[]);
 if(process.env.UGN_UI_SHOTS)await art.screenshot({path:process.env.UGN_UI_SHOTS+'/flora-gallery.png',timeout:90000});console.log('PASS original instanced flora gallery',stats);await art.close();
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify([['0,16,7','Poppy'],['-1,16,7','Dandelion'],['1,16,7','Cornflower'],['-2,16,7','Red Mushroom'],['2,16,7','Brown Mushroom']]));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.34,day:.25}));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 await page.locator('#ugn-target').getByText('Poppy',{exact:true}).waitFor();
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/flora-mobile.png',timeout:90000});
 await page.getByRole('button',{name:'Mine',exact:true}).tap();
 await page.waitForFunction(()=>document.querySelector('#ugn-target progress')?.value===.5);
 await page.getByRole('button',{name:'Mine',exact:true}).tap();
 await page.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42')))['0,16,7']===null);
 assert.deepEqual(errors,[]);console.log('PASS actual mobile flower ray-picking and mining preserve canonical block identity');
}finally{await browser.close();await server.close();await gallery.close()}
