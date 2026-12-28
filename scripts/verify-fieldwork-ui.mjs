// Real DOM from inventory/storage components, actual generated item icons,
// actual chest transaction code; no renderer or remote user saves required.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox']});
const server=await createServer({server:{host:'127.0.0.1',port:0}});await server.listen();
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const scope=':42:world:abcdefgh',stockKey='ugncraft-survival-stock'+scope,chestKey='ugncraft-chests'+scope,barKey='ugncraft-survival-bar'+scope;
 await page.addInitScript(({stockKey,chestKey,barKey})=>{
  if(localStorage.getItem('fieldwork-fixture'))return;localStorage.setItem('fieldwork-fixture','1');
  localStorage.setItem(stockKey,JSON.stringify([['Oak Log',12],['Oak Planks',16],['Coal',6],['Stick',5],['Bread',7],['Torch',4],['Iron Ingot',4],['Iron Pickaxe',1],['Iron Helmet',1],['Snow',24],['Cobble',30],['Fern',6],['Sand',8],['Granite',4],['Iron Ore',5],['Water',7]]));
  localStorage.setItem(barKey,JSON.stringify({active:0,slots:Array(9).fill(null)}));
  localStorage.setItem(chestKey,JSON.stringify([['0,43,7',[['Bread',3],['Coal',5],['Oak Log',6],['Torch',12],['Legacy Relic',1]]]]));
 },{stockKey,chestKey,barKey});
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/scripts/fieldwork-ui-fixture.html?mode=survival&seed=42&play=local&world_id=abcdefgh';
 await page.goto(url);const pack=page.locator('#ugn-inventory'),bar=page.locator('#hotbar'),tile=pack.locator('.ugn-pack-tile');
 const read=key=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 await bar.getByRole('button',{name:'Open inventory'}).tap();await pack.getByRole('heading',{name:'Field inventory'}).waitFor();
 assert.equal(await tile.count(),16);
 // Assign explicit slot without changing stock, and highlight selected item.
 await pack.locator('#ugn-slots').getByRole('button',{name:'Slot 3: Empty'}).tap();
 await tile.filter({hasText:'Bread'}).tap();assert.equal((await read(barKey)).slots[2],'Bread');
 assert.equal(await tile.filter({hasText:'Bread'}).getAttribute('aria-pressed'),'true');
 assert.equal(await pack.locator('#ugn-selected-name').innerText(),'Bread');assert.match(await pack.locator('#ugn-selected').innerText(),/7 carried/);
 await pack.getByRole('combobox',{name:'Item category'}).selectOption('Nature');assert.ok(await tile.count()>0);assert.ok(await tile.count()<16);
 await pack.getByRole('combobox',{name:'Item category'}).selectOption('All');
 await pack.getByPlaceholder('Find an item or ingredient').fill('zzzz');assert.equal(await tile.count(),0);await pack.getByText('No matching items.').waitFor();
 await pack.getByPlaceholder('Find an item or ingredient').fill('');
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/fieldwork-inventory.png'});
 // all screen sizes keep the full panel horizontally on screen; small
 // landscape permits internal scrolling rather than clipping controls.
 for(const viewport of [{width:320,height:640},{width:640,height:280},{width:390,height:844},{width:1024,height:768}]){
  await page.setViewportSize(viewport);const info=await pack.locator('.ugn-panel').evaluate(e=>({w:e.clientWidth,sw:e.scrollWidth,bounds:e.getBoundingClientRect().toJSON(),grid:e.querySelector('.ugn-grid').getBoundingClientRect().toJSON()}));
  assert.ok(info.sw<=info.w+1&&info.bounds.left>=0&&info.bounds.right<=viewport.width+1&&info.bounds.bottom<=viewport.height+1,'inventory out of viewport '+JSON.stringify({viewport,info}));
  assert.ok(info.grid.width>0&&info.grid.height>0);
  assert.ok(await tile.evaluateAll(nodes=>nodes.every(n=>{const r=n.getBoundingClientRect(),label=n.querySelector('.ugn-pack-item-name').getBoundingClientRect();return label.bottom<=r.bottom+1&&label.top>=r.top-1})), 'item labels clipped '+JSON.stringify(viewport));
 }
 await page.setViewportSize({width:390,height:844});
 await pack.getByRole('button',{name:'Crafting',exact:true}).tap();await pack.getByPlaceholder('Find an item or ingredient').fill('Oak Planks');
 await pack.locator('.ugn-item:enabled').filter({has:page.getByText('Oak Planks ×4',{exact:true})}).tap();
 let bag=Object.fromEntries(await read(stockKey));assert.equal(bag['Oak Log'],11);assert.equal(bag['Oak Planks'],20);
 await pack.getByRole('button',{name:'Gear',exact:true}).tap();await pack.getByPlaceholder('Find an item or ingredient').fill('');await pack.getByRole('button',{name:'Equip Iron Helmet',exact:true}).tap();
 assert.deepEqual(await read(stockKey+':armor'),{Helmet:'Iron Helmet'});
 assert.equal(await pack.getByRole('img',{name:'UGN expedition suit loadout preview'}).count(),1);
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/fieldwork-gear.png'});
 await pack.getByRole('button',{name:'Close ✕'}).tap();
 await page.locator('#chest').tap();const chest=page.locator('#ugn-station');await chest.waitFor({state:'visible'});
 assert.deepEqual(await chest.locator('[data-items]').evaluateAll(nodes=>nodes.map(n=>n.dataset.layout)),['grid','grid']);
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/fieldwork-chest.png'});
 await chest.getByRole('button',{name:'1',exact:true}).tap();await chest.getByRole('button',{name:'Take 1 Bread',exact:true}).tap();assert.equal(Object.fromEntries(await read(stockKey)).Bread,8);
 await chest.getByText('Storage options',{exact:true}).tap();await chest.getByRole('button',{name:'List view'}).tap();assert.deepEqual(await chest.locator('[data-items]').evaluateAll(nodes=>nodes.map(n=>n.dataset.layout)),['list','list']);
 await chest.getByRole('button',{name:'Take 1 Coal',exact:true}).tap();assert.equal(Object.fromEntries(await read(stockKey)).Coal,7);
 await chest.getByRole('button',{name:'Grid view'}).tap();assert.deepEqual(await chest.locator('[data-items]').evaluateAll(nodes=>nodes.map(n=>n.dataset.layout)),['grid','grid']);
 assert.deepEqual(Object.fromEntries(new Map(await read(chestKey)).get('0,43,7')),{Bread:2,Coal:4,'Oak Log':6,Torch:12,'Legacy Relic':1});
 await chest.getByRole('button',{name:'Close',exact:true}).tap();
 await page.reload();await bar.getByRole('button',{name:'Open inventory'}).tap();await pack.getByRole('heading',{name:'Field inventory'}).waitFor();
 assert.equal((await read(barKey)).slots[2],'Oak Planks');assert.equal(Object.fromEntries(await read(stockKey)).Bread,8);
 assert.deepEqual(errors,[]);
 console.log('PASS field inventory layout at 320/390 portrait, 640 short landscape and desktop; search, category, slot assignment, actual recipe, armor, grid/list transfers and reload preserve saves');
}finally{await browser.close();await server.close()}
