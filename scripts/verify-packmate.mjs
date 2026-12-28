import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 await page.addInitScript(()=>{if(sessionStorage.getItem('packmate-fixture'))return;sessionStorage.setItem('packmate-fixture','1');
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.05,day:.25}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Iron Pickaxe',1],['Cobble',7],['Bread',3],['Torch',4],['Poppy',2],['String',3]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Cobble','Bread',...Array(7).fill(null)],layout:'A',reserve:{active:0,slots:['Poppy',...Array(8).fill(null)]}}));
 });
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1';await page.goto(url,{waitUntil:'domcontentloaded'});
 const snapshot=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-survival-bar:42'))),stock=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42'))));
 await page.getByRole('button',{name:'Open inventory',exact:true}).tap();
 const panel=page.locator('#ugn-inventory'),arrange=panel.locator('#ugn-arrange-bar'),fill=panel.locator('#ugn-fill-bar'),slots=panel.locator('#ugn-slots .ugn-slot');
 const original=await snapshot(),originalStock=await stock();
 await arrange.tap();await slots.nth(2).tap();await panel.getByText('Choose a slot containing an item',{exact:true}).waitFor();assert.equal(await fill.isDisabled(),true);
 await slots.nth(0).tap();await panel.getByText('Slot 1 selected · choose destination',{exact:true}).waitFor();
 await slots.nth(1).tap();let saved=await snapshot();assert.deepEqual(saved.slots.slice(0,2),['Bread','Cobble']);assert.equal(saved.active,1);
 await arrange.tap();await slots.nth(1).tap();await slots.nth(3).tap();saved=await snapshot();assert.equal(saved.slots[3],'Cobble');assert.equal(saved.slots[1],null);assert.equal(saved.active,3);
 await arrange.tap();await slots.nth(0).tap();await arrange.tap();assert.deepEqual(await snapshot(),saved);
 await fill.tap();await panel.getByText('Filled 4 empty slots from your backpack',{exact:true}).waitFor();saved=await snapshot();assert.equal(saved.slots[0],'Bread');assert.equal(saved.slots[1],'Iron Pickaxe');assert.equal(saved.slots[3],'Cobble');assert.equal(saved.active,3);assert.equal(new Set(saved.slots.filter(Boolean)).size,6);assert.deepEqual(saved.reserve,original.reserve);assert.deepEqual(await stock(),originalStock);
 for(const [width,height] of [[320,640],[390,844],[844,390]]){
  await page.setViewportSize({width,height});await page.waitForFunction(({width,height})=>innerWidth===width&&innerHeight===height,{width,height});
  const rects=await panel.locator('#ugn-arrange-bar,#ugn-fill-bar,#ugn-swap-bar,#ugn-slots').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom}}));
  for(const r of rects)assert.ok(r.left>=0&&r.top>=0&&r.right<=width+1&&r.bottom<=height+1,JSON.stringify({width,height,r}));
 }
 await page.setViewportSize({width:390,height:844});
 await panel.locator('#ugn-swap-bar').tap();assert.equal((await snapshot()).slots[0],'Poppy');
 await panel.locator('#ugn-swap-bar').tap();assert.deepEqual(await snapshot(),saved);
 await panel.locator('#ugn-close').tap();await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Open inventory',exact:true}).tap();
 assert.deepEqual(await snapshot(),saved);assert.deepEqual(await stock(),originalStock);assert.deepEqual(errors,[]);
 console.log('PASS actual mobile quick-bar swap, move, cancel, fill, both layouts, reload, exact stock and screen bounds',saved);
}finally{await browser.close();await server.close()}
