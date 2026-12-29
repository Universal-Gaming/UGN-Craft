// Real desktop/mobile browser regression after npm run build.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const stockKey='ugncraft-survival-stock:42',barKey='ugncraft-survival-bar:42',worldKey='ugncraft-world-v5:42';
try{
 for(const mobile of [false,true]){
  const p=await browser.newPage({viewport:mobile?{width:320,height:640}:{width:800,height:600},isMobile:mobile,hasTouch:mobile});p.setDefaultTimeout(90000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/.test(m.text()))errors.push(m.text())});
  await p.addInitScript(({stockKey,barKey,worldKey})=>{
   if(localStorage.getItem('material-fixture'))return;
   localStorage.setItem('material-fixture','1');localStorage.setItem('ugncraft-graphics','0');
   localStorage.setItem('ugncraft-vitals:42',JSON.stringify({health:20,hunger:20}));
   localStorage.setItem(stockKey,JSON.stringify([['Oak Slab',4],['Stone',2]]));
   localStorage.setItem(barKey,JSON.stringify({active:0,slots:['Stone',...Array(8).fill(null)]}));
   localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,44.12,10],yaw:0,pitch:0,day:.25}));
   localStorage.setItem('ugncraft-mobs-v1:42',JSON.stringify({serial:1,mobs:[]}));
   const edits=[];for(let x=-4;x<=4;x++)for(let z=2;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?'Stone':x===0&&y===44&&z===5?'Oak Slab [Joined]':null]);
   localStorage.setItem(worldKey,JSON.stringify(edits));
  },{stockKey,barKey,worldKey});
  await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local'+(mobile?'&touch=1':''),{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.querySelector('#ugn-target')?.textContent.includes('Oak Slab')&&!document.querySelector('#ugn-target').hidden);
  const selected=()=>p.locator('#hotbar .ugn-slot.active').getAttribute('aria-label');
  const inventory=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),stockKey);
  const original=await inventory();
  if(mobile){
   // Sample does not overlap either of the thumb action clusters, even at 320px.
   const rects=await p.evaluate(()=>Object.fromEntries(['#ugn-sample','#ugn-bar-swap','.ugn-touch-actions','.ugn-touch-pad'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return [q,{x:r.x,y:r.y,width:r.width,height:r.height}]})));
   const intersects=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
   for(const q of ['#ugn-bar-swap','.ugn-touch-actions','.ugn-touch-pad'])assert.ok(!intersects(rects['#ugn-sample'],rects[q]),q);
   await p.getByRole('button',{name:'Sample aimed block'}).tap();
  }else await p.keyboard.press('b');
  await p.waitForFunction(()=>document.querySelector('#hotbar .ugn-slot.active')?.getAttribute('aria-label')==='Slot 2: Oak Slab');
  assert.equal(await selected(),'Slot 2: Oak Slab');assert.deepEqual(await inventory(),original);
  assert.equal(await p.evaluate(key=>new Map(JSON.parse(localStorage.getItem(key))).get('0,44,5'),worldKey),'Oak Slab [Joined]');
  // Reuse the existing shortcut rather than adding a duplicate.
  if(mobile){await p.getByRole('button',{name:'Slot 1: Stone',exact:true}).tap();await p.getByRole('button',{name:'Sample aimed block'}).tap()}
  else {await p.keyboard.press('1');await p.evaluate(()=>{const canvas=[...document.querySelectorAll('canvas')].sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>canvas});canvas.dispatchEvent(new MouseEvent('mousedown',{button:1,buttons:4,bubbles:true,cancelable:true}))})}
  await p.waitForFunction(()=>document.querySelector('#hotbar .ugn-slot.active')?.getAttribute('aria-label')==='Slot 2: Oak Slab');
  const bar=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),barKey);assert.equal(bar.slots.filter(n=>n==='Oak Slab').length,1);
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#hotbar .ugn-slot.active')?.getAttribute('aria-label')==='Slot 2: Oak Slab');
  assert.equal(await selected(),'Slot 2: Oak Slab');assert.deepEqual(await inventory(),original);
  // In a fresh inventory without the material, sampling must refuse it.
  await p.evaluate(({stockKey,barKey})=>{localStorage.setItem(stockKey,JSON.stringify([['Stone',2]]));localStorage.setItem(barKey,JSON.stringify({active:0,slots:['Stone',...Array(8).fill(null)]}))},{stockKey,barKey});
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#ugn-target')?.textContent.includes('Oak Slab')&&!document.querySelector('#ugn-target').hidden);
  if(mobile)await p.getByRole('button',{name:'Sample aimed block'}).tap();else await p.keyboard.press('b');
  await p.waitForFunction(()=>[...document.querySelectorAll('#hud [role=status]')].some(e=>e.textContent.includes('Not carried · Oak Slab')));
  assert.equal(await selected(),'Slot 1: Stone');assert.deepEqual(await inventory(),[['Stone',2]]);assert.deepEqual(errors,[]);
  console.log('PASS '+(mobile?'320px touch sampler and clear controls':'desktop B and middle click')+' · canonical joined slab, existing shortcut, reload, unowned refusal, unchanged stock/terrain');
  await p.close();
 }
}finally{await browser.close();await server.close()}
