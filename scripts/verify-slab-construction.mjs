// Real-game fixture after npm run build; requires playwright-core and Chromium.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const mobile of [false,true]){
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:800,height:600},isMobile:mobile,hasTouch:mobile});p.setDefaultTimeout(90000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/.test(m.text()))errors.push(m.text())});
  await p.addInitScript(mobile=>{
   if(localStorage.getItem('slab-fixture'))return;
   localStorage.setItem('slab-fixture','1');localStorage.setItem('ugncraft-graphics','0');
   localStorage.setItem('ugncraft-vitals:42',JSON.stringify({health:20,hunger:20}));
   localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Oak Slab',4]]));
   localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Oak Slab',...Array(8).fill(null)]}));
   localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,44.12,10],yaw:0,pitch:mobile?-.06:0,day:.25}));
   localStorage.setItem('ugncraft-mobs-v1:42',JSON.stringify({serial:1,mobs:[]}));
   const edits=[];for(let x=-4;x<=4;x++)for(let z=2;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?'Stone':x===0&&y===44?(mobile&&z===8?'Oak Slab':!mobile&&z===4?'Stone':null):null]);
   localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(edits));
  },mobile);
  const pos=mobile?'0,44,8':'0,44,5',variant=mobile?'Oak Slab [Joined]':'Oak Slab [Upper]';
  const checkGuide=label=>p.waitForFunction(label=>document.querySelector('#ugn-placement')?.textContent===label&&!document.querySelector('#ugn-placement').hidden,label);
  const persisted=expected=>p.waitForFunction(({pos,expected})=>JSON.parse(localStorage.getItem('ugncraft-world-v5:42')||'[]').find(([key])=>key===pos)?.[1]===expected,{pos,expected});
  const stock=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-survival-stock:42')||'[]').find(([key])=>key==='Oak Slab')?.[1]);
  await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local'+(mobile?'&touch=1':''),{waitUntil:'domcontentloaded'});
  await p.locator('#ugn-target').waitFor({state:'visible'});
  await checkGuide(mobile?'Join Oak Slab · Joined':'Place Oak Slab · Upper half');
  if(mobile)await p.getByRole('button',{name:'Place',exact:true}).tap();
  else await p.evaluate(()=>{
   const canvas=[...document.querySelectorAll('canvas')].sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
   Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>canvas});
   canvas.dispatchEvent(new MouseEvent('mousedown',{button:2,buttons:2,bubbles:true}));window.dispatchEvent(new MouseEvent('mouseup',{button:2}));
  });
  await persisted(variant);assert.equal(await stock(),3);
  await p.reload({waitUntil:'domcontentloaded'});await p.locator('#ugn-target').waitFor({state:'visible'});
  await persisted(variant);assert.equal(await stock(),3);
  if(mobile){
   // Joined slab is now a full cube. Mine it using the actual touch controls
   // and collect both canonical pieces; no hidden variant may enter stock.
   const mine=p.getByRole('button',{name:'Mine',exact:true});
   await mine.tap();await mine.tap();
   await persisted(null);
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('ugncraft-survival-stock:42')||'[]').find(([name])=>name==='Oak Slab')?.[1]===5);
   assert.equal(await stock(),5);
   assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-survival-stock:42')||'[]').every(([name])=>!name.includes('[Joined]')&&!name.includes('[Upper]'))));
  }
  assert.deepEqual(errors,[]);
  console.log('PASS '+(mobile?'mobile join, reload, mine and collect both slab pieces':'desktop side hit, exact upper-half ghost, save and reload')+'; correct canonical stock and no graphics errors');
  await p.close();
 }
}finally{await browser.close();await server.close()}
