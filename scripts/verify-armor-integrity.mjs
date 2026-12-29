// Verify actual creature damage and gear servicing against the production build.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 const stockKey='ugncraft-survival-stock:42',wearKey=stockKey+':integrity';
 await page.addInitScript(({stockKey,wearKey})=>{
  if(localStorage.getItem('armor-integrity-fixture')){
   localStorage.setItem('ugncraft-mobs-v1:42',JSON.stringify({serial:1,mobs:[],clears:[],rest:{}}));return;
  }
  localStorage.setItem('armor-integrity-fixture','1');localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem(stockKey,JSON.stringify([['Iron Helmet',2],['Iron Boots',1],['Iron Ingot',2],['Iron Pickaxe',1]]));
  localStorage.setItem(stockKey+':wear',JSON.stringify([['Iron Pickaxe',210]]));
  localStorage.setItem(wearKey,JSON.stringify([['Iron Helmet',60]]));
  localStorage.setItem(stockKey+':armor',JSON.stringify({Helmet:'Iron Helmet',Boots:'Iron Boots'}));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Iron Helmet',...Array(8).fill(null)]}));
  localStorage.setItem('ugncraft-vitals:42',JSON.stringify({health:20,hunger:20}));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,44.12,10],yaw:Math.PI/2,pitch:0,day:.75}));
  localStorage.setItem('ugncraft-mobs-v1:42',JSON.stringify({serial:1,mobs:[{id:1,kind:'Strider',x:0,y:42.5,z:8.2,yaw:0,hp:16,wind:1.05,cool:0,turn:0,flee:0}]}));
  const edits=[];for(let x=-5;x<=5;x++)for(let z=4;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?'Stone':null]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(edits));
 },{stockKey,wearKey});
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(key=>Object.fromEntries(JSON.parse(localStorage.getItem(key)))['Iron Helmet']>60,wearKey);
 const inv=page.locator('#ugn-inventory');
 const btn=name=>inv.getByRole('button',{name,exact:true});
 const read=key=>page.evaluate(k=>Object.fromEntries(JSON.parse(localStorage.getItem(k))),key);
 async function openGear(){await page.getByRole('button',{name:'Open inventory',exact:true}).tap();await btn('Gear').tap();await inv.locator('.ugn-gear-summary').waitFor()}
 await openGear();
 const before=await read(wearKey),stock=await read(stockKey);
 assert.ok(before['Iron Helmet']>60);assert.ok(before['Iron Boots']>0);
 assert.equal(stock['Iron Helmet'],2);assert.match(await inv.locator('.ugn-gear-summary').innerText(),/Protection \d+% \/ 12% maintained/);
 const helmet=inv.locator('.ugn-armor-row').filter({hasText:'Iron Helmet'});
 assert.equal(Number(await helmet.getByRole('progressbar',{name:'Iron Helmet integrity'}).getAttribute('value')),80-before['Iron Helmet']);
 console.log('PASS creature hit degrades equipped armor, not stock, and shows reduced protection');
 await btn('Service Iron Helmet with one Iron Ingot').tap();
 const after=await read(wearKey);assert.equal(after['Iron Helmet'],before['Iron Helmet']-32);
 assert.equal((await read(stockKey))['Iron Ingot'],1);
 assert.equal((await read(stockKey))['Iron Helmet'],2);
 assert.equal(after['Iron Boots'],before['Iron Boots']);
 assert.match(await inv.locator('.ugn-gear-status').innerText(),/restored 32 integrity/);
 await btn('Repair Iron Pickaxe with one Iron Ingot').tap();
 assert.equal((await read(stockKey))['Iron Ingot']||0,0);
 assert.equal((await read(stockKey+':wear'))['Iron Pickaxe'],110);
 assert.equal(await btn('Service Iron Helmet with one Iron Ingot').isEnabled(),false);
 console.log('PASS armor repair restores exact integrity, tool repair still works, no free repairs');
 // Reload the real persisted player state, while the fixture removes the
 // test encounter on its second launch to avoid a new unrelated hit.
 await page.reload({waitUntil:'domcontentloaded'});await openGear();
 assert.deepEqual(await read(wearKey),after);
 assert.equal((await read(stockKey))['Iron Ingot']||0,0);
 assert.equal((await read(stockKey+':wear'))['Iron Pickaxe'],110);
 assert.equal(await btn('Service Iron Helmet with one Iron Ingot').isEnabled(),false);
 assert.deepEqual(errors,[]);
 console.log('PASS condition and repair materials survive reload; no runtime errors');
}finally{await browser.close();await server.close()}
