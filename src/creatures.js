import {deepGround} from './abyss.js';
import {pickCreature} from './creature-pick.js';
import {contactShadows} from './contact-shadows.js';
import {vaultFor} from './vaults.js';
import {rig,animate} from './animation.js';
import {occludes} from './encounters.js';
import {animals} from './animals.js';
import {hostiles} from './hostiles.js';
import {population,hostileNames} from './population.js';
import {husbandryIntent} from './husbandry.js';
import {insideArea} from './world-library.js';
import {installHostileWarning} from './hostile-warning.js';
export function creatureController({profile,scene,world,blocks,camera,seed,preset,survival,network,inv,drops,damage,limit,freshTitle,onVictory,notice=()=>{}}){
 const animal=animals(scene,world,blocks,camera,drops.spawn,profile.frontier),enemy=hostiles(scene);
 const shadows=contactShadows(scene,world,blocks,camera);
 const key=profile.key('ugncraft-mobs-v1'),visuals=new Map();let state,day=null,frame=[],timer=0,saveTime=0;
 if(!profile.online&&!freshTitle)try{state=JSON.parse(localStorage.getItem(key)||'null')}catch{}
 function ground(x,z,hint){
  x=Math.round(x);z=Math.round(z);if(!insideArea(x,z,limit))return null;
  if(profile.abyss&&Number.isFinite(hint))return deepGround((a,y,b)=>blocks[world.get([a,y,b].join(','))],x,z,hint);
  for(let y=55;y>=-9;y--){
   const b=blocks[world.get([x,y,z].join(','))];if(!b||b.shape)continue;
   return /Water|Lava|Log|Leaves/.test(b.name)?null:y+.5;
  }return null;
 }
 const solid=(x,y,z)=>occludes(blocks[world.get([x,y,z].join(','))]);
 const alert=survival?installHostileWarning(camera,solid):null;
 const sim=profile.online?null:population({state,seed,ground,solid,frontier:profile.frontier,living:preset==='living',wild:profile.wild,vault:profile.vault,homestead:profile.homestead,riftlands:profile.crownlands?'crownlands':profile.riftlands,abyss:profile.abyss});
 function save(){if(sim&&!freshTitle)try{localStorage.setItem(key,JSON.stringify(sim.snapshot()))}catch{}}
 if(sim&&!freshTitle){addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})}
 function reward(m){
  if(m.boss)onVictory?.(m);
  if(m.consume){const n=inv.stock.get(m.consume)||0;if(!n)return;inv.stock.set(m.consume,n-1);inv.refresh()}
  for(const name of m.items)if(m.at)drops.spawn(m.at,name,0x9cc5b5);else inv.collect(name);
 }
 let clears=[],rest={};
 profile.onRoomLost=()=>{if(profile.online){frame=[];day=null;clears=[];rest={};for(const [id,v] of visuals){v.dispose?.();scene.remove(v.g);visuals.delete(id)}shadows(visuals,1);alert?.(0,[],true)}};
 profile.receive=m=>{
  if(m.type==='population'&&Array.isArray(m.mobs)){frame=m.mobs.filter(v=>v&&typeof v.kind==='string'&&[v.x,v.y,v.z].every(Number.isFinite)).slice(0,48);day=Number.isFinite(m.day)?m.day:null;clears=Array.isArray(m.clears)?m.clears:[];rest=m.rest&&typeof m.rest==='object'?m.rest:{}}
  if(m.type==='hurt'&&survival)damage(m.amount);
  if(m.type==='reward')reward(m);
  if(m.type==='pulse')profile.pulse?.(m.pos);
 };
 function update(dt,light,paused=false){
  if(sim){
   timer+=dt;saveTime+=dt;
   if(timer>=.1){
    const held=inv.selectedItem?.name??(inv.selected===null?null:blocks[inv.selected]?.name);
    const heldFood=survival&&!paused&&!profile.inventoryLocked?.()&&held&&inv.stock.get(held)>0?held:null;
    sim.step(timer,[{...camera.position,survival,heldFood}],light,(_,n)=>damage(n));timer=0
   }
   if(saveTime>2){saveTime=0;save()}
   frame=sim.mobs.map(m=>sim.lured.has(m.id)?{...m,lured:true}:m);
  }
  const active=new Set();
  for(const m of frame){
   if(Math.hypot(camera.position.x-m.x,camera.position.z-m.z)>55)continue;
   active.add(m.id);let v=visuals.get(m.id);
   if(!v){v=(vaultFor(m)||hostileNames.includes(m.kind)?enemy:animal)(m);if(!v)continue;rig(v,m);v.base=v.g.scale.x/(m.baby?.5:1);visuals.set(m.id,v)}
   v.m=m;v.g.scale.setScalar(v.base*(m.baby?.5:1));animate(v,m,dt);
  }
  for(const [id,v] of visuals)if(!active.has(id)){v.dispose?.();scene.remove(v.g);visuals.delete(id)}
  shadows(visuals,light);alert?.(dt,frame,paused);
 }
 function focusHit(ray,range){return pickCreature(ray,visuals.values(),range)}
 function focus(ray,range){return focusHit(ray,range)?.creature}
 function interact(ray,range,action,tool){
  const target=focus(ray,range);
  if(!target)return false;
  const intent=action==='use'?husbandryIntent(target,tool):null;
  if(action==='use'&&!intent)return false;
  const msg={type:'interact',id:target.id,action,tool};
  if(intent){
    if(intent.reason){notice(intent.reason);return true}
    if(profile.inventoryLocked?.()||intent.consume&&!(inv.stock.get(intent.consume)>0)){notice('Selected resource unavailable');return true}
   }
  if(sim){
   const result=sim.act({...camera.position,survival},msg);
   if(!result){if(intent){notice('Animal out of reach or blocked');return true}return false}
   reward(result);save();
   if(intent)notice(intent.product?'Collected '+intent.product:target.kind+' fed · Find another adult');
  }else network.send?.(msg);
  return true;
 }
 return {update,focus,focusHit,interact,flush:save,get clears(){return sim?[...sim.clears]:clears},get rest(){return sim?.rest||rest},get day(){return day},positions:()=>frame};
}
