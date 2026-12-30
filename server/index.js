import {roomFarm} from './room-farm.js';
import {crops} from '../src/farming.js';
import {verifyDiscordSession} from './discord-session.js';
import {CHEST_VERSION,chestPosition} from '../src/shared-chest-protocol.js';
import {sharedChests} from './shared-chests.js';
import {animalFood} from '../src/breeding.js';
import {CONTENT_PACK,hostedPreset,needsContentPack,contentRoomName} from '../src/hosted-content.js';
import {growTree,sprouts} from '../src/orchard.js';
import {allVaults} from '../src/vaults.js';
import {habitat} from './habitat.js';
import {discordAuth} from './discord-auth.js';
import {CONSTRUCTION_VERSION,supportsConstruction,constructionRoomMode,constructionToken} from '../src/construction-protocol.js';
import {constructionReceipts,checkConstruction,checkBasicEdit} from './construction.js';
import {advancedName,validEdit,worldState} from './world-state.js';
import {lockerState} from './locker-state.js';
import {LOCKER_VERSION,lockerScope} from '../src/locker-protocol.js';
import {snapshotFrames} from '../src/room-snapshot.js';
// Node 22: load the ignored, server-local environment without changing the Pterodactyl startup command.
try { process.loadEnvFile('.env'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
const worlds=worldState(process.env.WORLD_DIR||'./worlds');
const constructionEnabled=process.env.UGN_CONSTRUCTION!=='0',receipts=constructionReceipts();
const farms=roomFarm(process.env.WORLD_DIR||'./worlds');
const chests=sharedChests(process.env.WORLD_DIR||'./worlds');
const lockers=lockerState(process.env.WORLD_DIR||'./worlds');
import {guestName} from '../src/session.js';
import {WebSocketServer,WebSocket} from 'ws';
import {createServer} from 'node:http';
import {randomUUID} from 'node:crypto';
const maxClients=Math.max(1,Math.min(128,Number(process.env.MAX_CLIENTS)||128)),maxRoom=Math.max(1,Math.min(24,Number(process.env.MAX_ROOM)||24));const server=createServer((req,res)=>{if(req.url==='/api/discord/token'){void discordAuth(req,res);return;}if(req.url==='/health'){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({ok:true,simulation:120,sharedChest:CHEST_VERSION,basicEdits:1,roomFarm:1,contentPack:CONTENT_PACK,terrainSnapshot:1,roomLocker:LOCKER_VERSION,construction:constructionEnabled?CONSTRUCTION_VERSION:0,players:wss.clients.size,rooms:rooms.size,discordIdentity:1,discordOAuthConfigured:Boolean(process.env.DISCORD_CLIENT_ID&&process.env.DISCORD_CLIENT_SECRET)}));return;}res.writeHead(200,{'Content-Type':'text/plain'});res.end('UGN Craft multiplayer preview')});
const cropNames=new Set(Object.values(crops));
const allowedFood=new Set(Object.values(animalFood));
const wss=new WebSocketServer({server,maxPayload:4096});const rooms=new Map();
// Do not silently drop authoritative edits or receipts under backpressure.
const ephemeral=new Set(['population','position']);
function send(ws,msg){
 if(ws.readyState!==WebSocket.OPEN)return false;
 if(ws.bufferedAmount>=65536){
  if(!ephemeral.has(msg.type))ws.terminate();
  return false;
 }
 try{ws.send(JSON.stringify(msg),error=>{if(error)ws.terminate()});return true}catch{ws.terminate();return false}
}
const heartbeat=setInterval(()=>{
 for(const ws of wss.clients){
  if(ws.alive===false){ws.terminate();continue}
  ws.alive=false;try{ws.ping()}catch{ws.terminate()}
 }
},30000);heartbeat.unref();
wss.on('close',()=>clearInterval(heartbeat));
function broadcast(room,msg,except){for(const p of room.values())if(p.ws!==except)send(p.ws,msg)}
function persist(room){if(room.failed)return;try{room.simulation?.save()}catch(e){console.error('Population save failed',e.message)}}
let ticks=0;
setInterval(()=>{
 ticks++;
 for(const room of rooms.values()){
  const sim=room.simulation;if(!sim)continue;
  const players=[...room.values()].filter(p=>p.modern&&p.state).map(p=>({...p.state,ws:p.ws,survival:p.survival}));
  if(!players.length)continue;
  if(room.failed)continue;
  try{sim.tick(players,(p,amount)=>send(p.ws,{type:'hurt',amount}))}
  catch(error){room.failed=true;console.error('Room simulation failed:',error.name);for(const p of room.values())p.ws.close(1011,'Room simulation unavailable');continue}
  if(ticks%2===0){const msg={type:'population',day:sim.day,clears:[...sim.sim.clears],rest:sim.sim.rest,mobs:sim.sim.mobs};for(const p of players)send(p.ws,msg);}
  if(ticks%50===0)persist(room);
 }
},100).unref();
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{for(const room of rooms.values())persist(room);process.exit(0)});
wss.on('connection',ws=>{ws.alive=true;ws.on('pong',()=>{ws.alive=true});if(wss.clients.size>maxClients){ws.close(1013);return}let room=null,key=null,id=randomUUID(),last=0,lastEdit=0,lastChat=0,lastAction=0,lastLocker=0,lastChest=0;const timeout=setTimeout(()=>{if(!room)ws.close(1008)},10000);ws.on('error',()=>{});ws.on('message',raw=>{if(ws.readyState!==WebSocket.OPEN)return;let m;try{m=JSON.parse(raw)}catch{return}if(!m||typeof m!=='object')return;if(!room){if(m.type!=='join'||typeof m.room!=='string'||!/^[a-zA-Z0-9_-]{1,48}$/.test(m.room))return;const preset=hostedPreset(m.preset),vault=preset==='vaults'||preset==='riftlands',wild=vault||preset==='wilds'||preset==='homestead';
if(needsContentPack(preset)&&(m.contentPack!==CONTENT_PACK||m.snapshot!==1)){send(ws,{type:'room-incompatible',reason:'This world requires the matching content pack and terrain snapshots'});ws.close(1008,'Incompatible content pack');return}
const roomName=contentRoomName(preset,m);if(!roomName){ws.close(1008,'Invalid content room');return}
if((wild||preset==='abyss')&&(!Number.isSafeInteger(m.seed)||m.protocol!==108)){ws.close(1008);return}
key=(wild||preset==='abyss')?preset+'.'+m.seed+'.'+roomName:roomName;
const identity=verifyDiscordSession(m.ticket,process.env.DISCORD_CLIENT_SECRET);
const existing=rooms.get(key),name=identity?.name??guestName(m.name),modern=m.protocol===108;
if(existing?.failed){ws.close(1011,'Room simulation unavailable');return}
if(existing?.size>=maxRoom){ws.close(1013);return}
let edits;try{edits=worlds.get(key)}catch{ws.close(1011,'World unavailable');return}
const supports=supportsConstruction(m),hasAdvanced=[...edits.values()].some(advancedName);
const mode=constructionRoomMode(existing?.construction,hasAdvanced,supports,constructionEnabled);
const incompatible=reason=>{send(ws,{type:'room-incompatible',reason});ws.close(1008,'Room needs compatible client')};
if(mode===null){incompatible('Advanced construction room · update UGN Craft or join another room');return}
const candidate=existing??new Map();
if(modern&&!candidate.simulation){
 try{candidate.simulation=habitat(process.env.WORLD_DIR||'./worlds',key,Number.isSafeInteger(m.seed)?m.seed:42,edits,wild,vault,preset)}
 catch{ws.close(1011,'Population unavailable');return}
}
if(mode&&(!Number.isSafeInteger(m.seed)||candidate.simulation?.seed!==m.seed)){incompatible('Room seed differs · join with the original seed');return}
const frames=m.snapshot===1?snapshotFrames(edits):null;
if(m.snapshot===1&&!frames){ws.close(1011,'Snapshot unavailable');return}
candidate.construction=mode;room=candidate;rooms.set(key,room);clearTimeout(timeout);
const locker=modern&&m.survival===true&&m.locker===LOCKER_VERSION?lockerScope(preset,m.seed,roomName):null;
const chest=modern&&mode&&m.chest===CHEST_VERSION,basic=!!(modern&&mode&&m.basicEdits===1);
room.set(id,{ws,state:null,name,verified:!!identity,modern,snapshot:!!frames,survival:m.survival===true,locker,chest,basic,farm:basic&&m.farm===1&&m.survival===true});
const welcome={type:'welcome',heartbeat:1,identity:1,self:{name,verified:!!identity},trees:true,protocol:108,id,players:[...room].filter(([k,p])=>k!==id&&p.state).map(([id,p])=>({id,...p.state,name:p.name,verified:p.verified}))};
if(needsContentPack(preset)){welcome.contentPack=CONTENT_PACK;welcome.preset=preset;}
if(frames){welcome.snapshot=1;welcome.count=edits.size;}
if(locker)welcome.locker=LOCKER_VERSION;
if(chest)welcome.chest=CHEST_VERSION;
if(basic)welcome.basicEdits=1;
if(room.get(id).farm)welcome.farm=1;
if(room.construction)welcome.construction=CONSTRUCTION_VERSION;
send(ws,welcome);
// Queue an entire bounded snapshot in one event-loop turn. A live edit can
// only be broadcast after the snapshot-end frame, never between its chunks.
if(frames){for(const frame of frames){if(ws.readyState!==WebSocket.OPEN||ws.bufferedAmount>4*1024*1024){ws.close(1013,'Snapshot backpressure');return}ws.send(JSON.stringify(frame));}}
else{for(const [pos,name] of edits){if(ws.readyState!==WebSocket.OPEN||ws.bufferedAmount>4*1024*1024){ws.close(1013,'Snapshot backpressure');return}ws.send(JSON.stringify({type:'edit',pos,name}));}}
if(room.get(id).farm){let state;try{state=farms.snapshot(key,room.simulation.read)}catch{state={type:'farm-error',reason:'Room crop save unavailable'}}if(ws.readyState===WebSocket.OPEN&&ws.bufferedAmount<4*1024*1024)ws.send(JSON.stringify(state));else ws.terminate()}
return}if(m.type==='identity'){
 const player=room.get(id),identity=verifyDiscordSession(m.ticket,process.env.DISCORD_CLIENT_SECRET);
 if(identity&&!player.verified){player.name=identity.name;player.verified=true;if(player.state)player.state.name=player.name;
  broadcast(room,{type:'peer-identity',id,name:player.name,verified:true},ws)}
 send(ws,{type:'identity',name:player.name,verified:player.verified});return;
}if(m.type==='ping'){if(Number.isSafeInteger(m.seq))send(ws,{type:'pong',seq:m.seq});return}
if(m.type==='build-status'||m.type==='build-edit'){
 if(!room.construction||!constructionToken(m.id))return;
 const prior=receipts.get(key,m.id);
 if(prior){send(ws,prior);return}
 if(m.type==='build-status'){send(ws,{type:'build-receipt',id:m.id,status:'unknown',reason:'Construction receipt unavailable'});return}
 const reject=reason=>send(ws,receipts.record(key,m.id,{type:'build-receipt',id:m.id,status:'rejected',reason}));
 if(Date.now()-lastEdit<80){reject('Building too quickly');return}lastEdit=Date.now();
 try{
  const player=room.get(id);
  if(!player?.state){reject('Player position unavailable · try again');return}
  if(!validEdit(m,true)){reject('Invalid construction request');return}
  const [x,y,z]=m.pos.split(',').map(Number);
  if(Math.hypot(x-player.state.x,y-player.state.y,z-player.state.z)>9){reject('Block out of reach');return}
  const basicOp=m.op==='mine-basic'||m.op==='place-basic';
  const farmOp=['farm-till','farm-plant','farm-water','farm-reap'].includes(m.op);
  const read=room.simulation.read;
  const farmBroadcast=()=>{let state;try{state=farms.snapshot(key,read)}catch{return}for(const peer of room.values())if(peer.farm)send(peer.ws,state)};
  if(farmOp){
   if(!player.farm){reject('Room farming capability missing');return}
   if((read(x,y,z)??null)!==m.expected){reject('Block changed · try again');return}
   let result;
   if(m.op==='farm-till'){
    if(!['Grass','Dirt'].includes(m.expected)||m.name!=='Farmland'||read(x,y+1,z)!=null){reject('Farmland space changed');return}
    if(!worlds.edit(key,m)){reject('World edit limit reached');return}result={};broadcast(room,{type:'edit',pos:m.pos,name:m.name});
   }else if(m.op==='farm-plant'){
    if(m.expected!==null||!Object.hasOwn(crops,m.food)||m.name!==crops[m.food]){reject('Invalid planting request');return}
    result=farms.plant(key,m.pos,m.food,read,name=>worlds.edit(key,{pos:m.pos,name}));
    if(!result.error)broadcast(room,{type:'edit',pos:m.pos,name:m.name});
   }else{
    if(m.name!==m.expected){reject('Invalid crop action');return}result=farms.tend(key,m.pos,m.op,read);
   }
   if(result.error){reject(result.error);return}
   const receipt=receipts.record(key,m.id,{type:'build-receipt',id:m.id,status:'accepted',pos:m.pos,name:m.name,...result});
   farmBroadcast();send(ws,receipt);return;
  }
  const invalid=basicOp?(player.basic?checkBasicEdit(m,room.simulation.read,player.survival):'Client terrain capability missing'):m.op==='mine-chest'?(m.expected!=='Chest'||m.name!==null||room.simulation.read(x,y,z)!=='Chest'?'Chest changed · retry':chests.hasContents(key,m.pos)?'Empty the shared chest before mining':null):checkConstruction(m,room.simulation.read);
  if(invalid){reject(invalid);return}
  if(m.name!=='Chest'&&worlds.get(key).get(m.pos)==='Chest'&&chests.hasContents(key,m.pos)){reject('Empty the shared chest before mining');return}
  const harvest=basicOp&&m.op==='mine-basic'&&player.farm&&cropNames.has(m.expected)?farms.harvest(key,m.pos,read):null;
  if(!worlds.edit(key,m,true)){reject('World edit limit reached');return}
  if(cropNames.has(m.expected)){try{if(farms.clear(key,m.pos))farmBroadcast()}catch{console.error('Crop metadata cleanup failed')}}
  const receipt=receipts.record(key,m.id,{type:'build-receipt',id:m.id,status:'accepted',pos:m.pos,name:m.name,...(harvest?{harvest}:{})});
  broadcast(room,{type:'edit',pos:m.pos,name:m.name});send(ws,receipt);
 }catch{console.error('Construction save failed');reject('Construction could not be saved');}
 return;
}if(m.type==='locker-read'||m.type==='locker-op'){
 const player=room.get(id),scope=player?.locker;
 if(!scope)return;
 if(Date.now()-lastLocker<180)return;lastLocker=Date.now();
 try{
  if(m.type==='locker-read'){send(ws,lockers.snapshot(scope));return}
  // Bound disk writes even when many sockets submit valid-looking moves.
  const second=Math.floor(Date.now()/1000);
  if(!room.lockerRate||room.lockerRate.second!==second)room.lockerRate={second,count:0};
  if(room.lockerRate.count>=8){send(ws,{type:'locker-error',seq:Number.isSafeInteger(m.seq)?m.seq:null,error:'Room locker busy · retrying',retry:true});return}
  room.lockerRate.count++;
  const result=lockers.move(scope,m);
  if(result.receipt){
   send(ws,{type:'locker-receipt',...result.receipt});
   const state=lockers.snapshot(scope);
   if(result.changed){for(const peer of room.values())if(peer.locker===scope)send(peer.ws,state)}
   else send(ws,state);
  }else send(ws,{type:'locker-error',seq:Number.isSafeInteger(m.seq)?m.seq:null,error:result.error,retry:result.retry,uncommitted:result.uncommitted===true});
 }catch{send(ws,{type:'locker-error',seq:Number.isSafeInteger(m.seq)?m.seq:null,error:'Room locker save unavailable · retrying',retry:true})}
 return;
}if(m.type==='chest-read'||m.type==='chest-op'){
 const player=room.get(id);
 if(!player?.chest||!player.survival||!chestPosition(m.pos))return;
 if(Date.now()-lastChest<180)return;lastChest=Date.now();
 const fail=(error,retry=true,uncommitted=false)=>send(ws,{type:'chest-error',pos:m.pos,seq:Number.isSafeInteger(m.seq)?m.seq:null,error,retry,uncommitted});
 try{
  const [x,y,z]=m.pos.split(',').map(Number),p=player.state;
  const available=!!p&&Math.hypot(x-p.x,y-p.y,z-p.z)<=8&&worlds.get(key).get(m.pos)==='Chest';
  if(m.type==='chest-read'){if(!available){fail('Place a chest and stand nearby to open shared storage',false);return}player.chestView=m.pos;send(ws,chests.snapshot(key,m.pos));return}
  const sec=Math.floor(Date.now()/1000);if(room.chestRate?.sec!==sec)room.chestRate={sec,count:0};
  if(room.chestRate.count++>=8){fail('Shared chest busy · retrying');return}
  const result=chests.move(key,m,available);
  if(!result.receipt){fail(result.error,result.retry,result.uncommitted===true);return}
  send(ws,{type:'chest-receipt',...result.receipt});
  if(available){player.chestView=m.pos;const state=chests.snapshot(key,m.pos);for(const peer of room.values())if(peer.chestView===m.pos&&peer.chest&&peer.survival)send(peer.ws,state)}
 }catch{fail('Shared chest save unavailable · retrying')}
 return;
}if(m.type==='pulse'){
 if(Date.now()-lastEdit>=80&&typeof m.pos==='string'&&m.pos.length<50&&/ Button$/.test(worlds.get(key).get(m.pos))){lastEdit=Date.now();broadcast(room,{type:'pulse',pos:m.pos},ws)}return;
}
if(m.type==='grow'){
 const player=room.get(id);
 if(!player?.modern||!player.state||Date.now()-lastAction<350||typeof m.pos!=='string'||m.pos.length>32)return;
 lastAction=Date.now();
 const map=worlds.get(key);
 if(!sprouts.has(map.get(m.pos)))return;
 const [x,y,z]=m.pos.split(',').map(Number);
 const {state:p}=player;
 if([x,y,z].join(',')!==m.pos||Math.hypot(x-p.x,y-p.y,z-p.z)>9)return;
 const fail=error=>send(ws,{type:'grove',error});
 const {edits,wood,error}=growTree([x,y,z],room.simulation.read,[...room.values()].map(v=>v.state),
  (a,b)=>Math.abs(a)<1e6&&Math.abs(b)<1e6);
 if(error)return fail(error);
 if(map.size+edits.filter(e=>!map.has(e.pos)).length>20000)return fail('World edit limit reached');
 const undo=edits.map(e=>[e.pos,map.get(e.pos)]);
 try{
  for(const e of edits)map.set(e.pos,e.name);
  worlds.flush(key);
 }catch{
  for(const [pos,name] of undo)if(name===undefined)map.delete(pos);else map.set(pos,name);
  return fail('Tree could not be saved');
 }
 for(const e of edits)broadcast(room,{type:'edit',...e});
 send(ws,{type:'grove',wood});
 return;
}
if(m.type==='interact'){
 const player=room.get(id);
 if(!player?.modern||!player.state||Date.now()-lastAction<(m.action==="hit"?280:120)||!(m.tool===null||typeof m.tool==='string'&&m.tool.length<=64))return;
 lastAction=Date.now();
 const result=room.simulation.sim.act({...player.state,survival:player.survival},m);
 if(result){
  persist(room);
  if(result.boss){
   const v=allVaults.find(v=>v.boss===result.boss);
   for(const peer of room.values())if(peer.survival&&peer.state&&Math.max(Math.abs(peer.state.x-v.x),Math.abs(peer.state.z-v.z))<=8&&Math.abs(peer.state.y-player.state.y)<6)send(peer.ws,{type:'reward',...result});
  }else send(ws,{type:'reward',...result});
 }return;
}
if(m.type==='chat'){if(typeof m.text!=='string'||Date.now()-lastChat<1000)return;const message=m.text.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,240);if(!message)return;lastChat=Date.now();broadcast(room,{type:'chat',name:room.get(id).name,text:message});return;}if(m.type==='edit'){
 const reject=()=>{if(room.get(id)?.snapshot)send(ws,{type:'edit-rejected'});};
 if(Date.now()-lastEdit<80){reject();return}lastEdit=Date.now();
 try{if(m.name!=='Chest'&&chestPosition(m.pos)&&worlds.get(key).get(m.pos)==='Chest'&&chests.hasContents(key,m.pos)){reject();return}const prior=worlds.get(key).get(m.pos);if(worlds.edit(key,m)){broadcast(room,{type:'edit',pos:m.pos,name:m.name});if(cropNames.has(prior)&&prior!==m.name){try{if(farms.clear(key,m.pos)&&room.simulation){const state=farms.snapshot(key,room.simulation.read);for(const peer of room.values())if(peer.farm)send(peer.ws,state)}}catch{console.error('Crop metadata cleanup failed')}}}else reject();}catch{console.error('World edit save failed');ws.close(1011,'World save unavailable');}
 return}if(m.type!=='position'||Date.now()-last<45)return;const {x,y,z,yaw}=m;if(![x,y,z,yaw].every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<1e7))return;last=Date.now();const state={x,y,z,yaw,name:room.get(id).name};room.get(id).state={...state,heldFood:room.get(id).survival&&allowedFood.has(m.heldFood)?m.heldFood:null};broadcast(room,{type:'position',id,...state,verified:room.get(id).verified},ws)});ws.on('close',()=>{clearTimeout(timeout);if(room){room.delete(id);broadcast(room,{type:'leave',id});if(!room.size){persist(room);rooms.delete(key)}}})});
server.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('UGN Craft listening'));
