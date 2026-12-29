// Real mobile raycast and touch inputs against the production bundle. A
// controlled Date.now fixture advances crop time without a minute of waiting.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 const key='ugncraft-survival-stock:42:world:abcdefgh',farmKey='ugncraft-farm:42:world:abcdefgh';
 await page.addInitScript(()=>{
  if(!localStorage.getItem('garden-test-base')){
   const base=Date.now();localStorage.setItem('garden-test-base',String(base));localStorage.setItem('garden-test-offset','0');
   localStorage.setItem('ugncraft-graphics','0');
   const put=(key,value)=>localStorage.setItem('ugncraft-'+key+':42:world:abcdefgh',JSON.stringify(value));
   put('survival-stock',[['Water Bucket',2],['Wooden Hoe',1],['Wheat',3]]);
   put('survival-bar',{active:0,slots:['Water Bucket','Wooden Hoe',...Array(7).fill(null)]});
   put('farm',[['0,43,7',{food:'Wheat',ready:base+60000}]]);
   put('mobs-v1',{serial:1,mobs:[],clears:[],rest:{}});put('vitals',{health:20,hunger:20});
   const edits=[];for(let x=-4;x<=4;x++)for(let z=2;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?(x===0&&z===7?'Farmland':'Stone'):x===0&&y===43&&z===7?'Wheat Crop':null]);
   put('world-v5',edits);
   localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:abcdefgh',JSON.stringify({position:[0,44.12,10],yaw:0,pitch:-Math.atan2(1.46,3),day:.23}));
  }
  const base=Number(localStorage.getItem('garden-test-base'));
  Date.now=()=>base+Number(localStorage.getItem('garden-test-offset'));
 });
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1';
 const target=page.locator('#ugn-target'),water=page.getByRole('button',{name:'Water',exact:true}),harvest=page.getByRole('button',{name:'Harvest',exact:true});
 const stock=()=>page.evaluate(k=>Object.fromEntries(JSON.parse(localStorage.getItem(k))),key);
 const record=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k))[0][1],farmKey);
 const status=async text=>page.getByText(text,{exact:true}).waitFor({state:'visible'});
 await page.goto(url,{waitUntil:'domcontentloaded'});
 await water.waitFor();await page.waitForFunction(()=>document.querySelector('#ugn-target')?.dataset.focus==='crop');
 const before=await record();
 assert.match(await target.innerText(),/Water · Up to 20s sooner/);
 // Observed stale farm must prevent the real touch action from debiting stock.
 const original=await page.evaluate(k=>localStorage.getItem(k),farmKey);
 await page.evaluate(({k,original})=>{const rows=JSON.parse(original);rows[0][1].ready++;localStorage.setItem(k,JSON.stringify(rows))},{k:farmKey,original});
 await water.tap();await status('Saved garden changed · reopen the game before tending');
 assert.equal((await stock())['Water Bucket'],2);
 await page.evaluate(({k,original})=>localStorage.setItem(k,original),{k:farmKey,original});
 await water.tap();
 await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))[0][1].watered===true,farmKey);
 assert.equal((await record()).ready,before.ready-20000);
 assert.equal((await stock())['Water Bucket'],1);assert.equal((await stock()).Bucket,1);
 await water.tap();await status('Already watered this growth cycle');
 assert.equal((await stock())['Water Bucket'],1);
 assert.match(await target.innerText(),/Watered this cycle/);
 console.log('PASS actual mobile watering, stale-save refusal, 20s boost, empty bucket and repeat guard');
 await page.reload({waitUntil:'domcontentloaded'});await water.waitFor();
 assert.equal((await record()).watered,true);assert.equal((await stock()).Bucket,1);
 await page.evaluate(()=>localStorage.setItem('garden-test-offset','40000'));
 await page.waitForFunction(()=>document.querySelector('#ugn-target')?.textContent.includes('Ripe'));
 await water.tap();await status('Crop already ripe · harvest it');assert.equal((await stock())['Water Bucket'],1);
 await page.getByRole('button',{name:'Slot 2: Wooden Hoe',exact:true}).tap();await harvest.waitFor();await harvest.tap();
 await page.waitForFunction(k=>Object.fromEntries(JSON.parse(localStorage.getItem(k))).Wheat===5,key);
 assert.deepEqual(await record(),{food:'Wheat',ready:before.ready+40000});
 assert.equal(await page.evaluate(k=>Object.fromEntries(JSON.parse(localStorage.getItem(k+':wear')))['Wooden Hoe'],key),1);
 await harvest.tap();assert.equal((await stock()).Wheat,5);
 console.log('PASS watering persists, ripe watering refused, hoe harvest grants exactly two and starts fresh cycle');
 await page.getByRole('button',{name:'Slot 1: Water Bucket',exact:true}).tap();await water.waitFor();
 await page.setViewportSize({width:320,height:640});await water.tap();
 await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))[0][1].watered===true,farmKey);
 assert.equal((await record()).ready,before.ready+20000);assert.equal((await stock())['Water Bucket'],undefined);assert.equal((await stock()).Bucket,2);
 const layout=await target.evaluate(e=>({width:e.clientWidth,scroll:e.scrollWidth,rect:e.getBoundingClientRect().toJSON()}));
 assert.ok(layout.scroll<=layout.width+2);assert.ok(layout.rect.left>=0&&layout.rect.right<=322);
 assert.deepEqual(errors,[]);console.log('PASS next crop cycle, narrow touch layout and no browser errors');
}finally{await browser.close();await server.close()}
