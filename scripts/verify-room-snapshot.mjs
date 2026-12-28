// Run against an isolated process, never a live UGN world.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {mkdtempSync,writeFileSync,readFileSync,mkdirSync,rmSync} from 'node:fs';
import {createServer} from 'node:net';
import WebSocket from 'ws';
import {snapshotReader,SNAPSHOT_LIMIT} from '../src/room-snapshot.js';

const dir=mkdtempSync('/tmp/ugn159-');
const reservation=createServer();reservation.listen(0,'127.0.0.1');await once(reservation,'listening');const port=reservation.address().port;await new Promise(r=>reservation.close(r));
const source=new Map(Array.from({length:SNAPSHOT_LIMIT},(_,i)=>[i+',0,2',i%3?'Stone':null]));
writeFileSync(dir+'/full.json',JSON.stringify([...source]));
writeFileSync(dir+'/bad.json','unreadable-world');
writeFileSync(dir+'/disk.json',JSON.stringify([['0,0,0','Stone']]));
mkdirSync(dir+'/disk.json.tmp');
const proc=spawn(process.execPath,[process.env.UGN_SERVER_ENTRY||'server/index.js'],{env:{...process.env,PORT:String(port),WORLD_DIR:dir},stdio:['ignore','pipe','inherit']});
const clients=[];
async function getClient(room,snapshot=true){
 const ws=new WebSocket('ws://127.0.0.1:'+port);clients.push(ws);let messages=[];
 ws.on('message',b=>messages.push(JSON.parse(b)));
 await once(ws,'open');ws.send(JSON.stringify({type:'join',room,protocol:108,preset:'classic',seed:42,snapshot:snapshot?1:undefined,survival:true}));
 return {ws,messages,async until(f){for(let i=0;i<200;i++){if(f(messages))return;await new Promise(r=>setTimeout(r,50))}throw Error('Timed out '+f)}}
}
try{
 await once(proc.stdout,'data');
 const a=await getClient('full');
 await a.until(m=>m.some(v=>v.type==='snapshot-end'));
 const start=a.messages[0],reader=snapshotReader(start.count);assert.equal(start.snapshot,1);
 let complete;
 for(const m of a.messages.slice(1)){if(!m.type.startsWith('snapshot-'))break;complete=reader.accept(m);assert.equal(complete.error,undefined);}
 assert.deepEqual(complete.entries,source);
 console.log('PASS full 20,000-edit negotiated snapshot transmitted over actual WebSocket without holes');
 const b=await getClient('full',false);
 await b.until(m=>m.filter(v=>v.type==='edit').length===SNAPSHOT_LIMIT);
 assert.deepEqual(new Map(b.messages.filter(v=>v.type==='edit').map(m=>[m.pos,m.name])),source);
 console.log('PASS legacy client receives all 20,000 edits without truncated send-buffer replay');
 a.ws.send(JSON.stringify({type:'edit',pos:'50000,0,2',name:'Stone'}));await a.until(m=>m.some(v=>v.type==='edit-rejected'));
 assert.equal(b.messages.filter(v=>v.type==='edit').length,SNAPSHOT_LIMIT);
 console.log('PASS edit capacity rejection explicitly notifies the negotiated client without broadcasting');
 const disk=await getClient('disk');await disk.until(m=>m.some(v=>v.type==='snapshot-end'));
 const close=once(disk.ws,'close');disk.ws.send(JSON.stringify({type:'edit',pos:'0,0,0',name:null}));const [code]=await close;
 assert.equal(code,1011);assert.equal(disk.messages.some(m=>m.type==='edit'),false);assert.deepEqual(JSON.parse(readFileSync(dir+'/disk.json','utf8')),[['0,0,0','Stone']]);
 const bad=await getClient('bad');if(bad.ws.readyState!==WebSocket.CLOSED)await once(bad.ws,'close');
 assert.equal(readFileSync(dir+'/bad.json','utf8'),'unreadable-world');assert.equal(bad.messages.length,0);
 console.log('PASS failed disk write is not echoed, corrupt world is unchanged and no false empty snapshot is sent');
 const c=await getClient('empty');await c.until(m=>m.some(v=>v.type==='snapshot-end'));assert.equal(c.messages[0].count,0);
 assert.equal(c.ws.readyState,WebSocket.OPEN);
 console.log('PASS failed rooms do not take the server down; valid empty rooms still join');
}finally{for(const ws of clients)ws.terminate();proc.kill();await once(proc,'exit');rmSync(dir,{recursive:true,force:true});}
