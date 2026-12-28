// Production preview touch test. Run after npm run build.
// node scripts/verify-atlas.mjs /path/to/chromium
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(90000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   if(localStorage.getItem('atlas-fixture'))return;
   localStorage.setItem('atlas-fixture','yes');
   localStorage.setItem('ugncraft-atlas-v1:42:world:abcdefgh',JSON.stringify({seen:['0,1','-1,1','0,2'],pins:[{name:'Old campsite',x:23,y:18,z:-17}],target:{name:'Old campsite',x:23,y:18,z:-17},found:['Plains']}));
  });
  const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&world_size=256&touch=1';
  await page.goto(url,{waitUntil:'domcontentloaded'});
  const atlas=page.locator('#ugn-atlas'),canvas=atlas.locator('canvas'),center=()=>atlas.locator('[data-map-center]').innerText();
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-atlas-v1:42:world:abcdefgh')));
  const btn=n=>atlas.getByRole('button',{name:n,exact:true});
  async function open(){
   await page.getByRole('button',{name:'Open game menu'}).tap();
   await page.getByRole('button',{name:'Expedition atlas',exact:true}).tap();
   await canvas.waitFor();
  }
  await page.locator('.ugn-wayfinder[aria-label*="tracked destination"]').waitFor();
  await open();const start=await center(),old=(await saved()).target;
  const cdp=await page.context().newCDPSession(page);
  const box=await canvas.boundingBox(),x=box.x+box.width*.6,y=box.y+box.height*.45;
  const touch=async(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  await touch('touchStart',[{x,y,id:1}]);await touch('touchMove',[{x:x-72,y:y+22,id:1}]);await touch('touchEnd',[]);
  assert.notEqual(await center(),start);assert.deepEqual((await saved()).target,old);
  const dragged=await center();
  await btn('Zoom out').tap();await btn('Zoom out').tap();await btn('Zoom out').tap();
  assert.equal(await btn('Zoom out').isEnabled(),false);assert.equal(await center(),dragged);
  // A canceled or multi-touch gesture must not change our active destination.
  const b=await canvas.boundingBox(),a=b.x+b.width*.5,k=b.y+b.height*.5;
  await touch('touchStart',[{x:a,y:k,id:1}]);await touch('touchStart',[{x:a,y:k,id:1},{x:a+35,y:k+22,id:2}]);await touch('touchEnd',[]);
  assert.deepEqual((await saved()).target,old);
  // A deliberate spread zooms at its midpoint and must preserve the target.
  await touch('touchStart',[{x:a-20,y:k,id:1}]);
  await touch('touchStart',[{x:a-20,y:k,id:1},{x:a+20,y:k,id:2}]);
  await touch('touchMove',[{x:a-55,y:k,id:1},{x:a+55,y:k,id:2}]);
  await touch('touchEnd',[]);
  await page.waitForFunction(()=>!document.querySelector('[data-out]').disabled);
  assert.deepEqual((await saved()).target,old);
  while(await btn('Zoom out').isEnabled())await btn('Zoom out').tap();
  console.log('PASS real touch pan and anchored pinch zoom preserve active waypoint; compass tracks destination');
  await btn('My location').tap();assert.equal(await center(),start);
  await btn('Find target').tap();assert.equal(await center(),'Map center · X 23 Z -17');
  await btn('Zoom in').tap();await btn('Zoom in').tap();
  await canvas.tap({position:{x:Math.floor(b.width*.84),y:Math.floor(b.height*.7)}});
  const target=(await saved()).target;assert.equal(target.name,'Trail marker');
  assert.notDeepEqual(target,old);assert.ok(target.x>=-128&&target.x<128&&target.z>=-128&&target.z<128);
  await atlas.getByRole('textbox',{name:'Waypoint name'}).fill('North ridge');
  await btn('Save target').tap();
  const data=await saved();assert.equal(data.pins.length,2);assert.deepEqual(data.pins.find(p=>p.name==='North ridge'),{name:'North ridge',x:target.x,z:target.z});
  assert.equal(data.pins.find(p=>p.name==='Old campsite').y,18);
  console.log('PASS selecting a distant destination, naming it, and keeping existing saved waypoints');
  await btn('Back').tap();
  await page.getByRole('button',{name:'Resume game'}).tap();
  await page.reload({waitUntil:'domcontentloaded'});await open();
  assert.equal((await saved()).target.name,'North ridge');
  await btn('Find target').tap();assert.equal(await center(),'Map center · X '+target.x+' Z '+target.z);
  await canvas.focus();await page.keyboard.press(target.x>=0?'ArrowLeft':'ArrowRight');assert.notEqual(await center(),'Map center · X '+target.x+' Z '+target.z);
  await page.keyboard.press('Enter');assert.equal((await saved()).target.name,'Trail marker');
  assert.deepEqual(errors,[]);console.log('PASS reload persistence, keyboard navigation and zero page errors');
 }finally{await server.close()}
}finally{await browser.close()}
