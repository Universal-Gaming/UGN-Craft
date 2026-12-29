// Run after production build with playwright-core and Chromium installed.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(90000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   if(localStorage.getItem('hearth-fixture'))return;
   localStorage.setItem('hearth-fixture','yes');localStorage.setItem('ugncraft-graphics','0');
   const put=(key,value)=>localStorage.setItem('ugncraft-'+key+':42:world:abcdefgh',JSON.stringify(value));
   put('survival-stock',[['River Trout',8],['Raw Iron',3],['Silverfin',3],['Coal',10]]);
   put('survival-bar',{active:0,slots:Array(9).fill(null)});
   put('vitals',{health:20,hunger:20});
   const edits=[];
   for(let x=-4;x<=4;x++)for(let z=2;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?'Stone':x===0&&y===43&&z===7?'Furnace':null]);
   put('mobs-v1',{serial:1,mobs:[]});
   localStorage.setItem('ugncraft-world-v5:42:world:abcdefgh',JSON.stringify(edits));
   localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:abcdefgh',JSON.stringify({position:[0,44.12,10],yaw:0,pitch:-Math.atan2(1.12,3),day:.23}));
  });
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1',{waitUntil:'domcontentloaded'});
  const open=async()=>{await page.waitForFunction(()=>document.querySelector('#ugn-target')?.textContent.includes('Furnace')&&!document.querySelector('#ugn-target').hidden);await page.getByRole('button',{name:'Open',exact:true}).tap();await page.locator('#ugn-station[open]').waitFor()};
  const d=page.locator('#ugn-station');
  const stock=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh'))));
  const close=async()=>{await d.getByRole('button',{name:'Close',exact:true}).tap();await d.waitFor({state:'detached'})};
  await open();console.log('PASS opened placed furnace on touch');
  // Drive all queue edits in one browser task, avoiding variable headless
  // software-rendering delays between Playwright actions. Open and close use
  // real touch taps; edits exercise the actual DOM click/input handlers.
  const result=await page.evaluate(()=>{
   const d=document.querySelector('#ugn-station'),find=s=>d.querySelector(s);
   const search=name=>{const q=find('input');q.value=name;q.dispatchEvent(new Event('input',{bubbles:true}))};
   const quantity=name=>[...d.querySelectorAll('.ugn-amount button')].find(b=>b.textContent===name).click();
   const row=name=>[...d.querySelectorAll('.ugn-hearth-recipe')].find(b=>b.textContent.includes(name));
   const stock=()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh')));
   search('River Trout');quantity('Max');const trout=row('Grilled River Trout').textContent;
   row('Grilled River Trout').click();const initially=stock().Coal;
   search('Raw Iron');const iron=row('Iron Ingot').textContent;row('Iron Ingot').click();
   const queued=d.querySelectorAll('[data-job-kind="queued"]').length;
   search('Silverfin');const noFuel=row('Grilled Silverfin').disabled;
   [...d.querySelectorAll('[data-job-kind="queued"] button')].find(b=>b.getAttribute('aria-label').includes('Iron Ingot')).click();
   const unspent=stock()['Raw Iron'],canFish=!row('Grilled Silverfin').disabled;
   quantity('1');row('Grilled Silverfin').click();search('Raw Iron');row('Iron Ingot').click();
   return {trout,iron,initially,queued,noFuel,unspent,canFish,jobs:d.querySelectorAll('[data-job-id]').length,coal:stock().Coal};
  });
  assert.match(result.trout,/Grilled River Trout ×8/);assert.match(result.iron,/Iron Ingot ×2/);
  assert.deepEqual({initially:result.initially,queued:result.queued,noFuel:result.noFuel,unspent:result.unspent,canFish:result.canFish,jobs:result.jobs,coal:result.coal},{initially:10,queued:1,noFuel:true,unspent:3,canFish:true,jobs:3,coal:10});
  console.log('PASS mobile queue, shared fuel, cancel and reallocate');
  await close();
  await page.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh')))['Iron Ingot']===1);
  const cooked=await stock();assert.equal(cooked.Coal,0);assert.equal(cooked['River Trout'],0);
  assert.equal(cooked['Cooked Salmon'],8);assert.equal(cooked['Cooked Cod'],1);assert.equal(cooked['Raw Iron'],2);
  await open();assert.match(await d.locator('[data-job]').innerText(),/Ready · Iron Ingot ×1/);
  await close();await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Open',exact:true}).waitFor();
  assert.equal((await stock())['Cooked Salmon'],8);assert.equal((await stock()).Coal,0);
  assert.deepEqual(errors,[]);console.log('PASS queued batches finish once while closed and inventory persists on reload');
 }finally{await server.close()}
}finally{await browser.close()}
