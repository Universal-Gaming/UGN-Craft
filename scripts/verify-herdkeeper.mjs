// Real production mobile game: select food, lure, feed, refuse repeat.
// A separate fresh cow fixture verifies product cooldown and inventory.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const key='ugncraft-survival-stock:42:world:abcdefgh',mobKey='ugncraft-mobs-v1:42:world:abcdefgh';
const errors=[];
async function fixture(kind,food){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 await page.addInitScript(({kind,food})=>{
  if(localStorage.getItem('herdkeeper-fixture'))return;
  localStorage.setItem('herdkeeper-fixture','1');localStorage.setItem('ugncraft-graphics','0');
  const put=(key,value)=>localStorage.setItem('ugncraft-'+key+':42:world:abcdefgh',JSON.stringify(value));
  put('survival-stock',[[food,3],['Bread',2]]);
  put('survival-bar',{active:0,slots:[food,'Bread',...Array(7).fill(null)]});
  put('mobs-v1',{serial:1,mobs:[{id:1,kind,x:0,y:42.5,z:kind==='Pig'?6.5:7.5,yaw:0,hp:10,turn:30,graze:30,love:0,cool:0,harvest:0,flee:0,baby:0}],clears:[],rest:{}});
  put('vitals',{health:20,hunger:15});
  const edits=[];for(let x=-5;x<=5;x++)for(let z=1;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?'Stone':null]);
  put('world-v5',edits);
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival:world:abcdefgh',JSON.stringify({position:[0,44.12,10],yaw:0,pitch:kind==='Pig'?-.35:-.28,day:.23}));
 },{kind,food});
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&world_id=abcdefgh&touch=1',{waitUntil:'domcontentloaded'});
 return page;
}
const stock=page=>page.evaluate(k=>Object.fromEntries(JSON.parse(localStorage.getItem(k))),key);
const savedMob=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).mobs.find(m=>m.id===1),mobKey);
try{
 const pig=await fixture('Pig','Carrot');
 const feed=pig.getByRole('button',{name:'Feed',exact:true});
 await feed.waitFor();
 await pig.waitForFunction(()=>document.querySelector('#ugn-target')?.textContent.includes('Following Carrot'));
 await pig.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).mobs.find(m=>m.id===1).z>7.25,mobKey);
 assert.equal((await stock(pig)).Carrot,3);assert.equal((await savedMob(pig)).lured,undefined);
 await pig.getByRole('button',{name:'Slot 2: Bread',exact:true}).tap();
 await pig.waitForFunction(()=>!document.querySelector('#ugn-target')?.textContent.includes('Following Carrot'));
 assert.equal((await stock(pig)).Bread,2);
 await pig.getByRole('button',{name:'Slot 1: Carrot',exact:true}).tap();await feed.waitFor();
 await feed.tap();
 await pig.getByText('Pig fed · Find another adult',{exact:true}).waitFor();
 assert.equal((await stock(pig)).Carrot,2);assert.ok((await savedMob(pig)).love>0);
 await feed.tap();await pig.getByText('Pig already fed · Seeking mate',{exact:true}).waitFor();
 assert.equal((await stock(pig)).Carrot,2);
 console.log('PASS mobile food luring, deselection, feed, refusal without eating, transient lure state');
 // Reload must retain stock and creature breeding state. The old saved record
 // remains compatible, with no transient lure flag written to disk.
 await pig.reload({waitUntil:'domcontentloaded'});await pig.locator('#ugn-target').waitFor({state:'visible'});
 assert.equal((await stock(pig)).Carrot,2);assert.ok((await savedMob(pig)).love>0);
 await pig.close();
 const cow=await fixture('Cow','Bucket'),gather=cow.getByRole('button',{name:'Gather',exact:true});
 await gather.waitFor();await gather.tap();
 await cow.getByText('Collected Milk Bucket',{exact:true}).waitFor();
 assert.equal((await stock(cow)).Bucket,2);assert.equal((await stock(cow))['Milk Bucket'],1);assert.ok((await savedMob(cow)).harvest>0);
 await gather.tap();await cow.getByText(/Milk Bucket ready in \d+s/).waitFor();
 assert.equal((await stock(cow)).Bucket,2);assert.equal((await stock(cow))['Milk Bucket'],1);
 await cow.setViewportSize({width:320,height:640});
 const target=cow.locator('#ugn-target');const rect=await target.evaluate(e=>({width:e.clientWidth,scroll:e.scrollWidth,rect:e.getBoundingClientRect().toJSON()}));
 assert.ok(rect.scroll<=rect.width+2);assert.ok(rect.rect.left>=0&&rect.rect.right<=322);
 assert.deepEqual(errors,[]);console.log('PASS mobile milk gathering and duplicate refusal, 320px HUD and no browser errors');
}finally{await browser.close();await server.close()}
