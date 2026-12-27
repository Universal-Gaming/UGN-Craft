// Run after npm run build. Requires playwright-core and a Chromium executable.
// node scripts/verify-touch-use.mjs /path/to/chromium
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';

const browser=await chromium.launch({executablePath:process.argv[2],headless:true});
try{
 const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
 try{
  const {port}=server.httpServer.address();
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(90000);
  const cdp=await page.context().newCDPSession(page);
  const send=(type,points=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  async function hold(label,ms){
   const b=page.getByRole('button',{name:label,exact:true});
   await b.waitFor();
   const box=await b.boundingBox();
   await send('touchStart',[{id:1,x:box.x+12,y:box.y+12}]);
   await page.waitForTimeout(ms);
   await send('touchEnd');
   await page.waitForTimeout(400);
  }
  await page.addInitScript(()=>{
   if(localStorage.getItem('fixture'))return;
   localStorage.setItem('fixture','yes');
   const put=(k,v)=>localStorage.setItem('ugncraft-'+k+':42:world:abcdefgh',JSON.stringify(v));
   put('survival-stock',[['Bread',5],['Iron Helmet',1],['Water Bottle',3],['Bow',1],['Arrow',5]]);
   put('survival-bar',{active:0,slots:['Bread','Iron Helmet','Water Bottle','Bow',...Array(5).fill(null)]});
   put('vitals',{health:20,hunger:2});
  });
  await page.goto('http://127.0.0.1:'+port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&world_preset=living&touch=1',{waitUntil:'domcontentloaded'});
  const stock=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh'))));
  console.log('Initial stock',await stock());assert.equal((await stock()).Bread,5);
  await hold('Eat',1500);
  const n=(await stock()).Bread||0;console.log('Bread remaining after one 1.5s hold:',n);assert.equal(n,4);
  await page.locator('#hotbar .ugn-slot').nth(1).tap();await hold('Equip',1300);
  const armor=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh:armor')));
  assert.equal((await armor()).Helmet,'Iron Helmet');console.log('PASS helmet remains equipped');
  await page.locator('#hotbar .ugn-slot').nth(2).tap();await hold('Drink',1300);
  assert.equal((await stock())['Water Bottle'],2);assert.equal((await stock())['Glass Bottle'],1);
  await page.locator('#hotbar .ugn-slot').nth(3).tap();await hold('Shoot',2200);
  assert.ok((await stock()).Arrow<4,'Holding Shoot should fire at least two arrows');
  await page.reload({waitUntil:'domcontentloaded'});await page.locator('#ugn-border-status').waitFor();
  assert.equal((await stock()).Bread,4);assert.equal((await armor()).Helmet,'Iron Helmet');
  assert.deepEqual(errors,[]);console.log('PASS touch holds, single-use meals, drink, armor, reload');
 }finally{await server.close()}
}finally{await browser.close()}
