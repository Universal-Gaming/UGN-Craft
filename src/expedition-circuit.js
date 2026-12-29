// Personal travel itineraries. Coordinates are snapshots of player-recorded
// locations. No raycast/seed scanning, terrain writes, loot, or experience.
export const MAX_CIRCUIT_STOPS=8;
const modes=['draft','active','paused','complete'];
const copy=p=>({name:p.name,x:p.x,y:p.y,z:p.z});
const separated=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>=6;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const validPosition=p=>!!p&&[p.x,p.y,p.z].every(v=>Number.isFinite(v)&&Math.abs(v)<1_000_000);
const coord=v=>Number.isSafeInteger(v)&&Math.abs(v)<1_000_000;
export function validCircuitStop(p,inside=()=>true){
 return !!p&&typeof p.name==='string'&&p.name.trim()===p.name&&p.name.length>0&&p.name.length<=24&&
  [p.x,p.y,p.z].every(coord)&&Math.abs(p.y)<100_000&&inside(p.x,p.z);
}
export function validCircuit(v,inside=()=>true){
 if(!v||!Array.isArray(v.stops)||v.stops.length>MAX_CIRCUIT_STOPS||!modes.includes(v.mode)||
  !Number.isSafeInteger(v.index)||!Number.isSafeInteger(v.completed)||v.completed<0||v.completed>9999)return false;
 if(!v.stops.every((p,i)=>validCircuitStop(p,inside)&&v.stops.slice(0,i).every(q=>separated(p,q))))return false;
 if(v.mode==='draft')return v.index===0;
 if(v.stops.length<2)return false;
 return v.mode==='complete'?v.index===v.stops.length&&v.completed>0:v.index>=0&&v.index<v.stops.length;
}
export function circuitBook(saved,inside=()=>true){
 let mode='draft',index=0,completed=0,stops=[];
 if(validCircuit(saved,inside)){({mode,index,completed}=saved);stops=saved.stops.map(copy)}
 function add(p){
  if(mode!=='draft'||stops.length>=MAX_CIRCUIT_STOPS||!p||typeof p.name!=='string'||![p.x,p.y,p.z].every(Number.isFinite))return false;
  const q={name:p.name.trim().slice(0,24),x:Math.round(p.x),y:Math.round(p.y),z:Math.round(p.z)};
  if(!validCircuitStop(q,inside)||!stops.every(s=>separated(s,q)))return false;
  stops.push(q);return true;
 }
 const indexOK=i=>Number.isInteger(i)&&i>=0&&i<stops.length;
 function move(i,dir){
  if(mode!=='draft'||!indexOK(i)||![-1,1].includes(dir)||!indexOK(i+dir))return false;
  [stops[i],stops[i+dir]]=[stops[i+dir],stops[i]];return true;
 }
 // Find the lowest-distance open itinerary from the player's current position.
 // At most 8 stops: bounded exhaustive search with branch-and-bound pruning.
 // Keep the original order when it is already equally short.
 function optimize(origin){
  if(mode!=='draft'||stops.length<2||!validPosition(origin))return false;
  const n=stops.length,all=(1<<n)-1;
  let best=stops.reduce((sum,q,i)=>sum+distance(i?stops[i-1]:origin,q),0);
  let order=null;
  function visit(last,mask,length,path){
   if(length>=best-1e-8)return;
   if(mask===all){best=length;order=path;return}
   for(let i=0;i<n;i++)if(!(mask&(1<<i)))visit(stops[i],mask|(1<<i),length+distance(last,stops[i]),[...path,i]);
  }
  visit(origin,0,0,[]);
  if(order)stops=order.map(i=>stops[i]);
  return true;
 }
 function remainingDistance(origin){
  if(!validPosition(origin))return null;
  const pending=stops.slice(index);
  return pending.reduce((sum,q,i)=>sum+distance(i?pending[i-1]:origin,q),0);
 }
 function start(){
  if(stops.length<2||mode==='active')return false;
  if(mode==='complete')index=0;
  mode='active';return true;
 }
 function pause(){if(mode!=='active')return false;mode='paused';return true}
 function step(p,active=true){
  if(!active||mode!=='active'||!p||![p.x,p.y,p.z].every(Number.isFinite))return null;
  const q=stops[index];
  if(Math.hypot(q.x-p.x,q.z-p.z)>3||Math.abs(q.y-p.y)>2.5)return null;
  index++;
  if(index===stops.length){mode='complete';completed=Math.min(9999,completed+1)}
  return {name:q.name,complete:mode==='complete',index};
 }
 return {get mode(){return mode},get index(){return index},get completed(){return completed},
  get stops(){return stops.map(copy)},get target(){return mode==='active'?copy(stops[index]):null},
  get distance(){return stops.reduce((sum,q,i)=>i?sum+distance(stops[i-1],q):0,0)},
  add,move,start,pause,step,optimize,remainingDistance,
  reverse(){if(mode!=='draft'||stops.length<2)return false;stops.reverse();return true},
  remove(i){if(mode!=='draft'||!indexOK(i))return false;stops.splice(i,1);return true},
  edit(){if(mode==='active')return false;mode='draft';index=0;return true},
  clear(){if(mode==='active')return false;stops=[];mode='draft';index=0;return true},
  snapshot(){return {mode,index,completed,stops:stops.map(copy)}}
 };
}
