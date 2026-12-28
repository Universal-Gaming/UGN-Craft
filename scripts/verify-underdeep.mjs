// Exercise the production-built game with a real generated Underdeep cave.
// No terrain edits are injected: the checkpoint is a safe natural cave cell.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
import {generateChunk,blocks} from '../src/world.js';
import {safePosition} from '../src/checkpoint.js';
import {roofExposure} from '../src/cave-light.js';
import fs from 'node:fs';
const seed=42,position=[-10,-12.88,5];
const world=new Map();
for(let cx=-1;cx<=0;cx++)for(let cz=-1;cz<=0;cz++)for(const [p,id] of generateChunk(seed,cx,cz,'underdeep'))world.set(p,id);
assert.ok(safePosition(world,blocks,position));
assert.ok(roofExposure(world,blocks,{x:position[0],y:position[1],z:position[2]}).rock>.8);
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});p.setDefaultTimeout(90000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/.test(m.text()))errors.push(m.text())});
 await p.addInitScript(({position,seed})=>{
  if(localStorage.getItem('underdeep-fixture'))return;
  localStorage.setItem('underdeep-fixture','1');
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-world-library-v1',JSON.stringify([{id:'underdeep-test',name:'Deep expedition',seed,mode:'survival',size:'infinite',preset:'underdeep',lastPlayed:1}]));
  const scope=':42:world:underdeep-test';
  localStorage.setItem('ugncraft-vitals'+scope,JSON.stringify({health:20,hunger:20}));
  localStorage.setItem('ugncraft-survival-stock'+scope,JSON.stringify([['Torch',4],['Iron Pickaxe',1]]));
  localStorage.setItem('ugncraft-survival-bar'+scope,JSON.stringify({active:0,slots:['Iron Pickaxe','Torch',...Array(7).fill(null)]}));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:underdeep-test',JSON.stringify({position,yaw:0,pitch:0,day:.25}));
  localStorage.setItem('ugncraft-mobs-v1'+scope,JSON.stringify({serial:1,mobs:[]}));
 },{position,seed});
 const origin='http://127.0.0.1:'+server.httpServer.address().port;
 await p.goto(origin+'/?touch=1',{waitUntil:'domcontentloaded'});
 await p.getByRole('button',{name:/Single Player/}).tap();
 const option=p.locator('select[name=preset] option[value=underdeep]');
 assert.equal(await option.evaluate(e=>e.disabled||e.hidden),false);
 await p.locator('select[name=preset]').selectOption('underdeep');
 await p.locator('select[name=connection]').selectOption('online');
 assert.equal(await option.evaluate(e=>e.disabled&&e.hidden),true);
 assert.notEqual(await p.locator('select[name=preset]').inputValue(),'underdeep');
 const url=origin+'/?seed=42&mode=survival&play=local&world_id=underdeep-test&world_preset=underdeep&touch=1';
 await p.goto(url,{waitUntil:'domcontentloaded'});
 const depth=p.locator('#ugn-border-status');
 await p.waitForFunction(()=>/Underground.*blocks deep/.test(document.querySelector('#ugn-border-status')?.textContent),{},{timeout:90000});
 assert.match(await depth.innerText(),/Underground/);
 await p.locator('#hotbar .ugn-slot').nth(1).waitFor();
 const shot=process.env.UGN_UI_SHOTS;if(shot){fs.mkdirSync(shot,{recursive:true});await p.screenshot({path:shot+'/underdeep-dark.png',timeout:90000})}
 await p.locator('#hotbar .ugn-slot').nth(1).tap();
 await p.locator('#hotbar .ugn-slot.active[title=Torch]').waitFor();
 if(shot)await p.screenshot({path:shot+'/underdeep-torch.png',timeout:90000});
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('ugncraft-checkpoint-v1:42:survival:world:underdeep-test')||'{}').position?.[1]<-10);
 assert.deepEqual(errors,[]);
 await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>/Underground.*blocks deep/.test(document.querySelector('#ugn-border-status')?.textContent),{},{timeout:90000});
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-world-library-v1'))[0].preset),'underdeep');
 assert.deepEqual(errors,[]);
 console.log('PASS local-only preset selection and real mobile Underdeep world: natural cave below old bedrock, depth indicator, carried torch, reload persistence');
}finally{await browser.close();await server.close()}
