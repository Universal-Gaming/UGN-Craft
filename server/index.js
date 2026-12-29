import {animalFood} from '../src/breeding.js';
import {CONTENT_PACK,hostedPreset,needsContentPack,contentRoomName} from '../src/hosted-content.js';
import {growTree,sprouts} from '../src/orchard.js';
import {allVaults} from '../src/vaults.js';
import {habitat} from './habitat.js';
import {discordAuth} from './discord-auth.js';
import {CONSTRUCTION_VERSION,supportsConstruction,constructionRoomMode,constructionToken} from '../src/construction-protocol.js';
import {constructionReceipts,checkConstruction} from './construction.js';
import {advancedName,validEdit,worldState} from './world-state.js';
import {lockerState} from './locker-state.js';
import {LOCKER_VERSION,lockerScope} from '../src/locker-protocol.js';
import {snapshotFrames} from '../src/room-snapshot.js';
// Node 22: load the ignored, server-local environment without changing the Pterodactyl startup command.
try { process.loadEnvFile('.env'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
const worlds=worldState(process.env.WORLD_DIR||'./worlds');
const constructionEnabled=process.env.UGN_CONSTRUCTION!=='0',receipts=constructionReceipts();
const lockers=lockerState(process.env.WORLD_DIR||'./worlds');
import {guestName} from '../src/session.js';
import {WebSocketServer,WebSocket} from 'ws';
import {createServer} from 'node:http';
import {randomUUID} from 'node:crypto';
const maxClients=Math.max(1,Math.min(128,Number(process.env.MAX_CLIENTS)||128)),maxRoom=Math.max(1,Math.min(24,Number(process.env.MAX_ROOM)||24));const server=createServer((req,res)=>{if(req.url==='/api/discord/token'){void discordAuth(req,res);return;}if(req.url==='/health'){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({ok:true,simulation:119,contentPack:CONTENT_PACK,terrainSnapshot:1,roomLocker:LOCKER_VERSION,construction:constructionEnabled?CONSTRUCTION_VERSION:0,players:wss.clients.size,rooms:rooms.size,discordOAuthConfigured:Boolean(process.env.DISCORD_CLIENT_ID&&process.env.DISCORD_CLIENT_SECRET)}));return;}res.writeHead(200,{'Content-Type':'text/plain'});res.end('UGN Craft multiplayer preview')});
const allowedFood=new Set(Object.values(animalFood));
const wss=new WebSocketServer({server,maxPayload:4096});const rooms=new Map();
function send(ws,msg){if(ws.readyState===WebSocket.OPEN&&ws.bufferedAmount<65536)ws.send(JSON.stringify(msg))}
function broadcast(room,msg,except){for(const p of room.values())if(p.ws!==except)send(p.ws,msg)}
function persist(room){try{room.simulation?.save()}catch(e){console.error('Population save failed',e.message)}}
let ticks=0;
setInterval(()=>{
 ticks++;
 for(const room of rooms.values()){
  const sim=room.simulation;if(!sim)continue;
  const players=[...room.values()].filter(p=>p.modern&&p.state).map(p=>({...p.state,ws:p.ws,survival:p.survival}));
  if(!players.length)continue;
  sim.tick(players,(p,amount)=>send(p.ws,{type:'hurt',amount}));
  if(ticks%2===0){const msg={type:'population',day:sim.day,clears:[...sim.sim.clears],rest:sim.sim.rest,mobs:sim.sim.mobs};for(const p of players)send(p.ws,msg);}
  if(ticks%50===0)persist(room);
 }
},100).unref();
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{for(const room of rooms.values())persist(room);process.exit(0)});
wss.on('connection',ws=>{if(wss.clients.size>maxClients){ws.close(1013);return}let room=null,key=null,id=randomUUID(),last=0,lastEdit=0,lastChat=0,lastAction=0,lastLocker=0;const timeout=setTimeout(()=>{if(!room)ws.close(1008)},10000);ws.on('error',()=>{});ws.on('message',raw=>{if(ws.readyState!==WebSocket.OPEN)return;let m;try{m=JSON.parse(raw)}catch{return}if(!m||typeof m!=='object')return;if(!room){if(m.type!=='join'||typeof m.room!=='string'||!/^[a-zA-Z0-9_-]{1,48}$/.test(m.room))return;const preset=hostedPreset(m.preset),vault=preset==='vaults'||preset==='riftlands',wild=vault||preset==='wilds'||preset==='homestead';
if(needsContentPack(preset)&&(m.contentPack!==CONTENT_PACK||m.snapshot!==1)){send(ws,{type:'room-incompatible',reason:'This world requires the matching content pack and terrain snapshots'});ws.close(1008,'Incompatible content pack');return}
const roomName=contentRoomName(preset,m);if(!roomName){ws.close(1008,'Invalid content room');return}
if(wild&&(!Number.isSafeInteger(m.seed)||m.protocol!==108)){ws.close(1008);return}
key=wild?preset+'.'+m.seed+'.'+roomName:roomName;
const existing=rooms.get(key),name=guestName(m.name),modern=m.protocol===108;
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
room.set(id,{ws,state:null,name,modern,snapshot:!!frames,survival:m.survival===true,locker});
const welcome={type:'welcome',trees:true,protocol:108,id,players:[...room].filter(([k,p])=>k!==id&&p.state).map(([id,p])=>({id,name:p.name,...p.state}))};
if(needsContentPack(preset)){welcome.contentPack=CONTENT_PACK;welcome.preset=preset;}
if(frames){welcome.snapshot=1;welcome.count=edits.size;}
if(locker)welcome.locker=LOCKER_VERSION;
if(room.construction)welcome.construction=CONSTRUCTION_VERSION;
send(ws,welcome);
// Queue an entire bounded snapshot in one event-loop turn. A live edit can
// only be broadcast after the snapshot-end frame, never between its chunks.
if(frames){for(const frame of frames){if(ws.readyState!==WebSocket.OPEN||ws.bufferedAmount>4*1024*1024){ws.close(1013,'Snapshot backpressure');return}ws.send(JSON.stringify(frame));}}
else{for(const [pos,name] of edits){if(ws.readyState!==WebSocket.OPEN||ws.bufferedAmount>4*1024*1024){ws.close(1013,'Snapshot backpressure');return}ws.send(JSON.stringify({type:'edit',pos,name}));}}
return}if(m.type==='build-status'||m.type==='build-edit'){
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
  const invalid=checkConstruction(m,room.simulation.read);
  if(invalid){reject(invalid);return}
  if(!worlds.edit(key,m,true)){reject('World edit limit reached');return}
  const receipt=receipts.record(key,m.id,{type:'build-receipt',id:m.id,status:'accepted',pos:m.pos,name:m.name});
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
 try{if(worlds.edit(key,m))broadcast(room,{type:'edit',pos:m.pos,name:m.name});else reject();}catch{console.error('World edit save failed');ws.close(1011,'World save unavailable');}
 return}if(m.type!=='position'||Date.now()-last<45)return;const {x,y,z,yaw}=m;if(![x,y,z,yaw].every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<1e7))return;last=Date.now();const state={x,y,z,yaw,name:room.get(id).name};room.get(id).state={...state,heldFood:room.get(id).survival&&allowedFood.has(m.heldFood)?m.heldFood:null};broadcast(room,{type:'position',id,...state},ws)});ws.on('close',()=>{clearTimeout(timeout);if(room){room.delete(id);broadcast(room,{type:'leave',id});if(!room.size){persist(room);rooms.delete(key)}}})});
server.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('UGN Craft listening'));
