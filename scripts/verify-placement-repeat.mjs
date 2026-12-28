// Exercise real browser placement, inventory decrement and release cancellation.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const mobile of [false,true]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:800,height:600},isMobile:mobile,hasTouch:mobile});p.setDefaultTimeout(90000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{
  if(localStorage.getItem('placement-repeat-fixture'))return;
  localStorage.setItem('placement-repeat-fixture','1');localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-vitals:42',JSON.stringify({health:20,hunger:20}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Cobble',4]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Cobble',...Array(8).fill(null)]}));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,44.12,10],yaw:0,pitch:0,day:.25}));
  localStorage.setItem('ugncraft-mobs-v1:42',JSON.stringify({serial:1,mobs:[]}));
  const edits=[];for(let x=-4;x<=4;x++)for(let z=2;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?'Stone':(x===0&&y===44&&z===4?'Stone':null)]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(edits));
 });
 await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local'+(mobile?'&touch=1':''),{waitUntil:'domcontentloaded'});
 await p.locator('#ugn-target').waitFor({state:'visible'});
 if(mobile){
  const b=await p.getByRole('button',{name:'Place',exact:true}).boundingBox();
  await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();
 }else{
  await p.evaluate(()=>{
   const canvas=[...document.querySelectorAll('canvas')].sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
   Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>canvas});
   canvas.dispatchEvent(new MouseEvent('mousedown',{button:2,buttons:2,bubbles:true}));
  });
 }
 const count=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-survival-stock:42')||'[]').find(([name])=>name==='Cobble')?.[1]??0);
 await p.waitForFunction(()=> (JSON.parse(localStorage.getItem('ugncraft-survival-stock:42')||'[]').find(([name])=>name==='Cobble')?.[1]??0)<=2);
 if(mobile)await p.mouse.up();else await p.evaluate(()=>window.dispatchEvent(new MouseEvent('mouseup',{button:2})));
 const remaining=await count();
 await p.waitForTimeout(750);assert.equal(await count(),remaining);
 await p.waitForFunction(expected=>JSON.parse(localStorage.getItem('ugncraft-world-v5:42')||'[]').filter(([pos,name])=>name==='Cobble'&&/^0,44,[5-8]$/.test(pos)).length===expected,4-remaining);
 const placed=await p.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-world-v5:42')||'[]').filter(([pos,name])=>name==='Cobble'&&/^0,44,[5-8]$/.test(pos)).length);
 assert.equal(placed,4-remaining);
 assert.ok(placed>=2&&placed<=4);
 assert.deepEqual(errors,[]);
 console.log('PASS '+(mobile?'mobile button':'desktop right mouse (simulated pointer lock)')+': placed '+placed+' blocks, matching stock, release cancelled further placement');
 await p.close();
 }
}finally{await browser.close();await server.close()}
