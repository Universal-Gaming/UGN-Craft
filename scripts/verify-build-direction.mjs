// Run after npm run build; requires playwright-core and a Chromium executable.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swshader']});
try {
 for(const mobile of [false,true]){
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:800,height:600},isMobile:mobile,hasTouch:mobile});p.setDefaultTimeout(90000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/.test(m.text()))errors.push(m.text())});
  const name=mobile?'Oak Door':'Oak Stairs',pos=mobile?'0,44,5':'-4,44,10',variant=mobile?'Oak Door [S]':'Oak Stairs [W]';
  await p.addInitScript(({mobile,name})=>{
   if(localStorage.getItem('direction-fixture'))return;
   localStorage.setItem('direction-fixture','1');localStorage.setItem('ugncraft-graphics','0');
   localStorage.setItem('ugncraft-vitals:42',JSON.stringify({health:20,hunger:20}));
   localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([[name,4]]));
   localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:[name,...Array(8).fill(null)]}));
   localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,44.12,10],yaw:mobile?0:Math.PI/2,pitch:0,day:.25}));
   localStorage.setItem('ugncraft-mobs-v1:42',JSON.stringify({serial:1,mobs:[]}));
   const edits=[];for(let x=-7;x<=4;x++)for(let z=2;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?'Stone':(y===44&&(mobile?(x===0&&z===4):(x===-5&&z===10))?'Stone':null)]);
   localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(edits));
  },{mobile,name});
  await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local'+(mobile?'&touch=1':''),{waitUntil:'domcontentloaded'});
  const orient=p.locator('#ugn-orient'),guide=p.locator('#ugn-placement');
  await orient.waitFor({state:'visible'});await guide.waitFor({state:'visible'});
  if(mobile){
   assert.equal(await orient.textContent(),'Auto · N');
   for(let i=0;i<3;i++)await orient.tap();
   assert.equal(await orient.textContent(),'South ↻');
   await p.waitForFunction(()=>document.querySelector('#ugn-placement')?.textContent==='Place Oak Door · South');
   await p.getByRole('button',{name:'Place',exact:true}).tap();
  }else{
   assert.equal(await orient.textContent(),'Auto · W');
   await p.waitForFunction(()=>document.querySelector('#ugn-placement')?.textContent==='Place Oak Stairs · West');
   await p.evaluate(()=>{
    const canvas=[...document.querySelectorAll('canvas')].sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
    Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>canvas});
    canvas.dispatchEvent(new MouseEvent('mousedown',{button:2,buttons:2,bubbles:true}));window.dispatchEvent(new MouseEvent('mouseup',{button:2}));
   });
   await p.keyboard.press('r');assert.equal(await orient.textContent(),'North ↻');
  }
  const persisted=expected=>p.waitForFunction(({pos,expected})=>JSON.parse(localStorage.getItem('ugncraft-world-v5:42')||'[]').find(([key])=>key===pos)?.[1]===expected,{pos,expected});
  const stock=()=>p.evaluate(name=>JSON.parse(localStorage.getItem('ugncraft-survival-stock:42')||'[]').find(([key])=>key===name)?.[1],name);
  await persisted(variant);assert.equal(await stock(),3);
  if(mobile){
   await p.getByRole('button',{name:'Open',exact:true}).tap();
   await persisted(variant+' (Open)');assert.equal(await stock(),3);
  }
  await p.reload({waitUntil:'domcontentloaded'});await orient.waitFor({state:'visible'});
  await persisted(variant+(mobile?' (Open)':''));assert.equal(await stock(),3);
  assert.deepEqual(errors,[]);console.log('PASS '+(mobile?'mobile locked South door, open action':'desktop camera West stair, R locks North')+': exact preview, saved rotation and one canonical item consumed through reload');
  await p.close();
 }
}finally{await browser.close();await server.close()}
