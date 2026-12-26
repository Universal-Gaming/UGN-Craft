import {worldState} from './world-state.js';
const worlds=worldState(process.env.WORLD_DIR||'./worlds');
import {guestName} from '../src/session.js';
import {WebSocketServer,WebSocket} from 'ws';
import {createServer} from 'node:http';
import {randomUUID} from 'node:crypto';
const server=createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/plain'});res.end('UGN Craft multiplayer preview')});
const wss=new WebSocketServer({server,maxPayload:4096});const rooms=new Map();
function send(ws,msg){if(ws.readyState===WebSocket.OPEN&&ws.bufferedAmount<65536)ws.send(JSON.stringify(msg))}
function broadcast(room,msg,except){for(const p of room.values())if(p.ws!==except)send(p.ws,msg)}
wss.on('connection',ws=>{if(wss.clients.size>128){ws.close(1013);return}let room=null,key=null,id=randomUUID(),last=0,lastEdit=0;const timeout=setTimeout(()=>{if(!room)ws.close(1008)},10000);ws.on('error',()=>{});ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}if(!m||typeof m!=='object')return;if(!room){if(m.type!=='join'||typeof m.room!=='string'||!/^[a-zA-Z0-9_-]{1,48}$/.test(m.room))return;key=m.room;if(!rooms.has(key))rooms.set(key,new Map());room=rooms.get(key);if(room.size>=24){room=null;ws.close(1013);return}clearTimeout(timeout);const name=guestName(m.name);room.set(id,{ws,state:null,name});send(ws,{type:'welcome',id,players:[...room].filter(([k,p])=>k!==id&&p.state).map(([id,p])=>({id,name:p.name,...p.state}))});for(const [pos,name] of worlds.get(key))send(ws,{type:'edit',pos,name});return}if(m.type==='edit'){if(Date.now()-lastEdit<80)return;lastEdit=Date.now();if(worlds.edit(key,m)){broadcast(room,{type:'edit',pos:m.pos,name:m.name});try{worlds.flush(key)}catch(e){console.error('World save failed',e.message)}}return}if(m.type!=='position'||Date.now()-last<45)return;const {x,y,z,yaw}=m;if(![x,y,z,yaw].every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<1e7))return;last=Date.now();const state={x,y,z,yaw,name:room.get(id).name};room.get(id).state=state;broadcast(room,{type:'position',id,...state},ws)});ws.on('close',()=>{clearTimeout(timeout);if(room){room.delete(id);broadcast(room,{type:'leave',id});if(!room.size)rooms.delete(key)}})});
server.listen(Number(process.env.PORT||3000),'0.0.0.0');
