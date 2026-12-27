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
   localStorage.setItem('hearth-fixture','yes');
   const put=(key,value)=>localStorage.setItem('ugncraft-'+key+':42:world:abcdefgh',JSON.stringify(value));
   put('survival-stock',[['River Trout',5],['Coal',5]]);
   put('survival-bar',{active:0,slots:Array(9).fill(null)});
   put('vitals',{health:20,hunger:20});
   const edits=[];
   for(let x=-3;x<=3;x++)for(let z=4;z<=12;z++)edits.push([[x,42,z].join(','),'Stone']);
   edits.push(['0,43,7','Furnace']);
   localStorage.setItem('ugncraft-world-v5:42:world:abcdefgh',JSON.stringify(edits));
   localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:abcdefgh',JSON.stringify({position:[0,44.12,10],yaw:0,pitch:-Math.atan2(1.12,3),day:.23}));
  });
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1',{waitUntil:'domcontentloaded'});
  const open=async()=>{await page.getByRole('button',{name:'Place',exact:true}).tap();await page.locator('#ugn-station[open]').waitFor()};
  const d=page.locator('#ugn-station');
  const row=()=>d.locator('.ugn-hearth-recipe').filter({hasText:/Grilled River Trout/});
  const stock=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh'))));
  const close=async()=>{await d.getByRole('button',{name:'Close',exact:true}).tap();await d.waitFor({state:'detached'})};
  await open();await d.getByPlaceholder('Search ingredients or output').fill('River Trout');
  await d.getByRole('button',{name:'4',exact:true}).tap();
  assert.match(await row().innerText(),/Grilled River Trout ×4/);
  await row().tap();await d.locator('progress').waitFor();
  assert.equal((await stock()).Coal,5);
  await close();await open();await d.getByPlaceholder('Search ingredients or output').fill('River Trout');
  assert.equal(await row().isEnabled(),false);
  await d.getByRole('button',{name:'Cancel batch'}).tap();
  assert.equal((await stock()).Coal,5);assert.equal((await stock())['Cooked Salmon'],undefined);
  console.log('PASS open/close/reopen blocks duplicate jobs and cancellation preserves ingredients');
  await d.getByRole('button',{name:'4',exact:true}).tap();await row().tap();await close();
  await page.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh')))['Cooked Salmon']===4);
  const cooked=await stock();assert.equal(cooked.Coal,1);assert.equal(cooked['River Trout'],1);
  await open();assert.match(await d.locator('[data-job]').innerText(),/Ready · Grilled River Trout ×4/);
  await close();await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Place',exact:true}).waitFor();
  assert.equal((await stock())['Cooked Salmon'],4);assert.equal((await stock()).Coal,1);
  assert.deepEqual(errors,[]);console.log('PASS batch finishes once while closed and inventory persists on reload');
 }finally{await server.close()}
}finally{await browser.close()}
