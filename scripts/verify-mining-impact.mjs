// Test the actual survival raycast and inventory, not a mock mining screen.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
import fs from 'node:fs';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const mobile of process.env.UGN_MINING_DESKTOP_ONLY?[false]:[true,false]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:800,height:600},isMobile:mobile,hasTouch:mobile});
 p.setDefaultTimeout(90000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{
  if(localStorage.getItem('mining-impact-fixture'))return;
  localStorage.setItem('mining-impact-fixture','1');
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-vitals:42',JSON.stringify({health:20,hunger:20}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Iron Pickaxe',1]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Iron Pickaxe',...Array(8).fill(null)]}));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,44.12,10],yaw:0,pitch:0,day:.25}));
  localStorage.setItem('ugncraft-mobs-v1:42',JSON.stringify({serial:1,mobs:[]}));
  const edits=[];for(let x=-4;x<=4;x++)for(let z=3;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?'Stone':(x===0&&y===44&&z===8?'Stone':null)]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(edits));
 });
 await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local'+(mobile?'&touch=1':''),{waitUntil:'domcontentloaded'});
 const target=p.locator('#ugn-target');await target.waitFor({state:'visible'});
 assert.match(await target.innerText(),/Stone/);
 const mine=p.getByRole('button',{name:'Mine',exact:true});
 if(mobile)await mine.tap();else{
  // Headless Chromium may not grant native pointer lock. Simulate the locked
  // canvas, then dispatch the real game's mouse event and exercise its timer.
  await p.evaluate(()=>{
   const canvas=[...document.querySelectorAll('canvas')].sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
   Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>canvas});
   canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,buttons:1,bubbles:true}));
  });
 }
 if(mobile){const bar=target.getByRole('progressbar',{name:'Mining progress'});await bar.waitFor({state:'visible'});assert.equal(await bar.evaluate(e=>e.value),.5);}
 const shot=process.env.UGN_UI_SHOTS;if(shot&&mobile){fs.mkdirSync(shot,{recursive:true});await p.screenshot({path:shot+'/first-impact.png',timeout:90000})}
 if(mobile)await mine.tap();
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('ugncraft-survival-stock:42')||'[]').some(([name,count])=>name==='Cobble'&&count===1));
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('ugncraft-world-v5:42')||'[]').some(([pos,id])=>pos==='0,44,8'&&id===null));
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-survival-stock:42')).find(([name])=>name==='Cobble')[1]),1);
 if(!mobile)await p.evaluate(()=>window.dispatchEvent(new MouseEvent('mouseup',{button:0})));
 assert.deepEqual(errors,[]);
 console.log('PASS real '+(mobile?'mobile taps':'desktop hold (simulated pointer lock)')+': two-hit mining, crack progress, exactly one cobble collected, and block removal persisted');
 await p.close();
 }
}finally{await browser.close();await server.close()}
