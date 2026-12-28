// Production mobile smoke with a controlled snapshot-capable server.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {WebSocketServer} from 'ws';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const wss=new WebSocketServer({host:'127.0.0.1',port:0});await once(wss,'listening');
const endpoint='ws://127.0.0.1:'+wss.address().port;
let joined=null,joins=0,edits=[],rejectNext=false;
const wall=[];for(let y=15;y<=19;y++)for(let x=-1;x<=1;x++)wall.push([x+','+y+',7','Cobble']);
const remote=['2,20,8','Glass'],stale=['3,20,8','Cobble'];
const authoritative=new Map([...wall,remote]);
function send(message){joined.send(JSON.stringify(message))}
function begin(){send({type:'welcome',id:'fixture-player',trees:true,protocol:108,players:[],snapshot:1,count:authoritative.size});}
function end(){send({type:'snapshot-end',count:authoritative.size})}
function transfer(){send({type:'snapshot-chunk',offset:0,entries:[...authoritative]});}
wss.on('connection',ws=>ws.on('message',raw=>{
 const m=JSON.parse(raw);
 if(m.type==='join'){assert.equal(m.snapshot,1);joined=ws;joins++;begin();transfer();}
 if(m.type==='edit'){edits.push(m);if(rejectNext){rejectNext=false;ws.send(JSON.stringify({type:'edit-rejected'}));return;}authoritative.set(m.pos,m.name);ws.send(JSON.stringify(m));}
}));
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 page.setDefaultTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const scope=':42:online:'+encodeURIComponent(endpoint)+':qa-snapshot';
 await page.addInitScript(({scope,wall,stale})=>{
  if(localStorage.getItem('snapshot-fixture'))return;
  localStorage.setItem('snapshot-fixture','yes');
  const put=(name,data)=>localStorage.setItem('ugncraft-'+name+scope,JSON.stringify(data));
  put('survival-stock',[['Oak Planks',4]]);
  put('survival-bar',{active:0,slots:['Oak Planks',...Array(8).fill(null)]});
  put('vitals',{health:20,hunger:20});
  put('world-v5',[...wall,stale]);
 },{scope,wall,stale});
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=online&room=qa-snapshot&server='+encodeURIComponent(endpoint)+'&name=Builder&touch=1';
 await page.goto(url,{waitUntil:'domcontentloaded'});
 const status=page.locator('#ugn-network-status');
 const stock=()=>page.evaluate(scope=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock'+scope))),scope);
 const cache=()=>page.evaluate(scope=>JSON.parse(localStorage.getItem('ugncraft-world-v5'+scope)),scope);
 const tap=()=>page.getByRole('button',{name:'Place',exact:true}).tap();
 await status.getByText(/Synchronizing terrain/).waitFor();
 assert.deepEqual(await cache(),[...wall,stale]);await tap();assert.equal((await stock())['Oak Planks'],4);assert.equal(edits.length,0);
 end();await status.getByText(/Online: 1/).waitFor();assert.deepEqual(new Map(await cache()),authoritative);
 console.log('PASS partial snapshot leaves old cache intact, blocks touch edits; completed snapshot exactly replaces stale cache');
 await tap();await page.waitForFunction(scope=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock'+scope)))['Oak Planks']===3,scope);
 assert.equal(edits.length,1);const pos=edits[0].pos;
 await page.waitForFunction(({scope,pos})=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5'+scope)))[pos]==='Oak Planks',{scope,pos});
 // Simulate a persisted room restored from a backup without the newest edit.
 // Current inventory is intentionally not server-authoritative.
 authoritative.delete(pos);joined.close(1012,'fixture restore');
 await status.getByText(/Synchronizing terrain/).waitFor();assert.equal(joins,2);
 assert.ok(new Map(await cache()).has(pos));await tap();assert.equal(edits.length,1);
 end();await status.getByText(/Online: 1/).waitFor();assert.equal(new Map(await cache()).has(pos),false);
 assert.deepEqual(new Map(await cache()),authoritative);assert.equal((await stock())['Oak Planks'],3);
 console.log('PASS reconnect snapshots discard obsolete terrain, do not replay edits, and leave device-local inventory unchanged');
 rejectNext=true;await tap();await status.getByText(/Synchronizing terrain/).waitFor();assert.equal(joins,3);assert.equal(edits.length,2);
 end();await status.getByText(/Online: 1/).waitFor();
 assert.deepEqual(new Map(await cache()),authoritative);assert.deepEqual(errors,[]);
 console.log('PASS explicit edit rejection initiates another complete snapshot; no rejected edit enters the cache');
}finally{
 await browser.close();await server.close();for(const ws of wss.clients)ws.terminate();await new Promise(r=>wss.close(r));
}
