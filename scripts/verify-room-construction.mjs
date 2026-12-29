// Actual WebSocket server, isolated world files. No production room writes.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {mkdtempSync,writeFileSync,readFileSync,rmSync,mkdirSync} from 'node:fs';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import WebSocket from 'ws';
const dir=mkdtempSync(join(tmpdir(),'ugn199-construction-'));
const reservation=createServer();reservation.listen(0,'127.0.0.1');await once(reservation,'listening');
const port=reservation.address().port;await new Promise(r=>reservation.close(r));
const clients=new Set(),sleep=ms=>new Promise(r=>setTimeout(r,ms));let proc;
const soil=[['0,44,5','Oak Slab'],['1,44,5',null],['2,44,5',null]];
for(const room of ['precision','disk','legacy'])writeFileSync(join(dir,room+'.json'),JSON.stringify(soil));
async function start(enabled='1'){
 proc=spawn(process.execPath,[process.env.UGN_SERVER_ENTRY||'server/index.js'],{env:{...process.env,UGN_CONSTRUCTION:enabled,PORT:String(port),WORLD_DIR:dir},stdio:['ignore','pipe','inherit']});
 await Promise.race([once(proc.stdout,'data'),once(proc,'exit').then(()=>{throw Error('Server stopped early')})]);
}
async function stop(){
 for(const ws of clients)ws.terminate();clients.clear();
 if(proc&&proc.exitCode===null){const exit=once(proc,'exit');proc.kill();await exit}proc=null;
}
async function peer(room,construction=1,seed=42,expect=true){
 const ws=new WebSocket('ws://127.0.0.1:'+port);clients.add(ws);const messages=[];
 ws.on('message',raw=>messages.push(JSON.parse(raw)));await once(ws,'open');
 const send=m=>ws.send(JSON.stringify(m));
 const until=async predicate=>{for(let i=0;i<240;i++){const found=messages.find(predicate);if(found)return found;await sleep(25)}throw Error('Timed out: '+predicate)};
 send({type:'join',room,seed,construction,protocol:108,snapshot:1,preset:'classic',survival:true});
 if(!expect){await until(m=>m.type==='room-incompatible');assert.equal(messages.some(m=>m.type==='welcome'||m.type==='snapshot-chunk'),false);return {ws,messages}}
 await until(m=>m.type==='snapshot-end');send({type:'position',x:0,y:44.12,z:10,yaw:0});await sleep(100);
 return {ws,messages,send,until,welcome:messages[0]};
}
const req=(op,pos,expected,name)=>({type:'build-edit',id:randomUUID(),op,pos,expected,name});
async function receipt(p,q){p.send(q);return p.until(m=>m.type==='build-receipt'&&m.id===q.id)}
const disk=room=>new Map(JSON.parse(readFileSync(join(dir,room+'.json'),'utf8')));
try{
 await start();
 const legacy=await peer('legacy',0),fallback=await peer('legacy');assert.equal(legacy.welcome.construction,undefined);assert.equal(fallback.welcome.construction,undefined);
 fallback.send({type:'edit',pos:'1,44,5',name:'Oak Slab [Upper]'});await fallback.until(m=>m.type==='edit-rejected');assert.equal(disk('legacy').get('1,44,5'),null);
 const a=await peer('precision'),b=await peer('precision');assert.equal(a.welcome.construction,1);assert.equal(b.welcome.construction,1);
 await peer('precision',0,42,false);await peer('precision',1,43,false);
 const q1=req('join','0,44,5','Oak Slab','Oak Slab [Joined]'),q2=req('join','0,44,5','Oak Slab','Oak Slab [Joined]');
 const results=await Promise.all([receipt(a,q1),receipt(b,q2)]);
 assert.deepEqual(results.map(r=>r.status).sort(),['accepted','rejected']);
 for(const p of [a,b])await p.until(m=>m.type==='edit'&&m.pos==='0,44,5'&&m.name==='Oak Slab [Joined]');
 assert.equal(disk('precision').get('0,44,5'),'Oak Slab [Joined]');
 const accepted=results.find(r=>r.status==='accepted'),winner=results[0].status==='accepted'?a:b;
 const wq=winner===a?q1:q2;await sleep(110);
 winner.send(wq);await sleep(100);assert.equal(winner.messages.filter(m=>m.type==='edit'&&m.pos==='0,44,5').length,1);
 const late=await peer('precision');const frame=late.messages.find(m=>m.type==='snapshot-chunk');assert.ok(frame.entries.some(([p,n])=>p==='0,44,5'&&n==='Oak Slab [Joined]'));
 late.send({type:'build-status',id:accepted.id});assert.deepEqual(await late.until(m=>m.type==='build-receipt'),accepted);
 console.log('PASS negotiated legacy fallback, incompatible client and seed rejection, concurrent join CAS, exactly one edit, snapshot and receipt recovery');
 const place=req('place','1,44,5',null,'Oak Door [E]');assert.equal((await receipt(a,place)).status,'accepted');
 await sleep(110);const toggle=req('toggle','1,44,5','Oak Door [E]','Oak Door [E] (Open)');assert.equal((await receipt(a,toggle)).status,'accepted');assert.equal(disk('precision').get('1,44,5'),'Oak Door [E] (Open)');
 await b.until(m=>m.type==='edit'&&m.name==='Oak Door [E] (Open)');
 await sleep(110);const wrong=req('toggle','1,44,5','Oak Door [E] (Open)','Oak Door [W]');assert.equal((await receipt(a,wrong)).status,'rejected');
 await sleep(110);a.send({type:'edit',pos:'1,44,5',name:null});await a.until(m=>m.type==='edit-rejected');
 assert.equal(disk('precision').get('1,44,5'),'Oak Door [E] (Open)');
 await sleep(110);const mine=req('mine','1,44,5','Oak Door [E] (Open)',null);assert.equal((await receipt(a,mine)).status,'accepted');assert.equal(disk('precision').get('1,44,5'),null);
 await sleep(110);const stair=req('place','2,44,5',null,'Oak Stairs [W]');assert.equal((await receipt(a,stair)).status,'accepted');
 const d=await peer('disk');mkdirSync(join(dir,'disk.json.tmp'));const fail=req('join','0,44,5','Oak Slab','Oak Slab [Joined]');assert.equal((await receipt(d,fail)).status,'rejected');assert.equal(disk('disk').get('0,44,5'),'Oak Slab');assert.equal(d.messages.some(m=>m.type==='edit'),false);
 console.log('PASS rotated placement, directional toggle, forged transition and legacy overwrite refusal, mining, and failed-write rollback');
 await stop();await start();
 await peer('precision',0,42,false);const reopened=await peer('precision');assert.ok(reopened.messages.some(m=>m.type==='snapshot-chunk'&&m.entries.some(([p,n])=>p==='2,44,5'&&n==='Oak Stairs [W]')));
 reopened.send({type:'build-status',id:accepted.id});assert.equal((await reopened.until(m=>m.type==='build-receipt')).status,'unknown');
 await stop();await start('0');await peer('precision',1,42,false);const normal=await peer('legacy');assert.equal(normal.welcome.construction,undefined);
 console.log('PASS server restart preserves advanced terrain, refuses old clients and protects advanced saves when disabled; missing receipt is explicitly unknown');
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
