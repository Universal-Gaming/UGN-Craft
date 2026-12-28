import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
import {cartographer} from '../src/cartography.js';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const name=cartographer(42,{wild:false,frontier:false})(0,10).name,personal={name:'North ridge',x:23,y:18,z:-17};
 await page.addInitScript(({name,personal})=>{
  if(sessionStorage.getItem('region-visit-fixture'))return;sessionStorage.setItem('region-visit-fixture','1');
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:0,day:.3}));
  localStorage.setItem('ugncraft-xp:42','40');
  localStorage.setItem('ugncraft-atlas-v1:42',JSON.stringify({pins:[personal],target:personal,seen:['0,1','0,0'],found:[name,'Legacy region']}));
  const terrain=[];for(let x=-2;x<=2;x++)for(let z=7;z<=12;z++)for(let y=15;y<=21;y++)terrain.push([[x,y,z].join(','),y===15?'Stone':null]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
 },{name,personal});
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1';
 await page.goto(url,{waitUntil:'domcontentloaded'});
 const atlas=page.locator('#ugn-atlas'),btn=n=>atlas.getByRole('button',{name:n,exact:true}),saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-atlas-v1:42')));
 async function open(){await page.getByRole('button',{name:'Open game menu'}).tap();await page.getByRole('button',{name:'Expedition atlas',exact:true}).tap();await atlas.locator('canvas').waitFor()}
 async function close(){await btn('Back').tap();await page.getByRole('button',{name:'Resume game'}).tap()}
 await open();await atlas.locator('[data-region-book] summary').tap();
 const track=btn('Track first visit to '+name);await track.waitFor();assert.ok(await atlas.getByText('Legacy region · revisit to record location',{exact:true}).isVisible());
 const initial=await saved();const visit=Object.fromEntries(initial.regionVisits)[name];assert.equal(visit.x,0);assert.equal(visit.z,10);assert.deepEqual(initial.found,[name,'Legacy region']);assert.deepEqual(initial.pins,[personal]);assert.deepEqual(initial.target,personal);
 assert.equal(await page.evaluate(()=>localStorage.getItem('ugncraft-xp:42')),'40');
 await track.tap();const target={name:'First visit: '+name,...visit,region:true};
 assert.deepEqual((await saved()).target,target);assert.deepEqual((await saved()).pins,[personal]);assert.equal(await atlas.locator('[data-map-center]').innerText(),'Map center · X 0 Z 10');
 await close();await page.locator('#ugn-route').getByText(new RegExp('First visit: '+name)).waitFor();
 await page.reload({waitUntil:'domcontentloaded'});await open();assert.deepEqual((await saved()).target,target);assert.deepEqual(Object.fromEntries((await saved()).regionVisits)[name],visit);
 await btn('Stop tracking').tap();assert.equal((await saved()).target,null);assert.deepEqual((await saved()).pins,[personal]);assert.equal(await page.evaluate(()=>localStorage.getItem('ugncraft-xp:42')),'40');
 assert.deepEqual(errors,[]);console.log('PASS actual mobile region revisit records first known location without extra XP, tracks and reloads, keeps legacy discoveries and personal pins',name,visit);
}finally{await browser.close();await server.close()}
