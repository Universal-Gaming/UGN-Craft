// Tests actual sockets and a simulated trusted Discord OAuth identity. Does
// not contact Discord or use any real account, token, or saved world.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:net';
import {randomUUID} from 'node:crypto';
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
 send({type:'join',room:'discord-test',seed:42,protocol:108,snapshot:1,construction:1,basicEdits:1,farm:1,survival:true,name,ticket:proof});
 const welcome=await until(m=>m.type==='welcome');await until(m=>m.type==='snapshot-end');await until(m=>m.type==='farm-state');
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
 assert.equal(a.welcome.basicEdits,1);assert.equal(b.welcome.basicEdits,1);
 const pos='0,16,0',wait=ms=>new Promise(r=>setTimeout(r,ms));
 // Fixture terrain, then two simultaneous requests against the same block.
 a.send({type:'edit',pos,name:'Stone'});await b.until(m=>m.type==='edit'&&m.pos===pos&&m.name==='Stone');await wait(110);
 const first=randomUUID(),second=randomUUID();
 a.send({type:'build-edit',id:first,op:'mine-basic',pos,expected:'Stone',name:null});
 b.send({type:'build-edit',id:second,op:'mine-basic',pos,expected:'Stone',name:null});
 const outcomes=await Promise.all([a.until(m=>m.type==='build-receipt'&&m.id===first),b.until(m=>m.type==='build-receipt'&&m.id===second)]);
 assert.deepEqual(outcomes.map(m=>m.status).sort(),['accepted','rejected']);
 await a.until(m=>m.type==='edit'&&m.pos===pos&&m.name===null);await b.until(m=>m.type==='edit'&&m.pos===pos&&m.name===null);
 const winner=outcomes[0].status==='accepted'?first:second;
 const reconnect=await client('Reconnected',ticket);reconnect.send({type:'build-status',id:winner});
 assert.equal((await reconnect.until(m=>m.type==='build-receipt'&&m.id===winner)).status,'accepted');
 await wait(110);
 const placeA=randomUUID(),placeB=randomUUID();
 a.send({type:'build-edit',id:placeA,op:'place-basic',pos,expected:null,name:'Stone'});
 b.send({type:'build-edit',id:placeB,op:'place-basic',pos,expected:null,name:'Dirt'});
 assert.deepEqual((await Promise.all([a.until(m=>m.type==='build-receipt'&&m.id===placeA),b.until(m=>m.type==='build-receipt'&&m.id===placeB)])).map(m=>m.status).sort(),['accepted','rejected']);
 await wait(110);
 const soil='1,15,0',crop='1,16,0';a.send({type:'edit',pos:soil,name:'Farmland'});await b.until(m=>m.type==='edit'&&m.pos===soil);await wait(110);
 a.send({type:'edit',pos:crop,name:null});await b.until(m=>m.type==='edit'&&m.pos===crop);await wait(110);
 const plantA=randomUUID(),plantB=randomUUID();
 a.send({type:'build-edit',id:plantA,op:'farm-plant',pos:crop,expected:null,name:'Wheat Crop',food:'Wheat'});
 b.send({type:'build-edit',id:plantB,op:'farm-plant',pos:crop,expected:null,name:'Wheat Crop',food:'Wheat'});
 assert.deepEqual((await Promise.all([a.until(m=>m.type==='build-receipt'&&m.id===plantA),b.until(m=>m.type==='build-receipt'&&m.id===plantB)])).map(m=>m.status).sort(),['accepted','rejected']);
 const [cropA,cropB]=await Promise.all([a.until(m=>m.type==='farm-state'&&m.rows.length===1),b.until(m=>m.type==='farm-state'&&m.rows.length===1)]);
 assert.deepEqual(cropA.rows,cropB.rows);await wait(110);
 const waterA=randomUUID(),waterB=randomUUID();
 a.send({type:'build-edit',id:waterA,op:'farm-water',pos:crop,expected:'Wheat Crop',name:'Wheat Crop'});
 b.send({type:'build-edit',id:waterB,op:'farm-water',pos:crop,expected:'Wheat Crop',name:'Wheat Crop'});
 assert.deepEqual((await Promise.all([a.until(m=>m.type==='build-receipt'&&m.id===waterA),b.until(m=>m.type==='build-receipt'&&m.id===waterB)])).map(m=>m.status).sort(),['accepted','rejected']);
 const watered=await a.until(m=>m.type==='farm-state'&&m.rows[0]?.[1]?.watered===true);
 const gardener=await client('Gardener',ticket);
 assert.deepEqual((await gardener.until(m=>m.type==='farm-state')).rows,watered.rows);
 console.log('PASS shared garden planting, watering race, crop timing and late-join snapshot');
 console.log('PASS concurrent ordinary block placement and mining settle once and reconnect recovers the receipt');
 console.log('PASS signed Discord identity on join, late authorization, forged proof rejection, peer synchronization and heartbeat over real WebSockets');
}finally{
 for(const ws of sockets)ws.terminate();proc.kill('SIGTERM');await once(proc,'exit').catch(()=>{});rmSync(dir,{recursive:true,force:true});
}
