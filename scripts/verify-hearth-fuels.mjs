// Production-built placed furnace: exact quotes, separate fuel reservations,
// tracked recipe completion, touch and narrow layout, and persisted products.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 const key='ugncraft-survival-stock:42:world:abcdefgh';
 await page.addInitScript(()=>{
  if(localStorage.getItem('hearth-fuel-fixture'))return;
  localStorage.setItem('hearth-fuel-fixture','1');localStorage.setItem('ugncraft-graphics','0');
  const put=(key,value)=>localStorage.setItem('ugncraft-'+key+':42:world:abcdefgh',JSON.stringify(value));
  put('survival-stock',[['Raw Iron',4],['Birch Planks',6],['River Trout',1],['Stick',4],['Coal',1]]);
  put('survival-bar',{active:0,slots:Array(9).fill(null)});
  put('vitals',{health:20,hunger:20});put('mobs-v1',{serial:1,mobs:[],clears:[],rest:{}});
  localStorage.setItem('ugncraft-survival-stock:42:world:abcdefgh:plan',JSON.stringify([true,'Iron Ingot',1,[['Coal',1],['Raw Iron',1]]]));
  const edits=[];for(let x=-4;x<=4;x++)for(let z=2;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?'Stone':x===0&&y===43&&z===7?'Furnace':null]);
  put('world-v5',edits);
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:abcdefgh',JSON.stringify({position:[0,44.12,10],yaw:0,pitch:-Math.atan2(1.12,3),day:.23}));
 });
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1';
 await page.goto(url,{waitUntil:'domcontentloaded'});
 const d=page.locator('#ugn-station.ugn-hearth');
 async function open(){await page.waitForFunction(()=>document.querySelector('#ugn-target')?.textContent.includes('Furnace')&&!document.querySelector('#ugn-target').hidden);await page.getByRole('button',{name:'Open',exact:true}).tap();await d.waitFor()}
 const persisted=()=>page.evaluate(k=>Object.fromEntries(JSON.parse(localStorage.getItem(k))),key);
 await open();assert.deepEqual(await persisted(),{'Raw Iron':4,'Birch Planks':6,'River Trout':1,Stick:4,Coal:1});
 assert.equal(await page.locator('#ugn-plan').isVisible(),true);
 await d.getByLabel('Furnace fuel',{exact:true}).selectOption('Birch Planks');
 const result=await page.evaluate(key=>{
  const d=document.querySelector('#ugn-station'),find=s=>d.querySelector(s),row=n=>find('[data-output="'+n+'"]');
  const search=s=>{const q=find('input');q.value=s;q.dispatchEvent(new Event('input',{bubbles:true}))};
  const select=n=>{const s=find('select');s.value=n;s.dispatchEvent(new Event('change',{bubbles:true}))};
  const quantity=n=>[...d.querySelectorAll('.ugn-amount button')].find(b=>b.textContent===n).click();
  search('Raw Iron');quantity('4');const fixed={text:row('Iron Ingot').textContent,disabled:row('Iron Ingot').disabled};
  find('[data-ready]').click();const readyEmpty=!row('Iron Ingot');find('[data-ready]').click();
  quantity('Max');const max=row('Iron Ingot').textContent;row('Iron Ingot').click();
  const freeAfter=find('[data-fuel-stock]').textContent;
  const woodQueue=find('[data-job-kind="active"]').textContent;
  select('Coal');quantity('1');row('Iron Ingot').click();
  const coalQueue=find('[data-job-kind="queued"]').textContent;
  find('[data-job-kind="queued"] button').click();const coalReleased=!row('Iron Ingot').disabled;
  row('Iron Ingot').click();select('Stick');search('River Trout');
  const fish=row('Cooked Salmon').textContent;row('Cooked Salmon').click();
  const queues=[...d.querySelectorAll('[data-job-id]')].map(n=>n.textContent);
  return {fixed,readyEmpty,max,freeAfter,woodQueue,coalQueue,coalReleased,fish,queues,stock:Object.fromEntries(JSON.parse(localStorage.getItem(key)))};
 },key);
 assert.equal(result.fixed.disabled,true);assert.match(result.fixed.text,/Iron Ingot ×4/);assert.match(result.fixed.text,/Birch Planks 6\/8 \(need 2\)/);
 assert.equal(result.readyEmpty,true);assert.match(result.max,/Iron Ingot ×3/);assert.match(result.max,/8\.1s/);
 assert.match(result.freeAfter,/0 free \/ 6 carried/);assert.match(result.woodQueue,/Birch Planks ×6/);assert.match(result.coalQueue,/Coal ×1/);assert.equal(result.coalReleased,true);
 assert.match(result.fish,/Stick 4\/4/);assert.match(result.fish,/4\.5s/);assert.equal(result.queues.length,3);assert.match(result.queues[2],/Stick ×4/);
 assert.deepEqual(result.stock,{'Raw Iron':4,'Birch Planks':6,'River Trout':1,Stick:4,Coal:1});
 console.log('PASS touch furnace, fixed order refusal, ready filter, exact wood/coal/kindling reservations and cancellation');
 await page.setViewportSize({width:320,height:640});
 const layout=await d.evaluate(e=>({width:e.clientWidth,scroll:e.scrollWidth,recipes:e.querySelector('[data-recipes]').clientWidth,recipesScroll:e.querySelector('[data-recipes]').scrollWidth}));
 assert.ok(layout.scroll<=layout.width+2);assert.ok(layout.recipesScroll<=layout.recipes+2);
 await d.getByRole('button',{name:'Close',exact:true}).tap();await d.waitFor({state:'detached'});
 await page.waitForFunction(k=>Object.fromEntries(JSON.parse(localStorage.getItem(k)))['Iron Ingot']>=3,key);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k+':plan'),key),null);
 await page.waitForFunction(k=>Object.fromEntries(JSON.parse(localStorage.getItem(k)))['Cooked Salmon']===1,key);
 const done=await persisted();assert.equal(done['Iron Ingot'],4);assert.equal(done['Cooked Salmon'],1);
 for(const n of ['Raw Iron','Birch Planks','River Trout','Stick','Coal'])assert.equal(done[n],0);
 console.log('PASS exact queued completion, canonical recipe tracking, narrow viewport and no replacement fuel');
 await page.reload({waitUntil:'domcontentloaded'});await open();
 const loaded=await persisted();assert.equal(loaded['Iron Ingot'],4);assert.equal(loaded['Cooked Salmon'],1);
 assert.equal(await d.locator('[data-job-id]').count(),0);assert.deepEqual(errors,[]);
 console.log('PASS persisted products, empty queue after reload and no browser errors');
}finally{await browser.close();await server.close()}
