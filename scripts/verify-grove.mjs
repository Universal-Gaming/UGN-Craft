import WebSocket from 'ws';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {once} from 'node:events';
const dir=mkdtempSync('/tmp/ugn108-');
let proc;
async function start(){
 proc=spawn(process.execPath,[process.argv[2]||'server/index.js'],{env:{...process.env,PORT:5191,WORLD_DIR:dir},stdio:['ignore','pipe','inherit']});await once(proc.stdout,'data');
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function join(){
 const ws=new WebSocket('ws://localhost:5191');const msgs=[];ws.on('message',buf=>msgs.push(JSON.parse(buf)));
 await once(ws,'open');const send=m=>ws.send(JSON.stringify(m));
 send({type:'join',protocol:108,preset:'vaults',room:'qa',seed:42,survival:true});send({type:'position',x:0,y:45,z:0,yaw:0});
 return {ws,send,msgs,async get(f){for(let i=0;i<150;i++){const m=msgs.find(f);if(m)return m;await wait(100)}throw Error('Timed out '+f)}};
}
try{
 await start();const a=await join(),b=await join();
 await b.get(m=>m.type==='welcome'&&m.trees);
 const pos='3,44,0';
 for(const [where,name] of [['3,43,0','Dirt'],[pos,'Cherry Sapling'],['3,48,0','Chest']]){
  a.send({type:'edit',pos:where,name});await b.get(m=>m.pos===where&&m.name===name);await wait(110);
 }
 a.send({type:'grow',pos});await a.get(m=>m.type==='grove'&&m.error);
 assert.ok(!b.msgs.some(m=>m.name==='Cherry Log'));
 a.send({type:'edit',pos:'3,48,0',name:null});await wait(450);
 a.send({type:'grow',pos});b.send({type:'grow',pos});
 for(const peer of [a,b]){
  await peer.get(m=>m.name==='Cherry Leaves');
  assert.equal(peer.msgs.filter(m=>m.pos===pos&&m.name==='Cherry Log').length,1);
 }
 proc.kill('SIGTERM');await once(proc,'exit');await start();
 const c=await join();await c.get(m=>m.pos===pos&&m.name==='Cherry Log');
 await c.get(m=>m.pos==='3,48,0'&&m.name==='Cherry Leaves');
 console.log('PASS blocked growth rolled back, simultaneous watering produced one shared tree, persisted after restart');c.ws.close();
}finally{proc?.kill()}
