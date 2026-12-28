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
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Bow',1],['Arrow',1]]));
  localStorage.setItem('ugncraft-mobs-v1:42',JSON.stringify({serial:1,mobs:[{id:1,kind:'Cow',hp:10,x:0,y:15.5,z:7,yaw:0,turn:90,graze:90}]}));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.30,day:.25}));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:'Strike',exact:true}).waitFor();
 await page.getByRole('button',{name:'Open inventory',exact:true}).tap();
 await page.locator('#ugn-search').fill('Bow');
 await page.locator('#ugn-grid .ugn-item').filter({hasText:'Bow'}).tap();
 await page.locator('#ugn-close').tap();
 const shoot=page.getByRole('button',{name:'Shoot',exact:true});await shoot.waitFor();
 await page.evaluate(()=>{
  window.hitConfirmations=0;
  new MutationObserver(()=>{if(document.querySelector('#cross').classList.contains('ugn-hit-confirmed'))window.hitConfirmations++}).observe(document.querySelector('#cross'),{attributes:true,attributeFilter:['class']});
 });
 await shoot.tap();
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('ugncraft-mobs-v1:42')).mobs.find(m=>m.id===1)?.hp===3);
 assert.equal(await page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42'))).Arrow),0);
 assert.equal(await page.evaluate(()=>window.hitConfirmations),1);
 await page.locator('#cross.ugn-hit-confirmed').waitFor({state:'detached'});
 await shoot.tap();await page.getByText('Craft arrows with flint, a stick and a feather.',{exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>window.hitConfirmations),1);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-mobs-v1:42')).mobs.find(m=>m.id===1)?.hp),3);
 assert.deepEqual(errors,[]);
 console.log('PASS touch Bow exact one arrow, real creature HP 10 to 3, accepted hit confirmation and empty-quiver no extra hit');
}finally{await browser.close();await server.close()}
