// Production mobile smoke with an isolated WebSocket protocol fixture.
// node scripts/verify-coop-safeguard.mjs /path/to/chromium
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {WebSocketServer} from 'ws';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const wss=new WebSocketServer({host:'127.0.0.1',port:0});await once(wss,'listening');
const endpoint='ws://127.0.0.1:'+wss.address().port;
let hold=true,joined=null,edits=[],joins=[];
const welcome=ws=>ws.send(JSON.stringify({type:'welcome',id:'fixture-player',trees:true,protocol:108,players:[{id:'scout',name:'Test Scout',x:25,y:18,z:25,yaw:0}]}));
wss.on('connection',ws=>ws.on('message',raw=>{
 const m=JSON.parse(raw);
 if(m.type==='join'){joined=ws;joins.push(m);if(!hold)welcome(ws)}
 if(m.type==='edit'){edits.push(m);ws.send(JSON.stringify(m))}
}));
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 page.setDefaultTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const enc=encodeURIComponent(endpoint),scope=':42:online:'+enc+':qa-room';
 await page.addInitScript(scope=>{
  if(localStorage.getItem('coop-fixture'))return;
  localStorage.setItem('coop-fixture','yes');
  const put=(name,data)=>localStorage.setItem('ugncraft-'+name+scope,JSON.stringify(data));
  put('survival-stock',[['Oak Planks',4]]);
  put('survival-bar',{active:0,slots:['Oak Planks',...Array(8).fill(null)]});
  put('vitals',{health:20,hunger:20});
  const wall=[];for(let y=15;y<=19;y++)for(let x=-1;x<=1;x++)wall.push([x+','+y+',7','Cobble']);
  put('world-v5',wall);
 },scope);
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=online&room=qa-room&server='+encodeURIComponent(endpoint)+'&name=Builder&touch=1';
 await page.goto(url,{waitUntil:'domcontentloaded'});
 const status=page.locator('#ugn-network-status'),menu=page.locator('#ugn-room-panel');
 const stock=()=>page.evaluate(scope=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock'+scope))),scope);
 const world=()=>page.evaluate(scope=>JSON.parse(localStorage.getItem('ugncraft-world-v5'+scope)),scope);
 const tap=()=>page.getByRole('button',{name:'Place',exact:true}).tap();
 await status.getByText(/world actions paused/).waitFor();
 await tap();assert.equal((await stock())['Oak Planks'],4);assert.equal(edits.length,0);
 console.log('PASS joining-room touch actions cannot spend inventory or emit edits');
 hold=false;
 if(joined?.readyState===1)welcome(joined);
 await status.getByText(/Online: 2/).waitFor();
 await page.getByRole('button',{name:'Open game menu'}).tap();
 assert.match(await menu.innerText(),/Test Scout/);
 assert.equal(await menu.locator('[data-code]').inputValue(),'UGN1|qa-room|42|classic|survival');
 await page.getByRole('button',{name:'Resume game'}).tap();
 await tap();
 await page.waitForFunction(scope=>(Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock'+scope)))['Oak Planks'])===3,scope);
 assert.equal(edits.length,1);assert.equal(edits[0].name,'Oak Planks');
 await page.waitForFunction(({scope,pos})=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5'+scope)))[pos]==='Oak Planks',{scope,pos:edits[0].pos});
 console.log('PASS connected touch placement spends one plank and caches the server echo; roster/invite identify exact room');
 hold=true;joined.close(1012,'Fixture disconnect');
 await status.getByText(/world actions paused/).waitFor();
 const oldEdits=await world();
 await tap();assert.equal((await stock())['Oak Planks'],3);assert.equal(edits.length,1);assert.deepEqual(await world(),oldEdits);
 await page.getByRole('button',{name:'Open game menu'}).tap();
 assert.match(await menu.innerText(),/Waiting to join/);
 hold=false;await menu.getByRole('button',{name:'Reconnect now'}).tap();
 await status.getByText(/Online: 2/).waitFor();
 assert.equal(edits.length,1);assert.match(await menu.innerText(),/Test Scout/);
 console.log('PASS disconnect freezes world interactions, clears stale roster and reconnects without replaying an offline edit');
 await page.getByRole('button',{name:'Worlds',exact:true}).tap();
 const dialog=page.locator('#world-menu');
 await dialog.locator('[data-invite] summary').tap();
 await dialog.locator('[name=invite]').fill('not a room code');
 await dialog.getByRole('button',{name:'Join coded room'}).tap();
 await dialog.getByText(/Invalid room code/).waitFor();
 await dialog.locator('[name=invite]').fill('UGN1|exact-legacy-room|42|classic|survival');
 await dialog.getByRole('button',{name:'Join coded room'}).tap();
 await page.waitForURL(u=>u.searchParams.get('room')==='exact-legacy-room');
 await status.getByText(/Online: 2/).waitFor();
 assert.equal(joins.at(-1).room,'exact-legacy-room');assert.equal(joins.at(-1).seed,42);
 assert.deepEqual(errors,[]);
 console.log('PASS invalid code rejected; valid code launches exact legacy name without appending the seed twice');
}finally{
 await browser.close();await server.close();for(const ws of wss.clients)ws.terminate();await new Promise(r=>wss.close(r));
}
