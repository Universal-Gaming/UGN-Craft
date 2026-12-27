import WebSocket from 'ws';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {once} from 'node:events';
const dir=mkdtempSync('/tmp/ugn108-');
let proc;
async function start(){
 proc=spawn(process.execPath,[process.argv[2]||'server/index.js'],{env:{...process.env,PORT:5189,WORLD_DIR:dir},stdio:['ignore','pipe','inherit']});await once(proc.stdout,'data');
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function join(){
 const ws=new WebSocket('ws://localhost:5189');const msgs=[];ws.on('message',buf=>msgs.push(JSON.parse(buf)));
 await once(ws,'open');const send=m=>ws.send(JSON.stringify(m));
 send({type:'join',protocol:108,preset:'vaults',room:'qa',seed:42,survival:true});send({type:'position',x:40,y:24.12,z:10,yaw:0});
 return {ws,send,msgs,async get(f){for(let i=0;i<150;i++){const m=msgs.find(f);if(m)return m;await wait(100)}throw Error('Timed out '+f)}};
}
try{
 await start();const a=await join(),b=await join();
 const boss=(await a.get(m=>m.mobs?.some(v=>v.kind==='Vesper Knight'))).mobs.find(v=>v.kind==='Vesper Knight');
 await b.get(m=>m.mobs?.some(v=>v.id===boss.id));
 for(let i=0;i<6;i++){
  a.send({type:'interact',id:boss.id,tool:'Diamond Sword',action:'hit'});await wait(420);
 }
 for(const peer of [a,b]){
  const win=await peer.get(m=>m.type==='reward'&&m.boss);
  assert.equal(win.xp,30);assert.ok(win.items.includes('Tide Sigil'));
  assert.equal(peer.msgs.filter(m=>m.boss).length,1);
 }
 proc.kill('SIGTERM');await once(proc,'exit');await start();
 const c=await join();await c.get(m=>m.clears?.includes('Vesper Knight')&&m.rest['Vesper Knight']>0);
 c.send({type:'position',x:8,y:12.12,z:-54,yaw:0});
 await c.get(m=>m.mobs?.some(v=>v.kind==='Ashmantle'));
 console.log('PASS shared sigil and XP, persisted clear and second guardian unlocked after restart');c.ws.close();
}finally{proc?.kill()}
