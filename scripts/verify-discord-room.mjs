// Tests actual sockets and a simulated trusted Discord OAuth identity. Does
// not contact Discord or use any real account, token, or saved world.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:net';
import WebSocket from 'ws';
import {issueDiscordSession} from '../server/discord-session.js';
const dir=mkdtempSync(join(tmpdir(),'ugn-discord-room-'));
const reserve=createServer();reserve.listen(0,'127.0.0.1');await once(reserve,'listening');const port=reserve.address().port;await new Promise(r=>reserve.close(r));
const secret='isolated-test-key',ticket=issueDiscordSession({id:'123456789012345678',username:'Star Pilot'},secret);
const proc=spawn(process.execPath,[process.env.UGN_SERVER_ENTRY||'server/index.js'],{env:{...process.env,PORT:String(port),WORLD_DIR:dir,DISCORD_CLIENT_SECRET:secret},stdio:['ignore','pipe','inherit']});
const sockets=[];
async function client(name,proof){
 const ws=new WebSocket('ws://127.0.0.1:'+port),messages=[];
 sockets.push(ws);ws.on('message',v=>messages.push(JSON.parse(v)));
 await once(ws,'open');
 const send=m=>ws.send(JSON.stringify(m)),until=async f=>{for(let i=0;i<160;i++){const found=messages.find(f);if(found)return found;await new Promise(r=>setTimeout(r,25))}throw Error('Timed out waiting for room packet')};
 send({type:'join',room:'discord-test',seed:42,protocol:108,snapshot:1,construction:1,survival:true,name,ticket:proof});
 const welcome=await until(m=>m.type==='welcome');await until(m=>m.type==='snapshot-end');
 send({type:'position',x:0,y:14,z:0,yaw:0});
 return {ws,send,until,welcome};
}
try{
 await once(proc.stdout,'data');
 const a=await client('PretendName',ticket);
 assert.deepEqual(a.welcome.self,{name:'Star Pilot',verified:true});
 const b=await client('Guest','invalid');
 assert.equal(b.welcome.self.verified,false);
 const peer=b.welcome.players.find(v=>v.id===a.welcome.id)??await b.until(m=>m.type==='position'&&m.id===a.welcome.id);
 assert.equal(peer.name,'Star Pilot');assert.equal(peer.verified,true);
 b.send({type:'identity',ticket:'forged'});assert.equal((await b.until(m=>m.type==='identity')).verified,false);
 const other=issueDiscordSession({id:'123456789012345679',username:'Moon Scout'},secret);
 b.send({type:'identity',ticket:other});assert.deepEqual(await a.until(m=>m.type==='peer-identity'),{type:'peer-identity',id:b.welcome.id,name:'Moon Scout',verified:true});
 b.send({type:'ping',seq:7});assert.equal((await b.until(m=>m.type==='pong')).seq,7);
 console.log('PASS signed Discord identity on join, late authorization, forged proof rejection, peer synchronization and heartbeat over real WebSockets');
}finally{
 for(const ws of sockets)ws.terminate();proc.kill('SIGTERM');await once(proc,'exit').catch(()=>{});rmSync(dir,{recursive:true,force:true});
}
