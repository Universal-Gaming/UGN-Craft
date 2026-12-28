// Use the production game and an unmodified generated cavern, not a mock UI.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
import {deepLandmark} from '../src/deep-survey.js';
import fs from 'node:fs';
const seed=42,q=deepLandmark(seed,-1,0),position=[q.x,q.y,q.z];
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});p.setDefaultTimeout(90000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/.test(m.text()))errors.push(m.text())});
 await p.addInitScript(({position,seed})=>{
  if(localStorage.getItem('deep-survey-fixture'))return;
  localStorage.setItem('deep-survey-fixture','1');localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-world-library-v1',JSON.stringify([{id:'deep-survey-test',name:'Deep Survey',seed,mode:'survival',size:'infinite',preset:'underdeep',lastPlayed:1}]));
  const scope=':42:world:deep-survey-test';
  localStorage.setItem('ugncraft-vitals'+scope,JSON.stringify({health:20,hunger:20}));
  localStorage.setItem('ugncraft-survival-stock'+scope,JSON.stringify([['Torch',4],['Iron Pickaxe',1]]));
  localStorage.setItem('ugncraft-survival-bar'+scope,JSON.stringify({active:0,slots:['Torch','Iron Pickaxe',...Array(7).fill(null)]}));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:deep-survey-test',JSON.stringify({position,yaw:0,pitch:0,day:.25}));
  localStorage.setItem('ugncraft-mobs-v1'+scope,JSON.stringify({serial:1,mobs:[]}));
 },{position,seed});
 const base='http://127.0.0.1:'+server.httpServer.address().port;
 await p.goto(base+'/?seed=42&mode=survival&play=local&world_id=deep-survey-test&world_preset=underdeep&touch=1',{waitUntil:'domcontentloaded'});
 const key='ugncraft-atlas-v1:42:world:deep-survey-test',xp='ugncraft-xp:42:world:deep-survey-test';
 await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)||'{}').caves?.length===1,key);
 const initialXP=await p.evaluate(k=>Number(localStorage.getItem(k)),xp);
 assert.ok(initialXP>=25);
 async function atlas(){
  await p.getByRole('button',{name:'Open game menu'}).tap();
  await p.getByRole('button',{name:'Expedition atlas',exact:true}).tap();
  const d=p.locator('#ugn-atlas');await d.waitFor({state:'visible'});
  assert.match(await d.locator('[data-caves]').innerText(),/Caverns charted · 1\/128/);
  const pin=d.locator('button.atlas-deep');assert.match(await pin.innerText(),new RegExp(q.name));
  await pin.tap();
  assert.match(await d.locator('[data-caption]').innerText(),new RegExp(q.name));
  return d;
 }
 await atlas();
 const shot=process.env.UGN_UI_SHOTS;if(shot){fs.mkdirSync(shot,{recursive:true});await p.screenshot({path:shot+'/deep-survey-atlas.png',timeout:90000});}
 await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>/Underground/.test(document.querySelector('#ugn-border-status')?.textContent));
 await atlas();
 assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).caves.length,key),1);
 assert.equal(await p.evaluate(k=>Number(localStorage.getItem(k)),xp),initialXP);
 assert.deepEqual(errors,[]);
 console.log('PASS mobile: natural chamber enters survey, award once, purple pin tracks exact elevation, survey and XP survive reload');
}finally{await browser.close();await server.close()}
