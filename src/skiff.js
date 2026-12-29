import {waterName} from './tidewatch.js';
import {playerOverlaps,standingSurface,EYE} from './player-collision.js';
import {safePosition} from './checkpoint.js';
export const skiffName='Reed Skiff',skiffEye=1.67,skiffRadius=.72,skiffSpeed=7.2;
const at=(world,blocks,x,y,z)=>blocks[world.get([x,y,z].join(','))]?.name;
export function skiffEnvironment(world,blocks,allowed=()=>true){
 const read=(x,y,z)=>at(world,blocks,x,y,z),overlaps=p=>playerOverlaps(world,blocks,p);
 function floats(x,y,z){
  if(![x,y,z].every(Number.isFinite)||!Number.isInteger(y))return false;
  // Reserve a square around the hull independently of yaw; no clipping
  // narrow shoreline corners, stepping up waterfalls, or unloaded cells.
  for(const dx of [-skiffRadius,0,skiffRadius])for(const dz of [-skiffRadius,0,skiffRadius]){
   if(!allowed(x+dx,z+dz))return false;
   const a=Math.round(x+dx),b=Math.round(z+dz);
   if(!waterName(read(a,y,b))||read(a,y+1,b)!==undefined)return false;
  }
  return !overlaps({x,y:y+skiffEye,z});
 }
 function clearSegment(a,b){
  const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/.16));
  for(let i=1;i<=n;i++){
   const t=i/n,p={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t};
   if(!allowed(p.x,p.z)||overlaps(p))return false;
  }
  return true;
 }
 function clearTransfer(a,b){
  const y=Math.max(a.y,b.y),start={...a,y},end={...b,y};
  return clearSegment(a,start)&&clearSegment(start,end)&&clearSegment(end,b);
 }
 function board(eye,point){
  if(!Array.isArray(point)||point.length!==3||!point.every(Number.isInteger))return {reason:'Aim at open water to launch'};
  const [x,y,z]=point,p={x,y:y+skiffEye,z};
  if(Math.hypot(x-eye.x,z-eye.z)>3.7||Math.abs(p.y-eye.y)>1.8)return {reason:'Move closer to the water'};
  if(!floats(x,y,z))return {reason:'Skiff needs clear, level water'};
  if(!clearTransfer(eye,p))return {reason:'Launch path is blocked'};
  return {pose:{x,y,z},eye:p};
 }
 function landing(eye,y){
  const candidates=[];
  for(let x=Math.round(eye.x)-2;x<=Math.round(eye.x)+2;x++)
  for(let z=Math.round(eye.z)-2;z<=Math.round(eye.z)+2;z++){
   const d=Math.hypot(x-eye.x,z-eye.z);if(d>2.15||!allowed(x,z))continue;
   const top=standingSurface(world,blocks,{x,y:eye.y,z},y-.5,y+1.5);
   if(top===null)continue;
   const p={x,y:top+EYE,z};
   if(Math.abs(p.y-eye.y)>1.5||!safePosition(world,blocks,[p.x,p.y,p.z],true))continue;
   if(waterName(read(x,Math.round(top+.1),z))||/Lava/.test(read(x,Math.round(top+.1),z)||''))continue;
   const support=read(x,Math.round(top-.1),z);
   if(/Lava|Cactus|Magma|Fire/.test(support||''))continue;
   if(clearTransfer(eye,p))candidates.push({p,d});
  }
  candidates.sort((a,b)=>a.d-b.d);return candidates[0]?.p??null;
 }
 return {floats,board,landing};
}
export function afloatCheckpoint(checkpoint,owned,env){
 if(!owned||checkpoint?.skiff!==true||!Array.isArray(checkpoint.position)||checkpoint.position.length!==3||!checkpoint.position.every(Number.isFinite))return false;
 const [x,h,z]=checkpoint.position,y=Math.round(h-skiffEye);
 return Math.abs(h-y-skiffEye)<.015&&env.floats(x,y,z);
}
export function savedSkiffOwned(storage,key){
 try{const rows=JSON.parse(storage.getItem(key)||'[]');return Array.isArray(rows)&&rows.some(row=>Array.isArray(row)&&row[0]===skiffName&&Number.isSafeInteger(row[1])&&row[1]>0)}catch{return false}
}
export function rowSkiff(p,dt,dx,dz,floats){
 if(![dt,dx,dz].every(Number.isFinite)||dt<=0)return p;
 dt=Math.min(.05,dt);
 const n=Math.max(1,Math.hypot(dx,dz));dx/=n;dz/=n;
 const mix=1-Math.exp(-dt*(Math.hypot(dx,dz)>.001?6:10));
 p.vx+=(dx*skiffSpeed-p.vx)*mix;p.vz+=(dz*skiffSpeed-p.vz)*mix;
 const steps=Math.max(1,Math.ceil(Math.hypot(p.vx,p.vz)*dt/.12));
 let moved=false;
 for(let i=0;i<steps;i++){
  const x=p.x+p.vx*dt/steps,z=p.z+p.vz*dt/steps;
  if(floats(x,p.y,z)){p.x=x;p.z=z;moved=true}
  else{
   if(floats(x,p.y,p.z)){p.x=x;moved=true}else p.vx=0;
   if(floats(p.x,p.y,z)){p.z=z;moved=true}else p.vz=0;
  }
 }
 if(moved&&Math.hypot(p.vx,p.vz)>.08)p.yaw=Math.atan2(p.vx,p.vz);
 return p;
}
