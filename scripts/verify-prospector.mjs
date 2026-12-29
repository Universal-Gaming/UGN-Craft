// Real production build/mobile taps: mark the actual aimed ore, check the
// atlas, reload the tracked destination, mine it and verify invalidation.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 const key='ugncraft-atlas-v1:42:world:abcdefgh';
 await page.addInitScript(()=>{
  if(localStorage.getItem('prospector-fixture'))return;
  localStorage.setItem('prospector-fixture','1');localStorage.setItem('ugncraft-graphics','0');
  const put=(k,v)=>localStorage.setItem('ugncraft-'+k+':42:world:abcdefgh',JSON.stringify(v));
  put('survival-stock',[['Stone Pickaxe',1]]);
  put('survival-bar',{active:0,slots:['Stone Pickaxe',...Array(8).fill(null)]});
  put('mobs-v1',{serial:1,mobs:[],clears:[],rest:{}});put('vitals',{health:20,hunger:20});
  // Prior last-seen note and a second ore behind the visible iron block.
  const edits=[];for(let x=-4;x<=4;x++)for(let z=2;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?'Stone':x===0&&y===43&&z===7?'Iron Ore':x===0&&y===43&&z===6?'Diamond Ore':null]);
  put('world-v5',edits);
  put('atlas-v1',{seen:[],pins:[],target:null,deposits:[{name:'Coal Ore',x:20,y:30,z:20}]});
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:abcdefgh',JSON.stringify({position:[0,44.12,10],yaw:0,pitch:-Math.atan2(1.12,3),day:.23}));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1',{waitUntil:'domcontentloaded'});
 const survey=page.getByRole('button',{name:'Survey aimed deposit',exact:true}),atlas=page.locator('#ugn-atlas'),notes=atlas.locator('[data-prospector]');
 const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const open=async()=>{await page.getByRole('button',{name:'Open game menu',exact:true}).tap();await page.getByRole('button',{name:'Expedition atlas',exact:true}).tap();await atlas.waitFor();if(!await notes.evaluate(d=>d.open))await notes.locator('summary').tap()};
 const close=async()=>{await atlas.getByRole('button',{name:'Back',exact:true}).tap();await page.getByRole('button',{name:'Resume game',exact:true}).tap()};
 await survey.waitFor();assert.match(await page.locator('#ugn-target').innerText(),/Iron Ore/);
 assert.equal((await read()).deposits.length,1);
 await survey.tap();await survey.tap();
 const recorded=await read();
 assert.equal(recorded.deposits.length,2);assert.deepEqual(recorded.deposits[1],{name:'Iron Ore',x:0,y:43,z:7});assert.ok(!recorded.deposits.some(n=>n.name==='Diamond Ore'));
 console.log('PASS actual mobile survey is explicit, deduplicated, and cannot see ore behind the aimed block');
 await open();
 const iron=notes.locator('[data-position="0,43,7"]');
 assert.match(await iron.innerText(),/Stone Pickaxe or better → Raw Iron/);
 await notes.getByLabel('Filter deposits').selectOption('Iron Ore');assert.equal(await notes.locator('.ugn-deposit-row').count(),1);
 await iron.getByRole('button',{name:/Track Iron Ore/}).tap();
 assert.deepEqual((await read()).target,{name:'Iron Ore',x:0,y:43,z:7,survey:true});
 assert.match(await atlas.locator('[data-caption]').innerText(),/Iron Ore · Last seen/);
 await notes.getByLabel('Filter deposits').selectOption('All');
 await notes.getByRole('button',{name:/Forget Coal Ore/}).tap();
 assert.equal((await read()).deposits.length,1);assert.equal((await read()).target.name,'Iron Ore');
 await page.setViewportSize({width:320,height:640});
 const layout=await notes.evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,list:e.querySelector('[data-deposits]').clientWidth,listScroll:e.querySelector('[data-deposits]').scrollWidth}));
 assert.ok(layout.scroll<=layout.w+2);assert.ok(layout.listScroll<=layout.list+2);
 await close();await page.setViewportSize({width:390,height:844});
 await page.reload({waitUntil:'domcontentloaded'});await survey.waitFor();await page.waitForFunction(()=>document.querySelector('#ugn-route')?.textContent.includes('Iron Ore · Last seen'));
 assert.equal((await read()).target.name,'Iron Ore');
 console.log('PASS atlas filter, tool/yield guidance, tracking, forget, 320px layout and reload');
 const mine=page.getByRole('button',{name:'Mine',exact:true});
 for(let i=0;i<3;i++)await mine.tap();
 await page.waitForFunction(()=>!document.querySelector('#ugn-route')?.textContent.includes('Iron Ore · Last seen')||document.querySelector('#ugn-route')?.hidden);
 await open();assert.equal((await read()).deposits.length,0);assert.equal((await read()).target,null);
 await notes.getByText('No surveyed deposits. Aim at an exposed ore and mark it.',{exact:true}).waitFor();
 assert.match(await notes.innerText(),/No surveyed deposits/);
 assert.deepEqual(errors,[]);console.log('PASS mining the marked block removes its saved note and route without revealing the newly exposed ore automatically');
}finally{await browser.close();await server.close()}
