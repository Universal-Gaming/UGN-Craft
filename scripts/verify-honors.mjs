// Production preview mobile smoke. Run after npm run build.
// node scripts/verify-honors.mjs /path/to/chromium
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
   if(localStorage.getItem('honors-fixture'))return;
   localStorage.setItem('honors-fixture','yes');
   const put=(key,value)=>localStorage.setItem('ugncraft-'+key+':42:world:abcdefgh',JSON.stringify(value));
   put('survival-stock',[['Iron Pickaxe',1],['Iron Ingot',1],['River Trout',1],['Coal',1],['Furnace',1]]);
   put('survival-bar',{active:0,slots:['Iron Pickaxe',...Array(8).fill(null)]});
   localStorage.setItem('ugncraft-survival-stock:42:world:abcdefgh:wear',JSON.stringify([['Iron Pickaxe',140]]));
   put('honors-v1',{crafts:['Oak Planks','Stick','Torch','Bread','Chest','Iron Pickaxe','Furnace','Iron Ingot'],repairs:2,cooked:2,metal:6});
   put('tidecast-v1',{fish:{'River Trout':5,Silverfin:1},waters:{},best:1});
   put('sightings-v1',['Cow','Chicken','Pig','Sheep']);
   put('atlas-v1',{found:['Plains','Forest']});
   put('vitals',{health:20,hunger:20});
  });
  const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1';
  await page.goto(url,{waitUntil:'domcontentloaded'});
  const ledger=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-honors-v1:42:world:abcdefgh')));
  const stock=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh'))));
  const honors=page.locator('#ugn-honors'),wardrobe=page.locator('#ugn-wardrobe'),inv=page.locator('#ugn-inventory');
  const button=n=>inv.getByRole('button',{name:n,exact:true});
  const color=n=>wardrobe.locator('button').filter({hasText:n});
  const card=n=>honors.locator('section').filter({hasText:n});
  async function openMenu(){
   await page.getByRole('button',{name:'Open game menu'}).tap();
   for(const panel of [honors,wardrobe])if(!await panel.getAttribute('open')&&await panel.getAttribute('open')===null)await panel.locator('summary').tap();
  }
  await openMenu();
  assert.match(await card('Tidekeeper').innerText(),/Tidekeeper · 2\/3/);
  assert.match(await card('Artificer').innerText(),/Artificer · 2\/3/);
  assert.equal(await color('Abyssal').isEnabled(),false);assert.equal(await color('Foundry').isEnabled(),false);
  console.log('PASS honors derive past catches/sightings and keep incomplete cosmetics locked');
  await page.getByRole('button',{name:'Resume game'}).tap();
  await page.getByRole('button',{name:'Open inventory',exact:true}).tap();
  await button('Gear').tap();
  await button('Repair Iron Pickaxe with one Iron Ingot').tap();
  assert.equal((await ledger()).repairs,3);assert.equal((await stock())['Iron Ingot']||0,0);
  await button('Smelting').tap();
  await inv.locator('input').fill('Grilled River Trout');
  await inv.locator('.ugn-item').filter({hasText:'Grilled River Trout'}).tap();
  assert.equal((await ledger()).cooked,3);
  assert.equal((await stock())['River Trout']||0,0);assert.equal((await stock())['Coal']||0,0);assert.equal((await stock())['Cooked Salmon'],1);
  await button('Close ✕').tap();
  await openMenu();
  assert.match(await card('Artificer').innerText(),/Artificer · 3\/3/);
  assert.match(await card('Tidekeeper').innerText(),/Tidekeeper · 3\/3/);
  assert.equal(await color('Abyssal').isEnabled(),true);assert.equal(await color('Foundry').isEnabled(),true);
  assert.equal(await color('Solstice').isEnabled(),false);
  await color('Foundry').tap();assert.equal(await color('Foundry').getAttribute('aria-pressed'),'true');
  console.log('PASS real consumed repair/smelting materials unlock the correct colors');
  await page.reload({waitUntil:'domcontentloaded'});await openMenu();
  assert.equal((await ledger()).repairs,3);assert.equal((await ledger()).cooked,3);
  assert.equal(await color('Foundry').getAttribute('aria-pressed'),'true');
  assert.deepEqual(errors,[]);console.log('PASS honors and equipped reward persist on reload, zero page errors');
 }finally{await server.close()}
}finally{await browser.close()}
