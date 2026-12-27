import WebSocket from 'ws';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {once} from 'node:events';
const dir=mkdtempSync('/tmp/ugn108-');
let proc;
async function start(){
 proc=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:5182,WORLD_DIR:dir},stdio:['ignore','pipe','inherit']});await once(proc.stdout,'data');
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function join(){
 const ws=new WebSocket('ws://localhost:5182');const msgs=[];ws.on('message',buf=>msgs.push(JSON.parse(buf)));
 await once(ws,'open');const send=m=>ws.send(JSON.stringify(m));
 send({type:'join',protocol:108,preset:process.argv.includes('--wilds')?'wilds':'classic',room:'qa',seed:42,survival:true});send({type:'position',x:0,y:13,z:10,yaw:0});
 return {ws,send,msgs,async get(f){for(let i=0;i<150;i++){const m=msgs.find(f);if(m)return m;await wait(100)}throw Error('Timed out '+f)}};
}
try{
 await start();const a=await join(),b=await join();
 const pet=(await a.get(m=>m.mobs?.length)).mobs[0];await b.get(m=>m.mobs?.some(v=>v.id===pet.id));
 a.send({type:'position',x:pet.x,y:pet.y+1,z:pet.z,yaw:0});await wait(90);
 a.send({type:'interact',id:pet.id,action:'hit',tool:null});
 const hurt=m=>m.mobs?.some(v=>v.id===pet.id&&v.hp===pet.hp-2);
 await a.get(hurt);await b.get(hurt);
 a.send({type:'edit',pos:'1,10,3',name:'Oak Button'});await b.get(m=>m.type==='edit');await wait(120);
 a.send({type:'pulse',pos:'1,10,3'});await b.get(m=>m.type==='pulse');
 proc.kill('SIGTERM');await once(proc,'exit');await start();
 const c=await join();await c.get(hurt);await c.get(m=>m.type==='edit'&&m.name==='Oak Button');
 console.log('PASS two clients agree on ID and damage, remote pulse received, world and damaged mob survived process restart');c.ws.close();
}finally{proc?.kill()}
