// Mobile survival smoke: node scripts/verify-commissions.mjs /path/to/chromium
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
   if(localStorage.getItem('commissions-fixture'))return;
   localStorage.setItem('commissions-fixture','yes');
   const put=(key,value)=>localStorage.setItem('ugncraft-'+key+':42:world:abcdefgh',JSON.stringify(value));
   put('survival-stock',[['Stick',2],['Coal',2],['Copper Ingot',4],['Glass',2]]);
   put('survival-bar',{active:0,slots:Array(9).fill(null)});
   put('vitals',{health:20,hunger:20});
   put('commissions-v1',{active:null,counts:[],finished:{forge:1,waters:1},last:'waters',track:false});
  });
  const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1';
  await page.goto(url,{waitUntil:'domcontentloaded'});
  const ledger=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-commissions-v1:42:world:abcdefgh')));
  const stock=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh'))));
  const panel=page.locator('#ugn-commissions'),wardrobe=page.locator('#ugn-wardrobe'),inv=page.locator('#ugn-inventory');
  const color=n=>wardrobe.locator('button').filter({hasText:n});
  const btn=n=>inv.getByRole('button',{name:n,exact:true});
  async function openMenu(){
   await page.getByRole('button',{name:'Open game menu'}).tap();
   if(await panel.getAttribute('open')===null)await panel.locator('summary').tap();
  }
  const resume=()=>page.getByRole('button',{name:'Resume game'}).tap();
  async function craft(output,cost){
   await page.getByRole('button',{name:'Open inventory',exact:true}).tap();
   await btn('Crafting').tap();
   await inv.locator('input').fill(output);
   let recipe=inv.locator('.ugn-item').filter({has:page.getByText(output+' ×'+(output==='Torch'?4:1),{exact:true})});
   if(cost)recipe=recipe.filter({hasText:cost});
   await recipe.tap();
   await btn('Close ✕').tap();
  }
  await openMenu();
  if(await wardrobe.getAttribute('open')===null)await wardrobe.locator('summary').tap();
  assert.equal(await color('Dispatch').isEnabled(),false);
  await panel.getByRole('button',{name:'Accept Lanternwright'}).tap();
  assert.equal((await ledger()).active,'lights');
  assert.deepEqual((await ledger()).counts,[0,0]);
  assert.equal((await ledger()).track,true);
  await panel.getByRole('button',{name:'Hide commission from HUD'}).tap();
  assert.equal((await ledger()).track,false);
  await panel.getByRole('button',{name:'Track commission on HUD'}).tap();
  await resume();
  await craft('Torch','Coal');
  assert.deepEqual((await ledger()).counts,[4,0]);assert.equal((await stock()).Torch,4);
  console.log('PASS real touch crafting increments accepted goal only and spends ingredients');
  await page.reload({waitUntil:'domcontentloaded'});await openMenu();
  assert.deepEqual((await ledger()).counts,[4,0]);assert.equal((await ledger()).track,true);
  await resume();
  await craft('Torch','Coal');
  await craft('Lantern','Copper Ingot');
  await craft('Lantern','Copper Ingot');
  assert.equal((await ledger()).active,null);assert.equal((await ledger()).finished.lights,1);
  const contents=await stock();assert.equal(contents.Lantern,2);assert.equal(contents.Torch,6);
  assert.equal(contents.Coal||0,0);assert.equal(contents['Copper Ingot']||0,0);
  await openMenu();
  assert.match(await panel.locator('[data-commission-stats]').innerText(),/3 stamps · 3\/5/);
  if(await wardrobe.getAttribute('open')===null)await wardrobe.locator('summary').tap();
  assert.equal(await color('Dispatch').isEnabled(),true);
  assert.equal(await color('Starlancer').isEnabled(),false);
  await color('Dispatch').tap();assert.equal(await color('Dispatch').getAttribute('aria-pressed'),'true');
  console.log('PASS reload preserves partial progress; successful completion records exactly one stamp and unlocks earned color');
  await panel.getByRole('button',{name:'Accept Lanternwright'}).tap();
  assert.deepEqual((await ledger()).counts,[0,0]);
  await panel.getByRole('button',{name:'Abandon commission'}).tap();
  await panel.getByRole('button',{name:'Keep commission'}).tap();
  assert.equal((await ledger()).active,'lights');
  await panel.getByRole('button',{name:'Abandon commission'}).tap();
  await panel.getByRole('button',{name:'Confirm abandon'}).tap();
  assert.equal((await ledger()).active,null);assert.equal((await ledger()).finished.lights,1);
  await page.reload({waitUntil:'domcontentloaded'});await openMenu();
  if(await wardrobe.getAttribute('open')===null)await wardrobe.locator('summary').tap();
  assert.equal(await color('Dispatch').getAttribute('aria-pressed'),'true');assert.deepEqual(errors,[]);
  console.log('PASS repeatable commissions start empty; abandon confirmation preserves stamps; cosmetic survives reload');
 }finally{await server.close()}
}finally{await browser.close()}
