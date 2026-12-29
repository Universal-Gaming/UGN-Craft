// Production mobile smoke. Run after npm run build.
// node scripts/verify-campworks.mjs /path/to/chromium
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
   if(localStorage.getItem('campworks-fixture'))return;
   localStorage.setItem('campworks-fixture','yes');
   const put=(key,value)=>localStorage.setItem('ugncraft-'+key+':42:world:abcdefgh',JSON.stringify(value));
   put('survival-stock',[['Torch',1],['Oak Planks',4],['Birch Planks',6],['Stone Bricks',1]]);
   put('survival-bar',{active:0,slots:['Torch',...Array(8).fill(null)]});
   put('vitals',{health:20,hunger:20});
   const edits=[];
   for(let x=-3;x<=3;x++)for(let z=10;z<=12;z++)edits.push([[x,44,z].join(','),'Stone']);
   edits.push(['0,42,8','Stone'],['0,43,8','Cobble'],['0,44,8','Birch Planks']);
   put('world-v5',edits);
   put('build-v1',{index:0,turn:0,x:0,y:43,z:10});
   localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:abcdefgh',JSON.stringify({position:[0,46.12,10],yaw:0,pitch:-Math.atan2(1.62,2),day:.23}));
  });
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1',{waitUntil:'domcontentloaded'});
  const panel=page.locator('#ugn-build-guide'),active=panel.locator('[data-active]'),info=panel.locator('[data-info]');
  const saved=k=>page.evaluate(key=>JSON.parse(localStorage.getItem('ugncraft-'+key+':42:world:abcdefgh')),k);
  const plan=n=>panel.locator('.ugn-build-catalog button').filter({hasText:n});
  async function open(){
   await page.getByRole('button',{name:'Open game menu'}).tap();
   if(await panel.getAttribute('open')===null)await panel.locator('summary').tap();
  }
  await open();
  await page.waitForFunction(()=>document.querySelector('#ugn-build-guide [data-info]')?.textContent.includes('2/3'));
  assert.match(await active.innerText(),/Torch\s+1 owned \/ 1 needed/);
  assert.equal((await saved('build-record-v1')),null);
  await page.getByRole('button',{name:'Resume game'}).tap();
  await page.getByRole('button',{name:'Place',exact:true}).tap();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('ugncraft-build-record-v1:42:world:abcdefgh')||'[]').includes(0));
  await open();assert.match(await info.innerText(),/3\/3 · North · Complete/);
  assert.match(await plan('Signal post').innerText(),/Recorded complete/);
  assert.equal(Object.fromEntries(await saved('survival-stock')).Torch??0,0);
  const builtEdits=await saved('world-v5');assert.equal(Object.fromEntries(builtEdits)['0,45,8'],'Torch');
  console.log('PASS real touch placement spends a torch, completes active guide and records exactly one design');
  await plan('Starglass pavilion').tap();const initial=await saved('build-v1');assert.equal(initial.index,5);
  assert.match(await active.innerText(),/Any planks\s+10 owned \/ \d+ needed/);
  assert.match(await active.innerText(),/Lantern\s+0 owned \/ \d+ needed/);
  await panel.getByRole('button',{name:'Rotate guide',exact:true}).tap();
  assert.equal((await saved('build-v1')).turn,(initial.turn+3)%4);
  assert.deepEqual(await saved('world-v5'),builtEdits);assert.deepEqual(await saved('build-record-v1'),[0]);
  console.log('PASS large blueprint, mixed-plank checklist, rotation without terrain edits');
  await page.getByRole('button',{name:'Resume game'}).tap();await page.reload({waitUntil:'domcontentloaded'});await open();
  assert.equal((await saved('build-v1')).index,5);assert.equal(await plan('Starglass pavilion').getAttribute('aria-pressed'),'true');
  assert.match(await panel.locator('summary').innerText(),/1\/9 designs recorded/);
  await plan('Reed paddock').tap();assert.equal((await saved('build-v1')).index,6);
  assert.match(await active.innerText(),/Oak Fence Gate\s+0 owned \/ 1 needed/);
  await panel.getByRole('button',{name:'Remove guide',exact:true}).tap();
  assert.equal(await saved('build-v1'),null);assert.deepEqual(await saved('world-v5'),builtEdits);assert.deepEqual(await saved('build-record-v1'),[0]);
  assert.deepEqual(errors,[]);console.log('PASS saved active guide and history survive reload; removal preserves built blocks');
 }finally{await server.close()}
}finally{await browser.close()}
