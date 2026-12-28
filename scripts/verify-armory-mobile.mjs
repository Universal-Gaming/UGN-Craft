import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  if(sessionStorage.getItem('armory-fixture'))return;sessionStorage.setItem('armory-fixture','1');
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.05,day:.25}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Iron Helmet',1],['Iron Chestplate',1],['Iron Pickaxe',1],['String',2],['Bread',3]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Iron Helmet','Iron Chestplate','Iron Pickaxe','String','Bread',...Array(4).fill(null)]}));
  const terrain=[];for(let x=-3;x<=3;x++)for(let z=5;z<=12;z++)for(let y=15;y<=22;y++)terrain.push([[x,y,z].join(','),y===15?'Stone':null]);localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
 });
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1';await page.goto(url,{waitUntil:'domcontentloaded'});
 const inventory=page.getByRole('button',{name:'Open inventory',exact:true}),gear=page.getByRole('button',{name:'Gear',exact:true});
 await inventory.tap();await gear.tap();
 await page.getByRole('button',{name:'Equip Iron Helmet',exact:true}).tap();await page.getByText('Protection 8%',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Equip Iron Chestplate',exact:true}).tap();await page.getByText('Protection 20%',{exact:true}).waitFor();
 const armor=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:armor'))),stock=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42'))));
 assert.deepEqual(await armor(),{Helmet:'Iron Helmet',Chestplate:'Iron Chestplate'});
 const imgs=await page.locator('.ugn-gear-slot img').evaluateAll(a=>a.map(e=>e.src));assert.equal(imgs.length,2);assert.ok(imgs.every(s=>s.startsWith('data:image/png')));assert.notEqual(imgs[0],imgs[1]);
 const before=await stock();assert.deepEqual(before,{'Iron Helmet':1,'Iron Chestplate':1,'Iron Pickaxe':1,String:2,Bread:3});
 await page.reload();await inventory.tap();await gear.tap();await page.getByText('Protection 20%',{exact:true}).waitFor();
 assert.deepEqual(await armor(),{Helmet:'Iron Helmet',Chestplate:'Iron Chestplate'});assert.deepEqual(await stock(),before);
 await page.locator('.ugn-gear-slot').filter({hasText:'Helmet'}).getByRole('button',{name:'Unequip'}).tap();await page.getByText('Protection 12%',{exact:true}).waitFor();
 assert.deepEqual(await armor(),{Chestplate:'Iron Chestplate'});assert.deepEqual(await stock(),before);
 assert.deepEqual(errors,[]);console.log('PASS actual mobile armor equip, 8/20/12% protection, matching icons, reload persistence and unchanged owned stock');
}finally{await browser.close();await server.close()}
