import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
import fs from 'node:fs';
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen();
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox']});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/scripts/fieldwork-ui-fixture.html?mode=survival&seed=42&play=local&world_id=abcdefgh';
const scope=':42:world:abcdefgh',stockKey='ugncraft-survival-stock'+scope,chestKey='ugncraft-chests'+scope,pos='0,43,7';
const errors=[],shots=process.env.UGN_UI_SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
async function open(mobile){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1024,height:768},isMobile:mobile,hasTouch:mobile});
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(({stockKey,chestKey,pos})=>{
  if(localStorage.getItem('storage-trays-fixture'))return;localStorage.setItem('storage-trays-fixture','true');
  localStorage.setItem(stockKey,JSON.stringify([['Oak Log',70],['Bread',10],['Coal',5],['Legacy Relic',1]]));
  localStorage.setItem(chestKey,JSON.stringify([[pos,[['Torch',8],['Bread',3]]]]));
 },{stockKey,chestKey,pos});
 await p.goto(url);await p.locator('#chest').click();await p.locator('#ugn-station').waitFor();return p;
}
const dialog=p=>p.locator('#ugn-station');
const slots=(p,id)=>dialog(p).locator('[data-items="'+id+'"]');
const read=p=>p.evaluate(({stockKey,chestKey,pos})=>({bag:Object.fromEntries(JSON.parse(localStorage.getItem(stockKey))),chest:Object.fromEntries(new Map(JSON.parse(localStorage.getItem(chestKey))).get(pos)||[])}),{stockKey,chestKey,pos});
try{
 const p=await open(true),d=dialog(p);
 assert.equal(await slots(p,'chest').locator('[data-stack]').count(),2);assert.equal(await slots(p,'backpack').locator('[data-stack]').count(),4);
 assert.equal(await slots(p,'chest').locator('.ugn-empty-well').count(),22);
 assert.equal(await d.getByRole('button',{name:'All',exact:true}).getAttribute('aria-pressed'),'true');
 for(const viewport of [{width:320,height:640},{width:390,height:844},{width:640,height:280}]){
  await p.setViewportSize(viewport);await p.waitForFunction(w=>innerWidth===w,viewport.width);
  const data=await d.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth,rect:el.getBoundingClientRect().toJSON(),
   grids:[...el.querySelectorAll('[data-items]')].map(g=>({w:g.clientWidth,sw:g.scrollWidth,slot:g.querySelector('[data-stack]').getBoundingClientRect().toJSON()}))}));
  assert.ok(data.scroll<=data.client+1&&data.rect.left>=0&&data.rect.right<=viewport.width+1);
  assert.equal(data.grids.length,2);for(const g of data.grids){assert.ok(g.sw<=g.w+1);assert.ok(g.slot.width>=44&&g.slot.height>=44)}
 }
 await p.setViewportSize({width:390,height:844});if(shots)await p.screenshot({path:shots+'/dual-chest-mobile.png'});
 await slots(p,'backpack').getByRole('button',{name:'Store 70 Oak Log'}).tap();
 assert.deepEqual(await read(p),{bag:{Bread:10,Coal:5,'Legacy Relic':1},chest:{Torch:8,Bread:3,'Oak Log':70}});
 await d.getByRole('button',{name:'1',exact:true}).tap();
 await slots(p,'chest').getByRole('button',{name:'Take 1 Oak Log'}).tap();assert.equal((await read(p)).bag['Oak Log'],1);
 await d.getByRole('button',{name:'Take all',exact:true}).tap();assert.deepEqual((await read(p)).chest,{});
 assert.equal(await slots(p,'chest').locator('.ugn-empty-well').count(),24);
 if(shots)await p.screenshot({path:shots+'/dual-chest-empty.png'});
 await p.reload();await p.locator('#chest').tap();assert.equal((await read(p)).bag['Oak Log'],70);assert.equal((await read(p)).bag['Legacy Relic'],1);await p.close();
 console.log('PASS two simultaneous mobile storage trays, 44px targets, portrait/landscape, empty wells, full and partial transfer, persistence');
 const q=await open(false),qd=dialog(q);
 const before=await read(q);
 await slots(q,'backpack').getByRole('button',{name:'Store 10 Bread'}).dragTo(slots(q,'backpack').locator('.ugn-empty-well').first());
 assert.deepEqual(await read(q),before,'same-tray drag must not change stock');
 await qd.getByRole('button',{name:'8',exact:true}).click();
 await slots(q,'backpack').getByRole('button',{name:'Store 8 Oak Log'}).dragTo(slots(q,'chest').locator('.ugn-empty-well').first());
 assert.equal((await read(q)).chest['Oak Log'],8);assert.equal((await read(q)).bag['Oak Log'],62);
 await qd.getByRole('button',{name:'1',exact:true}).click();
 await slots(q,'chest').getByRole('button',{name:'Take 1 Oak Log'}).click({modifiers:['Shift']});
 assert.equal((await read(q)).bag['Oak Log'],70);assert.equal((await read(q)).chest['Oak Log'],undefined);
 if(shots)await q.screenshot({path:shots+'/dual-chest-desktop.png'});
 assert.deepEqual(errors,[]);console.log('PASS desktop drag between trays and shift-click full-stack transfer; same-tray drag is inert');
}finally{await browser.close();await server.close()}
