// Two independent touch browsers, real multiplayer transport, real room
// panel and locker UI. No heavy WebGL scene is needed for these UI assertions.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createServer as reserve} from 'node:net';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
const dir=mkdtempSync(join(tmpdir(),'ugn161-touch-'));
const reservation=reserve();reservation.listen(0,'127.0.0.1');await once(reservation,'listening');
const port=reservation.address().port;await new Promise(r=>reservation.close(r));
const endpoint='ws://127.0.0.1:'+port,room='locker-smoke';
const stockKey='ugncraft-survival-stock:42:online:'+encodeURIComponent(endpoint)+':'+room,journalKey=stockKey+':room-locker-v1';
const proc=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:String(port),WORLD_DIR:dir},stdio:['ignore','pipe','inherit']});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox']});
const vite=await createServer({server:{host:'127.0.0.1',port:0}});await vite.listen();
const url='http://127.0.0.1:'+vite.httpServer.address().port+'/scripts/locker-fixture.html?seed=42&mode=survival&room='+room+'&server='+encodeURIComponent(endpoint);
const errors=[];
async function context(initial){
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await ctx.addInitScript(({stockKey,initial})=>{
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(key,value){if(window.blockLockerStock&&key===stockKey)throw new DOMException('fixture quota','QuotaExceededError');return set.call(this,key,value)};
  if(localStorage.getItem('locker-fixture-ready'))return;
  localStorage.setItem('locker-fixture-ready','1');
  localStorage.setItem(stockKey,JSON.stringify(initial));
 },{stockKey,initial});
 return ctx;
}
async function page(ctx){
 const p=await ctx.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));await p.goto(url);
 return p;
}
const dialog=p=>p.locator('#ugn-room-locker');
const stock=p=>p.evaluate(k=>Object.fromEntries(JSON.parse(localStorage.getItem(k))),stockKey);
const pending=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k))?.pending??null,journalKey);
async function open(p){
 await p.getByRole('button',{name:'Menu',exact:true}).tap();
 const b=p.getByRole('button',{name:'Open room locker'});await b.waitFor();
 await b.tap();await dialog(p).waitFor({state:'visible'});
 await dialog(p).getByRole('status').getByText(/Shared supplies|Stored|Received|Loading shared supplies/).waitFor();
}
const clickStack=(p,name)=>dialog(p).getByRole('button',{name,exact:true}).tap();
const status=p=>dialog(p).getByRole('status');
try{
 // Process may already have printed by the time Vite starts. A socket
 // connection will retry through the actual client until the server is up.
 const ca=await context([['Bread',24],['Coal',5],['Legacy Relic',1],['Iron Pickaxe',1]]),cb=await context([['Bread',1]]);
 const a=await page(ca),b=await page(cb);
 await open(a);await open(b);
 await dialog(a).getByText('Storage options',{exact:true}).tap();
 await dialog(a).getByPlaceholder('Find supplies').fill('Bread');
 assert.equal(await dialog(a).locator('[data-stack]').count(),1);
 await clickStack(a,'Store 8 Bread');await status(a).getByText('Stored 8 Bread').waitFor();
 assert.deepEqual(await stock(a),{Bread:16,Coal:5,'Iron Pickaxe':1,'Legacy Relic':1});
 await dialog(b).getByRole('button',{name:'Take 8 Bread'}).waitFor();
 await clickStack(b,'Take 8 Bread');await status(b).getByText('Received 8 Bread').waitFor();
 assert.equal((await stock(b)).Bread,9);
 await dialog(a).locator('[data-tray=locker] .ugn-tray-count').getByText('0 types',{exact:true}).waitFor();
 console.log('PASS actual mobile shared locker: search, deposit, live peer update and withdrawal');
 // Quota failure before a reservation can be sent, then same-session repair.
 await a.evaluate(()=>window.blockLockerStock=true);
 await clickStack(a,'Store 8 Bread');await dialog(a).getByText(/finishing local save/).waitFor();
 assert.equal(await dialog(a).getByRole('button',{name:'Close',exact:true}).isDisabled(),true);
 assert.equal((await stock(a)).Bread,16);assert.equal((await pending(a)).phase,'reserve');
 assert.equal(await dialog(b).getByRole('button',{name:'Take 8 Bread'}).count(),0);
 await a.evaluate(()=>window.blockLockerStock=false);
 await dialog(a).getByRole('button',{name:'Retry transfer'}).tap();
 await status(a).getByText('Stored 8 Bread').waitFor();assert.equal((await stock(a)).Bread,8);
 await dialog(b).getByRole('button',{name:'Take 8 Bread'}).waitFor();
 console.log('PASS failed local save never sends a deposit; recovery completes once');
 // Simulate losing the result while the server has saved it. The second
 // browser sees the committed update; reload recovers the first receipt.
 await a.evaluate(()=>window.dropLockerReceipts=true);
 await clickStack(a,'Store 8 Bread');
 await dialog(b).locator('[data-items=locker] [data-stack="Bread"] .ugn-slot-count').getByText('16',{exact:true}).waitFor();
 assert.equal((await stock(a)).Bread,undefined);assert.equal((await pending(a)).phase,'await');
 await a.reload();await dialog(a).waitFor({state:'visible'});
 await status(a).getByText('Stored 8 Bread').waitFor();
 assert.equal((await stock(a)).Bread,undefined);assert.equal(await pending(a),null);
 console.log('PASS lost receipt and reload reconcile the same server transaction without double debit');
 for(const viewport of [{width:320,height:640},{width:640,height:280},{width:390,height:844}]){
  await a.setViewportSize(viewport);await a.waitForFunction(w=>innerWidth===w,viewport.width);
  const info=await dialog(a).evaluate(d=>({client:d.clientWidth,scroll:d.scrollWidth,width:d.getBoundingClientRect().width,btn:d.querySelector('[data-close]').getBoundingClientRect().height}));
  assert.ok(info.scroll<=info.client+1&&info.width<=viewport.width&&info.btn>=44,'layout overflow: '+JSON.stringify(info));
 }
 console.log('PASS 320px portrait and compact landscape layout');
 const duplicate=await page(ca);await dialog(duplicate).getByText(/backpack is open in another tab/i).first().waitFor();
 assert.equal(await dialog(duplicate).getByRole('button',{name:'Close',exact:true}).isDisabled(),true);
 assert.equal((await stock(duplicate)).Bread,undefined);
 await duplicate.close();
 assert.deepEqual(errors,[]);
 console.log('PASS duplicate modern tab blocked without modifying original backpack');
}finally{
 await browser.close();await vite.close();const exited=once(proc,'exit');proc.kill();await exited;rmSync(dir,{recursive:true,force:true});
}
