// Production-built mobile workshop: real placed table, variant choice,
// dependency navigation, batch debit, stale-save refusal and persistence.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 const stockKey='ugncraft-survival-stock:42:world:abcdefgh';
 await page.addInitScript(()=>{
  if(localStorage.getItem('workbench-fixture'))return;
  localStorage.setItem('workbench-fixture','1');localStorage.setItem('ugncraft-graphics','0');
  const put=(key,value)=>localStorage.setItem('ugncraft-'+key+':42:world:abcdefgh',JSON.stringify(value));
  put('survival-stock',[['Birch Planks',8],['Oak Planks',2],['Oak Log',1],['Cobble',1]]);
  put('survival-bar',{active:0,slots:Array(9).fill(null)});
  put('mobs-v1',{serial:1,mobs:[],clears:[],rest:{}});put('vitals',{health:20,hunger:20});
  const edits=[];for(let x=-4;x<=4;x++)for(let z=2;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?'Stone':x===0&&y===43&&z===7?'Crafting Table':null]);
  put('world-v5',edits);
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:abcdefgh',JSON.stringify({position:[0,44.12,10],yaw:0,pitch:-Math.atan2(1.12,3),day:.23}));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1',{waitUntil:'domcontentloaded'});
 const d=page.locator('#ugn-station.ugn-workshop'),btn=name=>d.getByRole('button',{name,exact:true}),tile=name=>d.locator('[data-output="'+name+'"]');
 async function open(){await page.waitForFunction(()=>document.querySelector('#ugn-target')?.textContent.includes('Crafting Table')&&!document.querySelector('#ugn-target').hidden);await page.getByRole('button',{name:'Open',exact:true}).tap();await d.waitFor()}
 const search=async q=>d.getByPlaceholder('Find an item or ingredient').fill(q);
 const stock=()=>page.evaluate(k=>Object.fromEntries(JSON.parse(localStorage.getItem(k))),stockKey);
 const choose=async name=>{await search(name);await tile(name).tap()};
 await open();assert.deepEqual(await stock(),{'Birch Planks':8,'Oak Planks':2,'Oak Log':1,Cobble:1},'Opening a workshop must not craft or consume anything');assert.equal(await d.getByRole('heading',{name:'Field workshop'}).count(),1);
 assert.ok(await d.locator('.ugn-workshop-tile').count()<=48);
 assert.equal(await btn('Show more').isVisible(),true);
 await btn('Ready to make').tap();
 assert.equal(await d.locator('.ugn-workshop-tile[data-ready="false"]').count(),0);
 await choose('Stick');const variant=d.getByLabel('Recipe variant',{exact:true});
 assert.match(await variant.evaluate(e=>e.selectedOptions[0].textContent),/Birch Planks/);
 await btn('4 batches').tap();assert.match(await d.locator('[data-detail]').innerText(),/8 \/ 8/);
 await btn('Make 16 Stick').tap();assert.equal((await stock()).Stick,16);assert.equal((await stock())['Birch Planks'],0);assert.equal((await stock())['Oak Planks'],2);
 const oak=await variant.locator('option').filter({hasText:/^Oak Planks ×2/}).getAttribute('value');await variant.selectOption(oak);
 assert.equal(await btn('Make 16 Stick').isEnabled(),false);
 await btn('1 batch').tap();await btn('Make 4 Stick').tap();
 assert.equal((await stock()).Stick,20);assert.equal((await stock())['Oak Planks'],0);
 console.log('PASS placed mobile workshop, ready filter, explicit material variant and exact batch quantities');
 await btn('All recipes').tap();await choose('Wooden Pickaxe');assert.equal(await btn('Make 1 Wooden Pickaxe').isEnabled(),false);
 await btn('Track recipe').tap();assert.match(await page.locator('#ugn-plan').innerText(),/Wooden Pickaxe/);
 await btn('Find recipe for Oak Planks').tap();assert.match(await d.locator('[data-detail] h3').innerText(),/Oak Planks/);
 await btn('Make 4 Oak Planks').tap();assert.equal((await stock())['Oak Planks'],4);assert.equal((await stock())['Oak Log'],0);
 await btn('Back to Wooden Pickaxe').tap();assert.equal(await btn('Make 1 Wooden Pickaxe').isEnabled(),true);
 await btn('Make 1 Wooden Pickaxe').tap();assert.equal((await stock())['Wooden Pickaxe'],1);assert.equal((await stock())['Oak Planks'],1);assert.equal((await stock()).Stick,18);
 assert.equal(await page.locator('#ugn-plan').isVisible(),false);
 console.log('PASS ingredient recipe navigation and existing tracked-plan completion');
 await choose('Wooden Shovel');assert.equal(await btn('Make 1 Wooden Shovel').isEnabled(),true);
 const saved=await page.evaluate(k=>localStorage.getItem(k),stockKey);
 await page.evaluate(k=>localStorage.setItem(k,'[["Oak Planks",999]]'),stockKey);
 await btn('Make 1 Wooden Shovel').tap();assert.match(await d.locator('[data-status]').innerText(),/Saved inventory changed/);
 assert.deepEqual(await stock(),{'Oak Planks':999});
 await page.evaluate(({k,s})=>localStorage.setItem(k,s),{k:stockKey,s:saved});
 await btn('Make 1 Wooden Shovel').tap();assert.equal((await stock())['Wooden Shovel'],1);assert.equal((await stock()).Stick,16);assert.equal((await stock())['Oak Planks'],0);
 console.log('PASS observed stale inventory cannot grant output, valid stock retries safely');
 await page.setViewportSize({width:320,height:640});
 const layout=await d.evaluate(e=>({width:e.clientWidth,scroll:e.scrollWidth,grid:e.querySelector('[data-grid]').clientWidth,gridScroll:e.querySelector('[data-grid]').scrollWidth}));
 assert.ok(layout.scroll<=layout.width+2);assert.ok(layout.gridScroll<=layout.grid+2);
 await btn('Close').tap();await d.waitFor({state:'detached'});
 await page.reload({waitUntil:'domcontentloaded'});await open();
 assert.equal((await stock())['Wooden Pickaxe'],1);assert.equal((await stock())['Wooden Shovel'],1);assert.equal((await stock()).Stick,16);
 await btn('Close').tap();await page.getByRole('button',{name:'Open inventory',exact:true}).tap();await page.locator('#ugn-inventory').getByRole('button',{name:'Crafting',exact:true}).tap();
 assert.equal(await page.locator('#ugn-inventory').locator('#ugn-grid[data-recipes]').isVisible(),true);
 assert.deepEqual(errors,[]);console.log('PASS 320px layout, reload and legacy pocket crafting access');
}finally{await browser.close();await server.close()}
