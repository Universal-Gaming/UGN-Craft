import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {CONTENT_PACK,contentCompatible,contentRoomFields,contentRoomName} from '../src/hosted-content.js';
import {roomConnection} from '../src/room-connection.js';
import {saveProfile} from '../src/save-profile.js';
import {roomInvite,readRoomInvite} from '../src/room-invite.js';
import {lockerScope} from '../src/locker-protocol.js';
import {worldState} from '../server/world-state.js';
import {lockerState} from '../server/locker-state.js';
import {blocks,generateChunk} from '../src/world.js';
import {wildRegion,riftRegions} from '../src/wilds.js';
import {riftVaults,floorAt,riftBlade,riftRelics,riftForge} from '../src/vaults.js';
import {population} from '../src/population.js';
import {items} from '../src/items.js';
import {recipes} from '../src/recipes.js';

test('new presets negotiate exact pack and snapshot; legacy welcomes never become writable',()=>{
 const nonce='12345678-1234-1234-1234-123456789abc';
 for(const preset of ['homestead','riftlands','abyss']){
  const fields=contentRoomFields(preset,'friends',nonce);
  assert.notEqual(fields.room,'friends');assert.equal(contentRoomName(preset,fields),'friends');
  assert.equal(contentRoomName(preset,{room:'friends'}),null);
  assert.equal(contentCompatible(preset,{snapshot:1}),false);
  assert.equal(contentCompatible(preset,{snapshot:1,preset,contentPack:CONTENT_PACK}),true);
  assert.equal(contentCompatible(preset,{snapshot:1,preset:'classic',contentPack:CONTENT_PACK}),false);
  let s,received=[],snapshots=0;
  const conn=roomConnection({socketFactory:()=>s={readyState:1,send(){},close(){this.readyState=3}},join:()=>({}),validateWelcome:m=>contentCompatible(preset,m),onMessage:m=>received.push(m),onSnapshot:()=>snapshots++});
  conn.start();s.onopen();s.onmessage({data:JSON.stringify({type:'welcome',id:'old',snapshot:1,count:0})});
  assert.equal(conn.phase,'incompatible');assert.equal(conn.send({type:'edit'}),false);
  assert.equal(snapshots,0);assert.equal(received[0].type,'room-incompatible');
 }
 assert.equal(contentCompatible('classic',{}),true);
});
test('hosted preset invites, player profiles, world files and lockers are isolated',()=>{
 const dir=mkdtempSync(join(tmpdir(),'ugn-content-'));
 try{
  const worlds=worldState(dir),lockers=lockerState(dir),profiles=[],scopes=[];
  for(const preset of ['classic','wilds','vaults','homestead','riftlands','abyss']){
   const p=saveProfile(new URLSearchParams('server=wss://example.com&room=friends&world_preset='+preset),'example.com',42);
   profiles.push(p);assert.equal(p.hostedPreset,preset);
   const invite={room:'friends',seed:42,preset,mode:'survival'};assert.deepEqual(readRoomInvite(roomInvite(invite)),invite);
   const scope=lockerScope(preset,42,'friends');scopes.push(scope);
   const key=preset==='classic'?'friends':scope;
   assert.ok(worlds.edit(key,{pos:'0,0,0',name:'Stone'}));assert.equal(worldState(dir).get(key).get('0,0,0'),'Stone');
   assert.equal(lockers.snapshot(scope).type,'locker-state');
  }
  assert.equal(new Set(profiles.map(p=>p.worldKey)).size,6);
  assert.equal(new Set(profiles.map(p=>p.key('stock'))).size,6);
  assert.equal(new Set(scopes).size,6);
  assert.equal(worlds.get('homestead.43.friends').size,0);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('Riftlands adds deterministic regions, valid terrain and two independent dungeon courts',()=>{
 const names=new Set();
 for(let x=-240;x<240;x+=24)for(let z=-240;z<240;z+=24)names.add(wildRegion(42,x,z,true).name);
 assert.equal(names.size,6);for(const r of riftRegions)assert.ok(names.has(r.name));
 for(const v of riftVaults){
  const cx=Math.floor(v.x/16),cz=Math.floor(v.z/16),chunk=generateChunk(42,cx,cz,'riftlands');
  assert.deepEqual(chunk,generateChunk(42,cx,cz,'riftlands'));
  assert.equal(blocks[chunk.get([v.x,floorAt(42,v),v.z].join(','))]?.name,'Star-Iron Inlay');
  assert.ok([...chunk.values()].every(id=>Number.isInteger(id)&&blocks[id]));
  const passage=generateChunk(42,cx,cz+1,'riftlands');
  assert.ok([...passage.values()].some(id=>blocks[id]?.name==='Vault Cache'));
 }
});
test('Riftlands fauna are restricted to that preset; guardian progression and seal recipe work',()=>{
 const ground=()=>10,random=()=>.5;
 const legacy=population({ground,seed:42,wild:true,random});
 assert.equal(legacy.spawn('Prismback',0,0),undefined);
 const sim=population({ground,seed:42,wild:true,vault:true,riftlands:true,random});
 assert.ok(sim.spawn('Prismback',0,0));assert.ok(sim.spawn('Embercrest',2,0));assert.equal(sim.spawn('Mossback',4,0),undefined);
 const [first,second]=riftVaults;
 const player=v=>({x:v.x,z:v.z+1,y:11,survival:true});
 sim.step(.1,[player(second)],1,()=>{});
 assert.equal(sim.mobs.some(m=>m.kind===second.boss),false);
 sim.step(.1,[player(first)],1,()=>{});
 const boss=sim.mobs.find(m=>m.kind===first.boss);assert.ok(boss);
 let reward;
 for(let i=0;i<20&&!reward?.boss;i++){boss.stun=0;reward=sim.act(player(first),{action:'hit',id:boss.id,tool:'Diamond Sword'});}
 assert.equal(reward.boss,first.boss);assert.equal(reward.items[0],first.loot);assert.ok(sim.clears.has(first.boss));
 sim.step(.1,[player(second)],1,()=>{});assert.ok(sim.mobs.some(m=>m.kind===second.boss));
 const restored=population({ground,seed:42,state:sim.snapshot(),wild:true,vault:true,riftlands:true,random});assert.ok(restored.clears.has(first.boss));
 for(const item of [...riftRelics,riftBlade])assert.ok(items.some(v=>v.name===item.name));
 assert.ok(recipes.some(r=>r.output===riftForge.output&&r.ingredients['Resonance Seal']===1));
});
