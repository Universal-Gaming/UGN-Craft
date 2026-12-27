// Production preview mobile smoke. Run after npm run build.
// node scripts/verify-gear.mjs /path/to/chromium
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
   if(localStorage.getItem('gear-fixture'))return;
   localStorage.setItem('gear-fixture','yes');
   const put=(key,value)=>localStorage.setItem('ugncraft-'+key+':42:world:abcdefgh',JSON.stringify(value));
   put('survival-stock',[['Iron Pickaxe',2],['Iron Ingot',1],['Iron Helmet',1],['Diamond Helmet',1],['Iron Boots',1]]);
   put('survival-bar',{active:0,slots:['Iron Pickaxe',...Array(8).fill(null)]});
   localStorage.setItem('ugncraft-survival-stock:42:world:abcdefgh:wear',JSON.stringify([['Iron Pickaxe',210]]));
   localStorage.setItem('ugncraft-survival-stock:42:world:abcdefgh:armor',JSON.stringify({Helmet:'Iron Helmet',Chestplate:'Iron Chestplate'}));
   put('vitals',{health:20,hunger:20});
  });
  const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1';
  await page.goto(url,{waitUntil:'domcontentloaded'});
  const stock=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh'))));
  const wear=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh:wear'))));
  const armor=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh:armor')));
  const inv=page.locator('#ugn-inventory');
  const btn=n=>inv.getByRole('button',{name:n,exact:true});
  async function openGear(){await page.getByRole('button',{name:'Open inventory',exact:true}).tap();await btn('Gear').tap();await inv.locator('.ugn-gear-summary').waitFor()}
  await openGear();
  assert.deepEqual(await armor(),{Helmet:'Iron Helmet'});
  await btn('Equip Diamond Helmet').tap();assert.equal((await armor()).Helmet,'Diamond Helmet');
  await btn('Equip Iron Boots').tap();assert.equal((await armor()).Boots,'Iron Boots');
  assert.match(await inv.locator('.ugn-gear-summary').innerText(),/Protection 16%/);
  await inv.locator('.ugn-gear-slot').filter({hasText:'Boots'}).getByRole('button',{name:'Unequip'}).tap();
  assert.equal((await armor()).Boots,undefined);
  console.log('PASS direct armor swap, unequip, protection and stale ownership validation');
  const repair=()=>btn('Repair Iron Pickaxe with one Iron Ingot');
  await repair().tap();assert.equal((await stock())['Iron Pickaxe'],2);
  assert.equal((await stock())['Iron Ingot']||0,0);assert.equal((await wear())['Iron Pickaxe'],110);
  assert.equal(await repair().isEnabled(),false);
  assert.match(await inv.locator('.ugn-gear-status').innerText(),/restored 100 uses/);
  await btn('Select Iron Pickaxe for hotbar').tap();
  await btn('Close ✕').tap();
  assert.match(await page.locator('#hotbar .ugn-slot').first().getAttribute('title'),/56% condition/);
  console.log('PASS exactly one repair resource spent, no repair without materials, updated hotbar condition');
  await page.reload({waitUntil:'domcontentloaded'});await openGear();
  assert.equal((await armor()).Helmet,'Diamond Helmet');
  assert.equal((await wear())['Iron Pickaxe'],110);
  assert.equal(await repair().isEnabled(),false);
  assert.deepEqual(errors,[]);console.log('PASS armor, wear and repaired inventory survive reload');
 }finally{await server.close()}
}finally{await browser.close()}
