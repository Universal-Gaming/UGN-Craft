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
  const row=name=>d.locator('.ugn-hearth-recipe').filter({hasText:name});
  const stock=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh'))));
  const close=async()=>{await d.getByRole('button',{name:'Close',exact:true}).tap();await d.waitFor({state:'detached'})};
  const search=async name=>d.getByPlaceholder('Search ingredients or output').fill(name);
  const quantity=async name=>d.getByRole('button',{name,exact:true}).tap();
  await open();console.log('PASS opened placed furnace on touch');await search('River Trout');await quantity('Max');
  assert.match(await row(/Grilled River Trout/).innerText(),/Grilled River Trout ×8/);
  await row(/Grilled River Trout/).tap();await d.locator('progress').waitFor();
  assert.equal((await stock()).Coal,10);
  await search('Raw Iron');
  assert.match(await row(/Iron Ingot/).innerText(),/Iron Ingot ×2/);
  await row(/Iron Ingot/).tap();
  assert.equal(await d.locator('[data-job-kind="queued"]').count(),1);
  await search('Silverfin');
  assert.equal(await row(/Grilled Silverfin/).isEnabled(),false);
  await d.getByRole('button',{name:/Cancel Iron Ingot/}).tap();
  assert.equal((await stock())['Raw Iron'],3);
  assert.equal(await row(/Grilled Silverfin/).isEnabled(),true);
  await quantity('1');await row(/Grilled Silverfin/).tap();
  await search('Raw Iron');await row(/Iron Ingot/).tap();
  assert.equal(await d.locator('[data-job-id]').count(),3);
  assert.equal((await stock()).Coal,10);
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
