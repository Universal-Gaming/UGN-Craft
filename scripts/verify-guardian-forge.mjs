import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer,preview} from 'vite';
import fs from 'node:fs';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const gallery=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});await gallery.listen();
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const errors=[],track=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})},shots=process.env.UGN_UI_SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
 const art=await browser.newPage({viewport:{width:1200,height:675}});track(art);
 await art.goto('http://127.0.0.1:'+gallery.httpServer.address().port+'/scripts/guardian-gallery.html');
 await art.waitForFunction(()=>window.fixtureStats);const stats=await art.evaluate(()=>window.fixtureStats);
 assert.equal(stats.models,3);assert.deepEqual(stats.visibleWarnings,[2,2,2]);assert.ok(stats.draws<55);
 if(shots)await art.screenshot({path:shots+'/gallery.png'});assert.deepEqual(errors,[]);
 console.log('PASS three rendered guardian models and attack telegraphs',stats);await art.close();
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);track(page);
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Diamond Sword',1]]));
  localStorage.setItem('ugncraft-mobs-v1:42',JSON.stringify({serial:1,mobs:[{id:1,kind:'Vesper Knight',hp:36,x:40,y:15.5,z:8,yaw:0,cool:90,wind:0}]}));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[40,17.12,11],yaw:0,pitch:0,day:.25}));
  const edits=[];for(let x=36;x<=44;x++)for(let z=5;z<=14;z++)for(let y=15;y<=45;y++)edits.push([[x,y,z].join(','),y===15?'Stone':null]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(edits));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 const strike=page.getByRole('button',{name:'Strike',exact:true});await strike.waitFor();
 await page.getByRole('button',{name:'Open inventory',exact:true}).tap();
 await page.locator('#ugn-search').fill('Diamond Sword');await page.locator('#ugn-grid .ugn-item').filter({hasText:'Diamond Sword'}).tap();await page.locator('#ugn-close').tap();
 await strike.waitFor();if(shots)await page.screenshot({path:shots+'/mobile.png',timeout:90000});
 await strike.tap();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('ugncraft-mobs-v1:42')).mobs.find(m=>m.id===1)?.hp===29);
 assert.deepEqual(errors,[]);console.log('PASS mobile actual Vesper Knight new rig targets and accepts a Diamond Sword hit, HP 36 to 29');
}finally{await browser.close();await server.close();await gallery.close()}
