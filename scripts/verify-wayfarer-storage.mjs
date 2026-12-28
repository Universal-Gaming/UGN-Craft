// Uses a private, fabricated named-world fixture, never production player saves.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const recoveryOnly=process.argv.includes('--recovery'),transferOnly=process.argv.includes('--transfers');
assert.ok(!(recoveryOnly&&transferOnly),'Choose at most one smoke-test phase');
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(recoveryOnly=>{
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(key,value){
   if(window.failStorageTransfer&&key==='ugncraft-survival-stock:42:world:abcdefgh')throw new DOMException('test quota','QuotaExceededError');
   return set.call(this,key,value);
  };
  if(localStorage.getItem('wayfarer-fixture'))return;
  localStorage.setItem('wayfarer-fixture','yes');
  const put=(name,data)=>localStorage.setItem('ugncraft-'+name+':42:world:abcdefgh',JSON.stringify(data));
  put('survival-stock',recoveryOnly?[['Bread',13],['Coal',5],['Oak Log',70],['Torch',8],['Legacy Relic',1]]:[['Bread',10],['Coal',5],['Oak Log',70]]);
  put('survival-bar',{active:0,slots:Array(9).fill(null)});
  put('vitals',{health:20,hunger:20});put('chests',[['0,43,7',recoveryOnly?[]:[['Bread',3],['Torch',8],['Legacy Relic',1]]]]);
  localStorage.setItem('ugncraft-chests:42:world:abcdefgh:looted',JSON.stringify(['0,43,7']));
  const edits=[];for(let x=-3;x<=3;x++)for(let z=4;z<=12;z++)edits.push([[x,42,z].join(','),'Stone']);
  edits.push(['0,43,7','Chest']);
  put('world-v5',edits);
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:abcdefgh',JSON.stringify({position:[0,44.12,10],yaw:0,pitch:-Math.atan2(1.12,3),day:.23}));
 },recoveryOnly);
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1';
 const stock=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42:world:abcdefgh'))));
 const chest=()=>page.evaluate(()=>Object.fromEntries(new Map(JSON.parse(localStorage.getItem('ugncraft-chests:42:world:abcdefgh'))).get('0,43,7')||[]));
 const terrain=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42:world:abcdefgh'))));
 const d=page.locator('#ugn-station.ugn-storage');
 const open=async()=>{await page.getByRole('button',{name:'Place',exact:true}).tap();await d.waitFor({state:'visible'})};
 const close=async()=>{await d.getByRole('button',{name:'Close',exact:true}).tap();await d.waitFor({state:'detached'})};
 const status=d.getByRole('status');
 await page.goto(url,{waitUntil:'domcontentloaded'});
 await open();
 console.log('Opened real in-game chest');
 if(!recoveryOnly){
 assert.deepEqual(await chest(),{Bread:3,Torch:8,'Legacy Relic':1});
 await d.getByRole('button',{name:'Deposit matching'}).tap();
 assert.equal((await stock()).Bread,undefined);assert.equal((await chest()).Bread,13);
 await d.getByText('Storage options',{exact:true}).tap();await d.getByRole('combobox',{name:'Sort'}).selectOption('quantity');
 assert.match(await d.locator('[data-items=backpack] [data-stack]').first().getAttribute('data-stack'),/Oak Log/);
 await d.getByRole('button',{name:'64',exact:true}).tap();
 await d.getByRole('button',{name:'Store 64 Oak Log',exact:true}).tap();
 assert.equal((await stock())['Oak Log'],6);assert.equal((await chest())['Oak Log'],64);
 await d.getByPlaceholder('Find a stack').fill('torch');
 assert.equal(await d.locator('[data-stack]').count(),1);
 await page.evaluate(()=>window.failStorageTransfer=true);
 const previousStock=await stock(),previousChest=await chest();await d.getByRole('button',{name:'Take 8 Torch'}).tap();
 assert.match(await status.innerText(),/nothing moved/i);assert.deepEqual(await stock(),previousStock);assert.deepEqual(await chest(),previousChest);
 await page.evaluate(()=>window.failStorageTransfer=false);await d.getByRole('button',{name:'Take 8 Torch'}).tap();
 assert.equal((await stock()).Torch,8);assert.equal((await chest()).Torch,undefined);
 await d.getByRole('button',{name:'Take all',exact:true}).tap();
 assert.deepEqual(await chest(),{});assert.equal((await stock()).Bread,13);assert.equal((await stock())['Oak Log'],70);assert.equal((await stock())['Legacy Relic'],1);
 console.log('PASS real touch storage: matching deposit, 64 transfer, sort/search, quota rollback, bulk withdrawal and unknown legacy stack preservation');
 }
 if(!transferOnly){
 if(!await d.locator('details').evaluate(el=>el.open))await d.getByText('Storage options',{exact:true}).tap();await d.getByPlaceholder('Find a stack').fill('Bread');
 await d.getByRole('button',{name:'8',exact:true}).tap();await d.getByRole('button',{name:'Store 8 Bread'}).tap();
 assert.equal((await chest()).Bread,8);
 for(const viewport of [{width:320,height:640},{width:640,height:280},{width:390,height:844}]){
  await page.setViewportSize(viewport);
  await page.waitForFunction(width=>innerWidth===width,viewport.width);
  const info=await d.evaluate(el=>({client:el.clientWidth,scroll:el.scrollWidth,bounds:el.getBoundingClientRect().width}));
  assert.ok(info.scroll<=info.client+1&&info.bounds<=viewport.width,'storage overflow at '+viewport.width);
 }
 console.log('PASS compact portrait and landscape storage layout');
 await close();await page.reload({waitUntil:'domcontentloaded'});await open();
 assert.equal((await chest()).Bread,8);assert.equal((await stock()).Bread,5);
 console.log('PASS chest contents and backpack persisted across reload');
 await close();
 // A rejected save must keep the chest in the terrain. The same mining action
 // can succeed when storage recovers, transferring the full stack once.
 await page.evaluate(()=>window.failStorageTransfer=true);
 for(let i=0;i<2;i++)await page.getByRole('button',{name:'Mine',exact:true}).tap();
 await page.getByText(/chest not mined/i).waitFor();
 assert.equal((await terrain())['0,43,7'],'Chest');assert.equal((await chest()).Bread,8);assert.equal((await stock()).Bread,5);
 await page.evaluate(()=>window.failStorageTransfer=false);
 for(let i=0;i<2;i++)await page.getByRole('button',{name:'Mine',exact:true}).tap();
 await page.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42:world:abcdefgh')))['0,43,7']===null);
 assert.equal((await stock()).Bread,13);assert.deepEqual(await chest(),{});
 console.log('PASS failed mining recovery and one-time full chest recovery');
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();await server.close()}
