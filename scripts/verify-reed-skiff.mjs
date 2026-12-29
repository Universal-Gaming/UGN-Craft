// Production mobile regression: a legitimate recipe, held launch, fishing
// while aboard, real joystick travel, checkpoint reload, docking and stock.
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
 const checkpoint=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),cpKey);
 const btn=name=>page.getByRole('button',{name,exact:true});
 const checkpointOnly=process.env.UGN_SKIFF_RELOAD_ONLY==='1';
 await page.addInitScript(checkpointOnly=>{
  if(localStorage.getItem('skiff-fixture'))return;
  localStorage.setItem('skiff-fixture','1');localStorage.setItem('ugncraft-graphics','0');
  const put=(k,v)=>localStorage.setItem('ugncraft-'+k+':42:world:abcdefgh',JSON.stringify(v));
  put('survival-stock',checkpointOnly?[['Reed Skiff',1],['Fishing Rod',1]]:[['Oak Planks',6],['Stick',2],['String',1],['Fishing Rod',1]]);
  put('survival-bar',{active:0,slots:[checkpointOnly?'Reed Skiff':null,'Fishing Rod',...Array(7).fill(null)]});
  put('vitals',{health:20,hunger:20});put('mobs-v1',{serial:0,mobs:[],clears:[],rest:{}});
  const edits=[];
  for(let x=-5;x<=5;x++)for(let z=-2;z<=13;z++)for(let y=42;y<=55;y++){
   const pool=Math.abs(x)<=4&&z>=-1&&z<=9;
   const name=y===42?'Stone':y===43?(pool?'Water':'Stone'):null;
   edits.push([[x,y,z].join(','),name]);
  }
  put('world-v5',edits);
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:abcdefgh',JSON.stringify({position:checkpointOnly?[0,44.67,7]:[0,45.12,10],yaw:0,pitch:-Math.atan2(1.70,3),day:.23,...(checkpointOnly?{skiff:true}:{})}));
 },checkpointOnly);
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1';
 await page.goto(url,{waitUntil:'domcontentloaded'});
 if(checkpointOnly){
  await page.locator('#ugn-skiff-hud').waitFor({state:'visible'});
  assert.doesNotMatch(await page.locator('.ugn-effects').innerText(),/Air /);
  assert.equal((await checkpoint()).skiff,true);
  assert.deepEqual(errors,[]);console.log('PASS restored afloat first frame begins with full air and no browser errors');
 }else{
 await btn('Open inventory').tap();await btn('Crafting').tap();await page.locator('#ugn-search').fill('Reed Skiff');await btn('Ready now').tap();
 assert.equal(await page.locator('#ugn-grid .ugn-item').count(),1);
 const recipe=page.locator('#ugn-grid .ugn-item').filter({hasText:'Reed Skiff ×1'});assert.match(await recipe.innerText(),/Oak Planks 6\/6/);await recipe.tap();
 await page.getByText('Made 1 × Reed Skiff',{exact:true}).waitFor();
 assert.deepEqual(await stock(),{'Oak Planks':0,Stick:0,String:0,'Fishing Rod':1,'Reed Skiff':1});await page.locator('#ugn-close').tap();
 console.log('PASS real inventory crafting consumes exactly six matching planks, two sticks, one string');
 const panel=page.locator('#ugn-skiff-hud'),cdp=await page.context().newCDPSession(page);
 const start=(x,y)=>cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
 const end=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const launch=btn('Launch');await launch.waitFor();await page.locator('#ugn-target').getByText('Water',{exact:true}).waitFor();
 let b=await launch.boundingBox();await start(b.x+b.width/2,b.y+b.height/2);
 await panel.waitFor({state:'visible'});await page.waitForTimeout(1300);await end();
 await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).skiff===true,cpKey);
 assert.equal((await stock())['Reed Skiff'],1);
 const initial=await checkpoint();assert.ok(Math.abs(initial.position[2]-7)<=1);
 console.log('PASS real touch launch once, afloat eye/checkpoint, no item consumption');
 await btn('Slot 2: Fishing Rod').tap();await btn('Cast').waitFor();
 await page.locator('#ugn-target[data-focus=water]').waitFor();
 await btn('Cast').tap();await page.locator('#ugn-tidecast[data-bite=true]').waitFor();await btn('Reel').tap();
 await page.waitForFunction(k=>{const s=Object.fromEntries(JSON.parse(localStorage.getItem(k)));return (s['River Trout']||0)+(s.Silverfin||0)===1},stockKey);
 assert.equal((await stock())['Reed Skiff'],1);assert.ok(await panel.isVisible());
 console.log('PASS real Tidecast catch from aboard the skiff');
 const pad=page.locator('.ugn-touch-pad');b=await pad.boundingBox();
 await start(b.x+b.width/2,b.y+b.height*.19);
 await page.waitForFunction(({key,z})=>JSON.parse(localStorage.getItem(key)).position[2]<z-1.5,{key:cpKey,z:initial.position[2]});
 await end();await page.waitForFunction(()=>document.querySelector('#ugn-skiff-hud span')?.textContent.includes('0 b/s'));
 const travelled=await checkpoint();assert.ok(travelled.skiff&&travelled.position[2]<initial.position[2]-1.5);
 console.log('PASS real joystick rowing, braking and saved afloat travel');
 await page.reload({waitUntil:'domcontentloaded'});await panel.waitFor({state:'visible'});
 assert.doesNotMatch(await page.locator('.ugn-effects').innerText(),/Air /);
 assert.equal((await stock())['Reed Skiff'],1);assert.equal((await checkpoint()).skiff,true);
 assert.ok(Math.abs((await checkpoint()).position[2]-travelled.position[2])<1);
 console.log('PASS reload resumes an owned skiff in valid water');
 await page.setViewportSize({width:320,height:640});
 const layout=await panel.evaluate(e=>({rect:e.getBoundingClientRect().toJSON(),width:e.clientWidth,scroll:e.scrollWidth}));
 assert.ok(layout.rect.left>=0&&layout.rect.right<=322&&layout.scroll<=layout.width+2);
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/skiff.png',timeout:90000});
 await page.setViewportSize({width:390,height:844});
 b=await pad.boundingBox();await start(b.x+b.width/2,b.y+b.height*.85);
 await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).position[2]>8.1,cpKey);
 await end();await btn('Pack skiff').tap();
 await page.getByText('Docked · Skiff packed',{exact:true}).waitFor();
 await panel.waitFor({state:'hidden'});
 await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).skiff===undefined&&JSON.parse(localStorage.getItem(k)).position[2]>=10,cpKey);
 assert.equal((await stock())['Reed Skiff'],1);assert.equal((await stock())['Fishing Rod'],1);
 assert.deepEqual(errors,[]);console.log('PASS mobile docking onto shore, normal checkpoint, narrow HUD and no browser errors');
 }
}finally{await browser.close();await server.close()}
