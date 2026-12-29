// Test production mobile UI and actual joystick movement. Fixture only supplies
// a flat stretch of ground and two already saved personal waypoints.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 const key='ugncraft-atlas-v1:42:world:abcdefgh',cp='ugncraft-checkpoint-v1:42:survival:world:abcdefgh';
 const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const route=async()=> (await saved()).circuit;
 const btn=name=>page.getByRole('button',{name,exact:true});
 await page.addInitScript(()=>{
  if(localStorage.getItem('circuit-fixture'))return;localStorage.setItem('circuit-fixture','1');
  localStorage.setItem('ugncraft-graphics','0');
  const put=(k,v)=>localStorage.setItem('ugncraft-'+k+':42:world:abcdefgh',JSON.stringify(v));
  put('atlas-v1',{seen:['0,1','0,0','0,-1','0,-2'],pins:[{name:'Harbor',x:0,y:45,z:0},{name:'Lookout',x:0,y:45,z:-12},{name:'Unknown altitude',x:30,z:30}],target:null,found:['Plains']});
  put('bed',[10,45.5,10]);
  put('vitals',{health:20,hunger:20});put('mobs-v1',{serial:0,mobs:[],clears:[],rest:{}});
  const edits=[];
  for(let x=-4;x<=4;x++)for(let z=-16;z<=14;z++)for(let y=43;y<=55;y++)edits.push([[x,y,z].join(','),y===43?'Stone':null]);
  put('world-v5',edits);
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:abcdefgh',JSON.stringify({position:[0,45.12,10],yaw:0,pitch:-.3,day:.23}));
 });
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&world_size=256&touch=1';
 await page.goto(url,{waitUntil:'domcontentloaded'});
 const panel=page.locator('[data-circuit]'),list=panel.locator('ol'),select=panel.getByRole('combobox',{name:'Saved waypoint for circuit'});
 async function open(){
  await btn('Open game menu').tap();await btn('Expedition atlas').tap();if(!await panel.evaluate(e=>e.open))await panel.locator('summary').tap();await panel.locator('[data-circuit-status]').waitFor({state:'visible'});
 }
 async function close(){await page.locator('#ugn-atlas [data-back]').tap();await btn('Resume game').tap()}
 await open();
 assert.equal(await select.locator('option').count(),2);
 await btn('Add camp').tap();assert.deepEqual((await route()).stops,[{name:'Registered camp',x:10,y:46,z:10}]);
 await btn('Remove Registered camp from circuit').tap();assert.equal((await route()).stops.length,0);
 await btn('Add here').tap();assert.equal((await route()).stops.length,1);assert.ok(await btn('Start circuit').isDisabled());
 await select.selectOption({label:'Lookout · X 0 Y 45 Z -12'});await btn('Add waypoint').tap();
 await select.selectOption({label:'Harbor · X 0 Y 45 Z 0'});await btn('Add waypoint').tap();
 await btn('Reverse route').tap();
 assert.deepEqual((await route()).stops.map(p=>p.name),['Harbor','Lookout','Here 0, 10']);
 await btn('Optimize route').tap();
 assert.deepEqual((await route()).stops.map(p=>p.name),['Here 0, 10','Harbor','Lookout']);
 await btn('Find target').waitFor();
 await page.setViewportSize({width:320,height:640});
 const bounds=await panel.evaluate(e=>({width:e.clientWidth,scroll:e.scrollWidth,rect:e.getBoundingClientRect().toJSON()}));
 assert.ok(bounds.rect.left>=0&&bounds.rect.right<=322&&bounds.scroll<=bounds.width+2);
 if(process.env.UGN_UI_SHOTS)await panel.screenshot({path:process.env.UGN_UI_SHOTS+'/circuit-planner.png',timeout:90000});
 await page.setViewportSize({width:390,height:844});
 console.log('PASS real mobile itinerary creation, height filter, reverse, exact optimization and narrow layout');
 await btn('Start circuit').tap();assert.equal((await route()).mode,'active');assert.equal((await route()).index,0);
 await btn('Pause circuit').tap();assert.equal((await route()).mode,'paused');
 await btn('Resume circuit').tap();assert.equal((await route()).mode,'active');assert.equal((await route()).index,0);
 await close();
 await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).circuit.index===1,key);
 await page.locator('#ugn-route').filter({hasText:/Circuit 2\/3 · Harbor/}).waitFor({state:'visible'});
 console.log('PASS pause/resume and first arrival only after returning to gameplay');
 const cdp=await page.context().newCDPSession(page),pad=page.locator('.ugn-touch-pad');
 async function goToIndex(i){
  const b=await pad.boundingBox();
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:b.x+b.width/2,y:b.y+b.height*.19}]});
  try{await page.waitForFunction(({key,i})=>JSON.parse(localStorage.getItem(key)).circuit.index>=i,{key,i})}
  finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 }
 await goToIndex(2);
 assert.equal((await route()).mode,'active');await page.locator('#ugn-route').filter({hasText:/Circuit 3\/3 · Lookout/}).waitFor();
 await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).position[2]<4,cp);
 console.log('PASS actual joystick travel advances only the next stop');
 await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('#ugn-route').filter({hasText:/Circuit 3\/3 · Lookout/}).waitFor();
 assert.equal((await route()).index,2);assert.equal((await route()).completed,0);
 await goToIndex(3);assert.equal((await route()).completed,1);assert.equal((await route()).mode,'complete');
 console.log('PASS reload restores next stop; real travel completes the circuit once');
 await open();
 assert.match(await panel.locator('[data-circuit-status]').innerText(),/Circuit complete.*1 completed/);
 assert.equal(await list.locator('[data-state=visited]').count(),3);
 assert.ok(await btn('Run again').isEnabled());assert.equal((await saved()).pins.length,3);
 assert.deepEqual(errors,[]);console.log('PASS complete journal, untouched personal pins and no browser errors');
}finally{await browser.close();await server.close()}
