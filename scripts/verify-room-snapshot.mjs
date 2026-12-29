// Run against an isolated process, never a live UGN world.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {mkdtempSync,writeFileSync,readFileSync,mkdirSync,rmSync} from 'node:fs';
import {createServer} from 'node:net';
import {randomUUID} from 'node:crypto';
import {abyssSites} from '../src/abyss.js';
import {riftVaults,crownVaults,floorAt} from '../src/vaults.js';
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
async function getClient(room,snapshot=true,extra={}){
 const ws=new WebSocket('ws://127.0.0.1:'+port);clients.push(ws);let messages=[];
 ws.on('message',b=>messages.push(JSON.parse(b)));
 await once(ws,'open');ws.send(JSON.stringify({type:'join',room,protocol:108,preset:'classic',seed:42,snapshot:snapshot?1:undefined,survival:true,...extra}));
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

 // Verify content-pack negotiation, namespaced terrain, shared locker access
 // and co-op guardian state against both source and bundled server.
 const joinPack=(preset,pack=1)=>getClient('pack1-'+randomUUID(),true,{preset,contentPack:pack,contentRoom:'content-test',locker:1});
 const invalid=await joinPack('riftlands',0);
 await invalid.until(m=>m.some(v=>v.type==='room-incompatible'));
 assert.ok(!invalid.messages.some(m=>m.type==='welcome'));
 const h=await joinPack('homestead'),r=await joinPack('riftlands'),peer=await joinPack('riftlands');
 for(const [client,preset] of [[h,'homestead'],[r,'riftlands'],[peer,'riftlands']]){
  await client.until(m=>m.some(v=>v.type==='snapshot-end'));
  assert.equal(client.messages[0].contentPack,1);assert.equal(client.messages[0].preset,preset);assert.equal(client.messages[0].locker,1);
 }
 r.ws.send(JSON.stringify({type:'edit',pos:'1,0,2',name:'Stone'}));
 await peer.until(m=>m.some(v=>v.type==='edit'&&v.pos==='1,0,2'));
 assert.ok(!h.messages.some(v=>v.type==='edit'&&v.pos==='1,0,2'));
 assert.deepEqual(JSON.parse(readFileSync(dir+'/riftlands.42.content-test.json','utf8')),[['1,0,2','Stone']]);
 h.ws.send(JSON.stringify({type:'locker-read'}));r.ws.send(JSON.stringify({type:'locker-read'}));
 await h.until(m=>m.some(v=>v.type==='locker-state'));await r.until(m=>m.some(v=>v.type==='locker-state'));
 const [guardian,next]=riftVaults,at=v=>({type:'position',x:v.x,y:floorAt(42,v)+2,z:v.z+1,yaw:0});
 r.ws.send(JSON.stringify(at(guardian)));peer.ws.send(JSON.stringify(at(guardian)));
 await r.until(m=>m.some(v=>v.type==='population'&&v.mobs.some(a=>a.kind===guardian.boss)));
 const boss=r.messages.find(v=>v.type==='population'&&v.mobs.some(a=>a.kind===guardian.boss)).mobs.find(a=>a.kind===guardian.boss);
 for(let i=0;i<16&&!r.messages.some(v=>v.type==='reward'&&v.boss===guardian.boss);i++){
  r.ws.send(JSON.stringify({type:'interact',id:boss.id,action:'hit',tool:'Diamond Sword'}));
  await new Promise(resolve=>setTimeout(resolve,420));
 }
 await r.until(m=>m.some(v=>v.type==='reward'&&v.boss===guardian.boss));
 await peer.until(m=>m.some(v=>v.type==='reward'&&v.boss===guardian.boss));
 r.ws.send(JSON.stringify(at(next)));
 await r.until(m=>m.some(v=>v.type==='population'&&v.clears.includes(guardian.boss)&&v.mobs.some(a=>a.kind===next.boss)));
 assert.ok(JSON.parse(readFileSync(dir+'/.populations/riftlands.42.content-test.json','utf8')).clears.includes(guardian.boss));
 console.log('PASS new hosted presets negotiate content, isolate terrain/lockers, synchronize cooperative guardian rewards and persist clears');
 const crown=await joinPack('crownlands'),crownPeer=await joinPack('crownlands');
 for(const client of [crown,crownPeer]){await client.until(m=>m.some(v=>v.type==='snapshot-end'));assert.equal(client.messages[0].preset,'crownlands')}
 const cv=crownVaults[0];crown.ws.send(JSON.stringify(at(cv)));crownPeer.ws.send(JSON.stringify(at(cv)));
 await crown.until(m=>m.some(v=>v.type==='population'&&v.mobs.some(a=>a.kind===cv.boss)));
 const guardianId=crown.messages.find(v=>v.type==='population'&&v.mobs.some(a=>a.kind===cv.boss)).mobs.find(a=>a.kind===cv.boss).id;
 for(let i=0;i<18&&!crown.messages.some(v=>v.type==='reward'&&v.boss===cv.boss);i++){crown.ws.send(JSON.stringify({type:'interact',id:guardianId,action:'hit',tool:'Diamond Sword'}));await new Promise(resolve=>setTimeout(resolve,420))}
 await crownPeer.until(m=>m.some(v=>v.type==='reward'&&v.boss===cv.boss));
 crown.ws.send(JSON.stringify(at(crownVaults[1])));await crown.until(m=>m.some(v=>v.type==='population'&&v.clears.includes(cv.boss)&&v.mobs.some(a=>a.kind===crownVaults[1].boss)));
 console.log('PASS Crownlands hosts new dungeon guardians, cooperative rewards and sequential unlock');
 // Shared physical chest: two independent peers, acknowledged writes and replay.
 const pause=ms=>new Promise(r=>setTimeout(r,ms)),send=(c,m)=>c.ws.send(JSON.stringify(m));
 // Farm actions are serialized at the host, not independently timed by each client.
 const f1=await getClient('farm-test',true,{farm:1,construction:1}),f2=await getClient('farm-test',true,{farm:1,construction:1});
 for(const c of [f1,f2]){await c.until(m=>m.some(v=>v.type==='snapshot-end'));assert.equal(c.messages[0].farm,1);send(c,{type:'position',x:1,y:10,z:2,yaw:0})}
 const cropPos='1,9,2',soilPos='1,8,2';
 send(f1,{type:'edit',pos:cropPos,name:null});await f2.until(m=>m.some(v=>v.type==='edit'&&v.pos===cropPos));await pause(140);
 send(f1,{type:'edit',pos:soilPos,name:'Farmland'});await f2.until(m=>m.some(v=>v.type==='edit'&&v.pos===soilPos));await pause(140);
 const farmAction=async(c,op,name,expected,id=randomUUID())=>{
  send(c,{type:'build-edit',op,id,pos:cropPos,name,expected});await c.until(m=>m.some(v=>v.type==='build-receipt'&&v.id===id));return c.messages.find(v=>v.type==='build-receipt'&&v.id===id);
 };
 assert.equal((await farmAction(f1,'farm-plant','Wheat Crop',null)).status,'accepted');
 await f2.until(m=>m.some(v=>v.type==='farm-state'&&v.rows.some(([p])=>p===cropPos)));await pause(100);
 assert.equal((await farmAction(f2,'farm-water','Wheat Crop','Wheat Crop')).advance,20000);await pause(100);
 assert.equal((await farmAction(f1,'farm-reap','Wheat Crop','Wheat Crop')).status,'rejected');await pause(100);
 const [breakOne,breakTwo]=await Promise.all([farmAction(f1,'farm-break',null,'Wheat Crop'),farmAction(f2,'farm-break',null,'Wheat Crop')]);
 assert.equal([breakOne,breakTwo].filter(m=>m.status==='accepted').length,1);
 const saved=[breakOne,breakTwo].find(m=>m.status==='accepted');assert.equal(saved.count,1);
 const f3=await getClient('farm-test',true,{farm:1,construction:1});await f3.until(m=>m.some(v=>v.type==='snapshot-end'));send(f3,{type:'build-status',id:saved.id});await f3.until(m=>m.some(v=>v.type==='build-receipt'&&v.id===saved.id));assert.deepEqual(f3.messages.find(v=>v.type==='build-receipt'&&v.id===saved.id),saved);
 console.log('PASS shared farm plant, watering, harvest race and reconnect receipt through actual WebSocket');
 // A private backpack mirrors only to the bearer of its device key.
 const p1=await getClient('pack-private',true,{backpack:1}),p2=await getClient('pack-private',true,{backpack:1});
 for(const c of [p1,p2]){await c.until(m=>m.some(v=>v.type==='snapshot-end'));assert.equal(c.messages[0].backpack,1)}
 const token='c'.repeat(64),other='d'.repeat(64),saveId=randomUUID(),backpack={stock:[['Wheat',9]],armor:{},wear:[],integrity:[]};
 send(p1,{type:'backpack-read',token});await p1.until(m=>m.some(v=>v.type==='backpack-state'&&v.revision===0));await pause(550);
 send(p1,{type:'backpack-write',revision:0,id:saveId,snapshot:backpack});await p1.until(m=>m.some(v=>v.type==='backpack-state'&&v.revision===1));
 assert.ok(!p2.messages.some(v=>v.type==='backpack-state'));send(p2,{type:'backpack-read',token:other});await p2.until(m=>m.some(v=>v.type==='backpack-state'&&v.revision===0));
 const closed=once(p1.ws,'close');p1.ws.close();await closed;
 const p3=await getClient('pack-private',true,{backpack:1});await p3.until(m=>m.some(v=>v.type==='snapshot-end'));send(p3,{type:'backpack-read',token});
 await p3.until(m=>m.some(v=>v.type==='backpack-state'&&v.revision===1&&v.lastOp===saveId));assert.deepEqual(p3.messages.find(v=>v.type==='backpack-state').snapshot,backpack);
 await pause(550);send(p3,{type:'backpack-write',revision:0,id:randomUUID(),snapshot:{...backpack,stock:[]}});await p3.until(m=>m.filter(v=>v.type==='backpack-state').length===2);assert.deepEqual(p3.messages.filter(v=>v.type==='backpack-state').at(-1).snapshot,backpack);
 console.log('PASS private backpack sync, peer isolation, reconnect and stale revision protection through actual WebSocket');
 const options={preset:'abyss',contentPack:1,contentRoom:'chest-test',locker:1,chest:1,construction:1};
 const joinChest=()=>getClient('pack1-'+randomUUID(),true,options);
 const a1=await joinChest(),b1=await joinChest();
 for(const c of [a1,b1]){await c.until(m=>m.some(v=>v.type==='snapshot-end'));assert.equal(c.messages[0].chest,1);send(c,{type:'position',x:1,y:10,z:2,yaw:0})}
 const pos='1,8,2';
 send(a1,{type:'edit',pos,name:'Chest'});await b1.until(m=>m.some(v=>v.type==='edit'&&v.pos===pos&&v.name==='Chest'));
 for(const c of [a1,b1]){send(c,{type:'chest-read',pos});await c.until(m=>m.some(v=>v.type==='chest-state'&&v.pos===pos))}
 await pause(220);
 const op={type:'chest-op',pos,client:'a'.repeat(64),seq:1,direction:'store',amount:8,item:'Stone'};
 send(a1,op);await a1.until(m=>m.some(v=>v.type==='chest-receipt'&&v.accepted&&v.seq===1));await b1.until(m=>m.some(v=>v.type==='chest-state'&&v.stacks[0]?.[1]===8));
 assert.deepEqual(JSON.parse(readFileSync(dir+'/.chests/abyss.42.chest-test.json','utf8')).chests,[[pos,[['Stone',8]]]]);
 send(a1,{type:'edit',pos,name:null});await a1.until(m=>m.some(v=>v.type==='edit-rejected'));
 assert.deepEqual(JSON.parse(readFileSync(dir+'/abyss.42.chest-test.json','utf8')),[[pos,'Chest']]);
 await pause(100);const mineId=randomUUID();send(a1,{type:'build-edit',op:'mine-chest',id:mineId,pos,expected:'Chest',name:null});await a1.until(m=>m.some(v=>v.type==='build-receipt'&&v.id===mineId&&v.status==='rejected'));
 
 const replay=await joinChest();await replay.until(m=>m.some(v=>v.type==='snapshot-end'));
 send(replay,op);await replay.until(m=>m.some(v=>v.type==='chest-receipt'&&v.accepted&&v.seq===1));
 await pause(220);
 send(b1,{...op,client:'b'.repeat(64),direction:'take',amount:8});
 send(a1,{...op,seq:2,direction:'take',amount:8});
 await b1.until(m=>m.some(v=>v.type==='chest-receipt'&&v.seq===1));
 await a1.until(m=>m.some(v=>v.type==='chest-receipt'&&v.seq===2));
 assert.equal(Number(b1.messages.find(v=>v.type==='chest-receipt'&&v.seq===1).accepted)+Number(a1.messages.find(v=>v.type==='chest-receipt'&&v.seq===2).accepted),1);
 await a1.until(m=>m.some(v=>v.type==='chest-state'&&v.revision===3&&v.stacks.length===0));
 const site=abyssSites(42)[0];send(a1,{type:'position',x:site.x,y:site.floor+2,z:site.z,yaw:0});
 await a1.until(m=>m.some(v=>v.type==='population'&&v.mobs.some(a=>a.kind===site.kind)));
 await b1.until(m=>m.some(v=>v.type==='population'&&v.mobs.some(a=>a.kind===site.kind)));
 console.log('PASS physical shared chest transfers, cross-client visibility, terrain protection, reconnect replay and synchronized Abyss hostiles');
}finally{for(const ws of clients)ws.terminate();proc.kill();await once(proc,'exit');rmSync(dir,{recursive:true,force:true});}
