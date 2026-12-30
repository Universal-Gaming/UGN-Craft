import {activityProof,observeActivityProof} from './activity-identity.js';
import {CHEST_VERSION} from './shared-chest-protocol.js';
import {animalFood} from './breeding.js';
import {CONTENT_PACK,contentCompatible,contentRoomFields} from './hosted-content.js';
import {outfit,nameLabel} from './avatar.js';
import {chat} from './chat.js';
import {roomName,guestName} from './session.js';
import {roomConnection,roomActionGate} from './room-connection.js';
import {CONSTRUCTION_VERSION} from './construction-protocol.js';
import {constructionClient} from './construction-client.js';
import {LOCKER_VERSION} from './locker-protocol.js';
import * as THREE from 'three';

export function multiplayer(scene,camera,seed,onEdit=()=>{},profile){
 const params=new URLSearchParams(location.search),insideActivity=params.has('frame_id')&&location.hostname.endsWith('.discordsays.com');
 const endpoint=insideActivity?`wss://${location.host}/.proxy/multiplayer`:(params.get('server')||import.meta.env.VITE_MULTIPLAYER_URL);
 if(!profile?.online)return {ready:true,update(){},edit(){},tryAction(){return 'ok'}};
 const label=document.createElement('div');label.id='ugn-network-status';label.setAttribute('role','status');document.querySelector('#hud').append(label);
 const unavailable={ready:false,update(){},edit(){return false},send(){return false},tryAction(){return 'unavailable'},roster:()=>[],retry(){},phase:'invalid'};
 let url;
 try{url=new URL(endpoint);if(!['ws:','wss:'].includes(url.protocol)||url.username||url.password)throw Error()}
 catch{label.textContent='Invalid multiplayer endpoint · world actions paused';return unavailable}
 const peers=new Map(),geo=new THREE.BoxGeometry(1,1,1),skin=new THREE.MeshLambertMaterial({color:0xcda17e});
 let self=guestName(params.get('name')),selfVerified=false,identitySupported=false;const gate=roomActionGate();
 const foods=new Set(Object.values(animalFood));
 let lastSent=null,lastFood=null,timer=0,heartbeat=0,lockerVersion=false,chestVersion=false,basicEdits=false,farmVersion=false,farmReady=false,incompatible='';
 function setLabel(text,online=false){
  if(label.textContent!==text)label.textContent=text;
  label.classList.toggle('online',online);
 }
 function summarize(){
  const names=[...peers.values()].map(p=>p.name+(p.verified?' (Discord)':''));
  setLabel('Online: '+(names.length+1)+(names.length?' · '+names.join(', '):'')+(profile.construction===CONSTRUCTION_VERSION?' · Precision builds':' · Basic builds')+(insideActivity?(selfVerified?' · Discord verified':' · Guest identity'):''),true);
 }
 function remove(id){
  const p=peers.get(id);if(!p)return;
  scene.remove(p.group);p.outfit.dispose();p.tag.material.map.dispose();p.tag.material.dispose();peers.delete(id);
 }
 function renamePeer(p,name,verified){
  name=guestName(name);
  if(p.name===name&&p.verified===verified)return;
  p.group.remove(p.tag);p.tag.material.map.dispose();p.tag.material.dispose();
  p.name=name;p.verified=verified;p.tag=nameLabel(name+(verified?' ✓':''));p.group.add(p.tag);p.outfit.color.copy(outfit(name));
  if(connection.ready)summarize();
 }
 function position(m){
  if(![m.x,m.y,m.z,m.yaw].every(n=>Number.isFinite(n)&&Math.abs(n)<1e7)||typeof m.id!=='string')return;
  let p=peers.get(m.id);
  if(!p){
   if(peers.size>=24)return;
   const group=new THREE.Group(),name=guestName(m.name),clothes=new THREE.MeshLambertMaterial({color:outfit(name)}),limbs=[];
   function part(material,x,y,w,h,d){const mesh=new THREE.Mesh(geo,material);mesh.position.set(x,y,0);mesh.scale.set(w,h,d);group.add(mesh);return mesh}
   part(skin,0,0,.45,.45,.45);part(clothes,0,-.55,.55,.65,.3);
   for(const x of [-.16,.16])limbs.push(part(clothes,x,-1.15,.23,.55,.25));
   for(const x of [-.39,.39])limbs.push(part(skin,x,-.55,.18,.65,.22));
   group.position.set(m.x,m.y,m.z);scene.add(group);const tag=nameLabel(name+(m.verified===true?' ✓':''));group.add(tag);
   p={group,target:new THREE.Vector3(),yaw:0,limbs,tag,outfit:clothes,phase:0,name,verified:m.verified===true};
   peers.set(m.id,p);messages.receive('System',name+' joined the world');if(connection.ready)summarize();
  }
  renamePeer(p,m.name??p.name,m.verified===true);p.target.set(m.x,m.y,m.z);p.yaw=m.yaw;
 }
 const messages=chat(text=>connection.send({type:'chat',text}));
 const construction=constructionClient({send:m=>connection.send(m),newId:()=>crypto.randomUUID(),retry:()=>connection.retry(),settled:()=>profile.onLockerState?.()});
 const connection=roomConnection({
  socketFactory:()=>new WebSocket(url),
  join:()=>({type:'join',protocol:108,snapshot:1,construction:CONSTRUCTION_VERSION,basicEdits:1,farm:1,locker:LOCKER_VERSION,chest:CHEST_VERSION,preset:profile.hostedPreset,contentPack:CONTENT_PACK,seed,survival:params.get('mode')==='survival',...contentRoomFields(profile.hostedPreset,roomName(params,seed),crypto.randomUUID()),name:self,...(insideActivity&&activityProof()?{ticket:activityProof()}:{} )}),
  validateWelcome:m=>contentCompatible(profile.hostedPreset,m),
  onState(phase){
   if(phase==='ready'){summarize();construction.ready(profile.construction===CONSTRUCTION_VERSION);if(insideActivity&&identitySupported&&activityProof()&&!selfVerified)connection.send({type:'identity',ticket:activityProof()});profile.onLockerState?.();return}
   if(phase==='incompatible'){setLabel(incompatible+' · world actions paused');return}
   setLabel(({connecting:'Connecting to hosted room',joining:'Joining hosted room',syncing:'Synchronizing terrain',retry:'Disconnected · reconnecting',stopped:'Room suspended'})[phase]+' · world actions paused');
  },
  onSnapshot:entries=>profile.onSnapshot?.(entries),
  onLost(){
   for(const id of peers.keys())remove(id);
   profile.trees=false;profile.construction=0;selfVerified=false;identitySupported=false;lockerVersion=chestVersion=basicEdits=farmVersion=farmReady=false;profile.onRoomLost?.();profile.onLockerState?.();lastSent=null;gate.reset();
  },
  onMessage(m){
   if(m.type==='room-incompatible'){incompatible=typeof m.reason==='string'?m.reason.slice(0,160):'Room needs a compatible client';construction.ready(false);return}
   if(m.type==='build-receipt'){construction.receive(m);return}
   if(m.type==='welcome'){identitySupported=m.identity===1;if(m.self){self=guestName(m.self.name);selfVerified=m.self.verified===true;}profile.construction=m.construction===CONSTRUCTION_VERSION&&m.snapshot===1?CONSTRUCTION_VERSION:0;basicEdits=m.basicEdits===1&&profile.construction===CONSTRUCTION_VERSION;farmVersion=m.farm===1&&basicEdits;farmReady=false;lockerVersion=m.locker===LOCKER_VERSION;chestVersion=m.chest===CHEST_VERSION;profile.trees=m.trees===true;for(const p of Array.isArray(m.players)?m.players:[])position(p);lastSent=null;gate.reset();if(connection.ready){summarize();profile.onLockerState?.()}return}
   if(m.type==='farm-state'&&farmVersion){farmReady=profile.onFarmState?.(m)===true;return}
   if(m.type==='farm-error'){farmReady=false;profile.onFarmError?.(m.reason);return}
   if(m.type==='identity'&&identitySupported){self=guestName(m.name);selfVerified=m.verified===true;summarize();return}
   if(m.type==='peer-identity'){const p=peers.get(m.id);if(p)renamePeer(p,m.name,m.verified===true);return}
   if(['chest-state','chest-receipt','chest-error'].includes(m.type)){if(chestVersion)profile.onChestMessage?.(m);return}
   if(['locker-state','locker-receipt','locker-error'].includes(m.type)){if(lockerVersion)profile.onLockerMessage?.(m);return}
   if(m.type==='edit-rejected'){profile.onRoomRejected?.();connection.retry();return}
   if(['population','reward','hurt','pulse'].includes(m.type)){profile.receive?.(m);return}
   if(m.type==='grove'){profile.onTree?.(m);return}
   if(m.type==='position')position(m);
   else if(m.type==='chat')messages.receive(guestName(m.name),String(m.text||'').slice(0,240));
   else if(m.type==='edit')onEdit(m.pos,m.name);
   else if(m.type==='leave'){const p=peers.get(m.id);if(p)messages.receive('System',p.name+' left the world');remove(m.id);summarize()}
  }
 });
 if(insideActivity)observeActivityProof(ticket=>{if(connection.ready&&identitySupported)connection.send({type:'identity',ticket})});
 connection.start();
 addEventListener('pagehide',()=>connection.stop());
 addEventListener('pageshow',e=>{if(e.persisted)connection.retry()});
 return {
  get ready(){return connection.ready},get construction(){return connection.ready&&profile.construction===CONSTRUCTION_VERSION},get farm(){return connection.ready&&farmVersion&&farmReady},get farmSupported(){return farmVersion},get basicEdits(){return connection.ready&&basicEdits},get buildPending(){return construction.pending},get locker(){return connection.ready&&lockerVersion},get chest(){return connection.ready&&chestVersion},get phase(){return connection.phase},
  retry:()=>connection.retry(),suspend:()=>connection.stop(),roster:()=>connection.ready?[{name:self,self:true,verified:selfVerified},...[...peers.values()].map(p=>({name:p.name,self:false,verified:p.verified}))]:[],
  tryAction:()=>construction.pending?'wait':gate.take(connection.writable,performance.now()),
  build:(edit,callback)=>connection.ready&&profile.construction===CONSTRUCTION_VERSION&&construction.start(edit,callback),
  peers:()=>[...peers.values()].map(p=>p.target),
  send:message=>connection.send(message),
  edit:(pos,name)=>connection.send({type:'edit',pos,name}),
  update(dt,selectedFood=null){
   const heldFood=foods.has(selectedFood)?selectedFood:null;
   timer+=dt;heartbeat+=dt;construction.tick(connection.ready);
   if(timer>=.1){timer=0;
    if(connection.ready){
     const next=[camera.position.x,camera.position.y,camera.position.z,camera.rotation.y];
     if(!lastSent||lastFood!==heldFood||heartbeat>2||next.some((n,i)=>Math.abs(n-lastSent[i])>.025)){
      if(connection.send({type:'position',x:next[0],y:next[1],z:next[2],yaw:next[3],heldFood})){lastSent=next;lastFood=heldFood;heartbeat=0}
     }
    }
   }
   for(const p of peers.values()){
    const moving=p.group.position.distanceToSquared(p.target)>.002;p.phase+=dt*9;
    p.limbs.forEach((l,i)=>l.rotation.x=moving?Math.sin(p.phase+i*Math.PI)*.45:0);
    p.group.position.lerp(p.target,Math.min(1,dt*12));p.group.rotation.y=p.yaw;
   }
  }
 };
}
