// Production-preview mobile smoke test. Requires playwright-core + Chromium.
// node scripts/verify-tidecast.mjs /path/to/chromium
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
 try{
  const {port}=server.httpServer.address();
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(90000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   if(localStorage.getItem('tidecast-fixture'))return;
   localStorage.setItem('tidecast-fixture','yes');
   localStorage.setItem('ugncraft-graphics','0');
   const put=(k,v)=>localStorage.setItem('ugncraft-'+k+':42:world:abcdefgh',JSON.stringify(v));
   put('survival-stock',[['Fishing Rod',1],['Bread',5]]);
   put('survival-bar',{active:0,slots:['Fishing Rod','Bread',...Array(7).fill(null)]});
   put('vitals',{health:20,hunger:20});
   // Enclosed pool above generated terrain; known unobstructed cast.
   const edits=[];
   for(let x=-3;x<=3;x++)for(let z=4;z<=12;z++){
    edits.push([[x,42,z].join(','),'Stone']);
    edits.push([[x,43,z].join(','),Math.abs(x)<=1&&z>=6&&z<=8?'Water':'Stone']);
   }
   localStorage.setItem('ugncraft-world-v5:42:world:abcdefgh',JSON.stringify(edits));
   localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:abcdefgh',JSON.stringify({position:[0,45.12,10],yaw:0,pitch:-Math.atan2(1.62,3),day:.23}));
  });
  await page.goto('http://127.0.0.1:'+port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1',{waitUntil:'domcontentloaded'});
  const btn=label=>page.getByRole('button',{name:label,exact:true});
  const cue=page.locator('#ugn-tidecast strong'),panel=page.locator('#ugn-tidecast');
  const cdp=await page.context().newCDPSession(page);
  const send=(type,points=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  const stock=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh'))));
  const journal=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-tidecast-v1:42:world:abcdefgh')));
  const sum=s=>(s['River Trout']||0)+(s.Silverfin||0);
  await btn('Cast').waitFor();
  const target=page.locator('#ugn-target[data-focus=water]');
  await target.waitFor({state:'visible'});
  assert.match(await target.innerText(),/Open pool.*Both species equally likely/s);
  await page.setViewportSize({width:320,height:640});
  const bounds=await target.evaluate(e=>({rect:e.getBoundingClientRect().toJSON(),width:e.clientWidth,scroll:e.scrollWidth}));
  assert.ok(bounds.rect.left>=0&&bounds.rect.right<=322&&bounds.scroll<=bounds.width+2);
  await page.setViewportSize({width:390,height:844});
  const box=await btn('Cast').boundingBox();
  await send('touchStart',[{id:1,x:box.x+20,y:box.y+20}]);
  await panel.waitFor({state:'visible'});await page.locator('#ugn-target').waitFor({state:'hidden'});
  assert.match(await panel.innerText(),/Both species equally likely/);
  await page.waitForTimeout(1300);await send('touchEnd');
  await btn('Reel').waitFor();assert.equal(sum(await stock()),0);
  await page.locator('#ugn-tidecast[data-bite=true]').waitFor();
  console.log('Bite cue:',await cue.textContent());
  await btn('Reel').tap();await panel.waitFor({state:'hidden'});
  assert.equal(sum(await stock()),1);assert.equal((await journal()).waters['Open pool'],1);
  console.log('PASS live water survey, 320px HUD, held Cast, no overlapping target HUD, bite, single catch and open-pool record');
  await btn('Cast').tap();await panel.waitFor({state:'visible'});
  await page.locator('#hotbar .ugn-slot').nth(1).tap();await panel.waitFor({state:'hidden'});
  assert.equal(sum(await stock()),1);
  await page.locator('#hotbar .ugn-slot').nth(0).tap();await btn('Cast').tap();
  await panel.waitFor({state:'visible'});await btn('Reel').tap();await panel.waitFor({state:'hidden'});
  assert.equal(sum(await stock()),1);
  console.log('PASS select another item and early reel cancel without reward');
  await page.reload({waitUntil:'domcontentloaded'});await btn('Cast').waitFor();
  assert.equal(sum(await stock()),1);assert.equal((await journal()).best,1);
  await page.getByRole('button',{name:'Open game menu'}).tap();
  await page.locator('#ugn-catch-journal summary').tap();
  assert.match(await page.locator('#ugn-catch-journal').innerText(),/1 caught/);
  assert.deepEqual(errors,[]);console.log('PASS reload and catch journal with no page errors');
 }finally{await server.close()}
}finally{await browser.close()}
