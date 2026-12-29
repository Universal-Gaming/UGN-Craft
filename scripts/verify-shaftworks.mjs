// Production-preview mobile test: existing crafting, real shaft traversal,
// stable grip, restart at height, end-of-rung cap, safe landing and scaffold.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 const stockKey='ugncraft-survival-stock:42:world:abcdefgh',cpKey='ugncraft-checkpoint-v1:42:survival:world:abcdefgh';
 const stock=()=>page.evaluate(k=>Object.fromEntries(JSON.parse(localStorage.getItem(k))),stockKey);
 const cp=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),cpKey);
 const btn=name=>page.getByRole('button',{name,exact:true}),hud=page.locator('#ugn-climb-status');
 await page.addInitScript(()=>{
  if(localStorage.getItem('shaft-fixture'))return;localStorage.setItem('shaft-fixture','1');
  localStorage.setItem('ugncraft-graphics','0');
  const put=(k,v)=>localStorage.setItem('ugncraft-'+k+':42:world:abcdefgh',JSON.stringify(v));
  put('survival-stock',[['Stick',7],['Bamboo Log',2],['String',1]]);
  put('vitals',{health:20,hunger:20});put('mobs-v1',{serial:0,mobs:[],clears:[],rest:{}});
  const edits=new Map();
  const set=(x,y,z,name)=>edits.set([x,y,z].join(','),name);
  for(let x=-2;x<=6;x++)for(let z=9;z<=13;z++)for(let y=0;y<=19;y++){
   const boundary=x===-2||x===6||z===9||z===13||y===0||y>=13;
   set(x,y,z,boundary?'Stone':null);
  }
  for(let y=1;y<=6;y++)set(0,y,10,'Ladder');
  for(let x=1;x<=2;x++)set(x,6,10,'Stone');
  for(let y=7;y<=10;y++)set(3,y,10,'Scaffolding');
  for(let x=4;x<=5;x++)set(x,10,10,'Stone');
  set(-1,2,11,'Lantern');set(1,5,11,'Lantern');set(4,9,11,'Lantern');
  put('world-v5',[...edits]);
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:abcdefgh',JSON.stringify({position:[0,2.12,11.7],yaw:0,pitch:-.10,day:.23}));
 });
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1';
 await page.goto(url,{waitUntil:'domcontentloaded'});
 await btn('Open inventory').tap();await btn('Crafting').tap();
 await page.locator('#ugn-search').fill('Ladder');await btn('Ready now').tap();
 const ladderRecipe=page.locator('#ugn-grid .ugn-item').filter({hasText:'Ladder ×3'});
 assert.match(await ladderRecipe.innerText(),/Stick 7\/7/);await ladderRecipe.tap();
 await page.getByText('Made 3 × Ladder',{exact:true}).waitFor();
 await page.locator('#ugn-search').fill('Scaffolding');
 const scaffoldRecipe=page.locator('#ugn-grid .ugn-item').filter({hasText:'Scaffolding ×4'});
 await scaffoldRecipe.tap();await page.getByText('Made 4 × Scaffolding',{exact:true}).waitFor();
 assert.deepEqual(await stock(),{Stick:0,'Bamboo Log':0,String:0,Ladder:3,Scaffolding:4});
 await page.locator('#ugn-close').tap();
 console.log('PASS actual ladder and scaffolding recipe crafting with exact costs and original item counts');
 const cdp=await page.context().newCDPSession(page),pad=page.locator('.ugn-touch-pad');
 const start=(x,y)=>cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
 const end=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 async function hold(name,fn){const b=await btn(name).boundingBox();await start(b.x+b.width/2,b.y+b.height/2);try{await fn()}finally{await end()}}
 async function walk(x,y,fn){const b=await pad.boundingBox();await start(b.x+b.width*x,b.y+b.height*y);try{await fn()}finally{await end()}}
 const reach=(min,max)=>page.waitForFunction(({key,min,max})=>{const v=JSON.parse(localStorage.getItem(key));return v.climb===true&&v.position[1]>=min&&v.position[1]<=max},{key:cpKey,min,max});
 await walk(.5,.17,()=>hud.filter({hasText:'Ladder'}).waitFor({state:'visible'}));
 await btn('Climb up').waitFor();await btn('Climb down').waitFor();
 await hold('Climb up',()=>reach(5.45,8.3));
 await page.waitForTimeout(2600);
 const held=await cp();assert.ok(held.climb&&held.position[1]>5.4&&held.position[1]<8.3);
 await page.waitForTimeout(2400);assert.ok(Math.abs((await cp()).position[1]-held.position[1])<.04);
 console.log('PASS real mobile ladder entry, ascent, stable idle grip and midair checkpoint');
 await hold('Climb down',()=>page.waitForFunction(({key,y})=>JSON.parse(localStorage.getItem(key)).position[1]<y-1.15,{key:cpKey,y:held.position[1]}));
 await page.waitForTimeout(2400);
 const descending=await cp();assert.ok(descending.position[1]<held.position[1]-1.05);
 // If descent reached ground, climb again to a genuine suspended checkpoint.
 if(!descending.climb)await hold('Climb up',()=>reach(4.2,7.5));
 await page.waitForTimeout(2300);const suspended=await cp();assert.equal(suspended.climb,true);
 await page.reload({waitUntil:'domcontentloaded'});await hud.filter({hasText:'Ladder'}).waitFor({state:'visible'});
 assert.ok(Math.abs((await cp()).position[1]-suspended.position[1])<.1);assert.equal((await cp()).climb,true);
 console.log('PASS deliberate descent and reload on an existing ladder');
 await page.setViewportSize({width:320,height:640});
 const bounds=await page.locator('.ugn-touch-actions').evaluate(e=>({rect:e.getBoundingClientRect().toJSON(),width:e.clientWidth,scroll:e.scrollWidth}));
 assert.ok(bounds.rect.right<=322&&bounds.rect.left>=0&&bounds.scroll<=bounds.width+2);
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/climb.png',timeout:90000});
 await page.setViewportSize({width:390,height:844});
 await hold('Climb up',async()=>{await reach(8.11,8.19);await page.waitForTimeout(2800);assert.ok((await cp()).position[1]<8.19)});
 await walk(.86,.5,()=>btn('Jump').waitFor());
 await page.waitForFunction(k=>{const v=JSON.parse(localStorage.getItem(k));return !v.climb&&v.position[0]>.45&&Math.abs(v.position[1]-8.12)<.15},cpKey);
 await page.getByRole('meter',{name:'Health'}).waitFor();
 assert.equal(await page.getByRole('meter',{name:'Health'}).getAttribute('aria-valuenow'),'20');
 console.log('PASS top-of-ladder cap and safe joystick dismount onto stone landing');
 await walk(.86,.5,()=>hud.filter({hasText:'Scaffolding'}).waitFor({state:'visible'}));
 await hold('Climb up',()=>reach(10.5,12.2));
 await page.waitForTimeout(2500);const scaffold=await cp();assert.ok(scaffold.climb&&scaffold.position[1]>10.4);
 assert.equal((await stock()).Scaffolding,4);assert.equal((await stock()).Ladder,3);
 assert.deepEqual(errors,[]);console.log('PASS original open-frame scaffold ascent, untouched stock and no WebGL or page errors');
}finally{await browser.close();await server.close()}
