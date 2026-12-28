// Real two-client WebSocket production protocol, isolated temporary worlds.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,mkdirSync} from 'node:fs';
import {createServer} from 'node:net';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import WebSocket from 'ws';
const dir=mkdtempSync(join(tmpdir(),'ugn161-locker-'));
const reservation=createServer();reservation.listen(0,'127.0.0.1');await once(reservation,'listening');
const port=reservation.address().port;await new Promise(r=>reservation.close(r));
const clients=[];let proc;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function start(){
 proc=spawn(process.execPath,[process.env.UGN_SERVER_ENTRY||'server/index.js'],{env:{...process.env,PORT:String(port),WORLD_DIR:dir},stdio:['ignore','pipe','inherit']});
 await Promise.race([once(proc.stdout,'data'),once(proc,'exit').then(()=>{throw Error('Server stopped early')})]);
}
async function stop(){
 for(const ws of clients.splice(0))ws.terminate();
 if(proc&&proc.exitCode===null){const done=once(proc,'exit');proc.kill();await done}proc=null;
}
async function peer(room,{seed=42,locker=1,survival=true,protocol=108,preset='classic'}={}){
 const ws=new WebSocket('ws://127.0.0.1:'+port);clients.push(ws);
 const messages=[];ws.on('message',raw=>messages.push(JSON.parse(raw)));await once(ws,'open');
 const send=m=>ws.send(JSON.stringify(m));send({type:'join',room,seed,locker,survival,protocol,preset,snapshot:1});
 const until=async predicate=>{for(let n=0;n<160;n++){const m=messages.find(predicate);if(m)return m;await sleep(25)}throw Error('Timed out: '+predicate)};
 await until(m=>m.type==='snapshot-end');
 let last=0;
 async function request(m){await sleep(Math.max(0,200-(Date.now()-last)));last=Date.now();send(m)}
 return {ws,messages,until,request,welcome:messages[0]};
}
const op=(client,seq,direction,amount)=>({type:'locker-op',client:client.repeat(64),seq,direction,amount,item:'Bread'});
const state=(p,revision)=>p.until(m=>m.type==='locker-state'&&m.revision===revision);
async function move(p,m){const from=p.messages.length;await p.request(m);for(let i=0;i<160;i++){const result=p.messages.slice(from).find(v=>['locker-receipt','locker-error'].includes(v.type)&&v.seq===m.seq);if(result)return result;await sleep(25)}throw Error('No transfer receipt')}
try{
 await start();const a=await peer('coop'),b=await peer('coop'),other=await peer('other'),seed=await peer('coop',{seed:43});
 const creative=await peer('coop',{survival:false});
 assert.equal(a.welcome.locker,1);assert.equal(b.welcome.locker,1);assert.equal(creative.welcome.locker,undefined);
 // Explicitly use zero capability for legacy (default parameter above would
 // otherwise select 1).
 const old=await peer('coop',{locker:0});assert.equal(old.welcome.locker,undefined);
 assert.equal((await move(a,op('a',1,'store',12))).accepted,true);
 assert.deepEqual((await state(b,1)).stacks,[['Bread',12]]);
 const [br,ar]=await Promise.all([move(b,op('b',1,'take',8)),move(a,op('a',2,'take',8))]);
 assert.equal(Number(br.accepted)+Number(ar.accepted),1);
 assert.deepEqual((await state(a,3)).stacks,[['Bread',4]]);
 for(const p of [other,seed,old,creative])assert.equal(p.messages.some(m=>m.type==='locker-state'),false);
 await other.request({type:'locker-read'});await seed.request({type:'locker-read'});
 assert.deepEqual((await state(other,0)).stacks,[]);assert.deepEqual((await state(seed,0)).stacks,[]);
 await old.request(op('c',1,'store',20));await creative.request(op('d',1,'store',20));await sleep(250);
 assert.equal(old.messages.some(m=>m.type==='locker-receipt'),false);assert.equal(creative.messages.some(m=>m.type==='locker-receipt'),false);
 console.log('PASS real concurrent peers, no overdraft, cross-room/seed isolation, old clients and creative mode blocked');
 const original=br.accepted?br:ar,token=br.accepted?'b':'a',seq=br.accepted?1:2;
 const rejected=br.accepted?ar:br,deniedToken=br.accepted?'a':'b',deniedSeq=br.accepted?2:1;
 await stop();await start();const reconnect=await peer('coop');
 assert.deepEqual(await move(reconnect,op(token,seq,'take',8)),original);
 assert.deepEqual(await move(reconnect,op(deniedToken,deniedSeq,'take',8)),rejected);
 assert.deepEqual((await state(reconnect,3)).stacks,[['Bread',4]]);
 console.log('PASS successful and rejected operation retries after process restart preserve exact receipts');
 const file=join(dir,'.lockers','classic.42.coop.json'),before=readFileSync(file,'utf8');mkdirSync(file+'.tmp');
 const fail=await move(reconnect,op('f',1,'store',3));assert.equal(fail.type,'locker-error');assert.equal(fail.retry,true);assert.equal(readFileSync(file,'utf8'),before);
 rmSync(file+'.tmp',{recursive:true});
 assert.equal((await move(reconnect,op('f',1,'store',3))).accepted,true);
 assert.deepEqual((await state(reconnect,4)).stacks,[['Bread',7]]);
 console.log('PASS failed server write does not change saved stock or advance sequence; retry succeeds once');
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
