import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
import fs from 'node:fs';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const personal={name:'North ridge',x:23,y:18,z:-17},camp={name:'Registered camp',x:0,y:18.5,z:7,camp:true};
 await page.addInitScript(({personal})=>{
  if(localStorage.getItem('signpost-fixture'))return;
  localStorage.setItem('signpost-fixture','yes');
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.38,day:.3}));
  localStorage.setItem('ugncraft-atlas-v1:42',JSON.stringify({pins:[personal],target:personal,seen:['0,1','0,0'],found:['Plains']}));
  const terrain=[];for(let x=-1;x<=1;x++)for(let z=5;z<=10;z++)for(let y=15;y<=19;y++)terrain.push([[x,y,z].join(','),y===15?'Stone':x===0&&z===7&&y===16?'Red Bed':null]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
 },{personal});
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1';
 await page.goto(url,{waitUntil:'domcontentloaded'});
 const atlas=page.locator('#ugn-atlas'),btn=n=>atlas.getByRole('button',{name:n,exact:true}),saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-atlas-v1:42')));
 async function open(){await page.getByRole('button',{name:'Open game menu'}).tap();await page.getByRole('button',{name:'Expedition atlas',exact:true}).tap();await atlas.locator('canvas').waitFor()}
 async function close(){await btn('Back').tap();await page.getByRole('button',{name:'Resume game'}).tap()}
 await open();assert.equal(await btn('Track camp').isVisible(),false);assert.deepEqual((await saved()).target,personal);
 await close();await page.locator('#ugn-target').getByText('Red Bed',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Rest',exact:true}).tap();await page.getByText('Camp registered · Respawn point set',{exact:true}).waitFor();
 await open();assert.equal(await btn('Track camp').isVisible(),true);assert.deepEqual((await saved()).target,personal);await btn('Track camp').tap();assert.deepEqual((await saved()).target,camp);assert.deepEqual((await saved()).pins,[personal]);
 assert.equal(await atlas.locator('[data-map-center]').innerText(),'Map center · X 0 Z 7');
 if(process.env.UGN_UI_SHOTS){fs.mkdirSync(process.env.UGN_UI_SHOTS,{recursive:true});await page.screenshot({path:process.env.UGN_UI_SHOTS+'/camp-atlas.png'})}
 await close();await page.locator('#ugn-route').getByText(/Registered camp/).waitFor();
 await page.reload({waitUntil:'domcontentloaded'});await open();assert.deepEqual((await saved()).target,camp);
 await btn('Stop tracking').tap();assert.equal((await saved()).target,null);assert.deepEqual((await saved()).pins,[personal]);
 assert.deepEqual(errors,[]);console.log('PASS actual mobile register camp, preserve existing waypoint, explicitly track, reload, clear without altering pins');
}finally{await browser.close();await server.close()}
