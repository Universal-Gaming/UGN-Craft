// Tidecast: original UGN fishing loop. The activity is personal, just like
// inventory; it never creates world edits or changes the multiplayer protocol.
import {waterName} from './tidewatch.js';
export const waters=['Shallows','Open pool','Deepwater'];
export const fishNames=['River Trout','Silverfin'];
const bounded=n=>Number.isSafeInteger(n)&&n>=0?Math.min(999999,n):0;
const water=waterName;

// Work with the loaded terrain, not the visual mesh (which may be rebuilding).
export function fishingWater(read,x,y,z){
 if(!water(read(x,y,z))||read(x,y+1,z)!==undefined)return null;
 let depth=1;
 while(depth<3&&water(read(x,y-depth,z)))depth++;
 const open=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>water(read(x+a,y,z+b))).length;
 return depth>=3?'Deepwater':open>=3?'Open pool':'Shallows';
}

// Cast access is checked at the aimed cell and again when reeling. Sample
// the line above the real water top; obstructed paths never produce a catch.
export function castAccess(read,solid,eye,point,submerged=false){
 if(submerged)return {reason:'Surface before casting'};
 if(!Array.isArray(point)||point.length!==3||!point.every(Number.isInteger))return {reason:'Aim at an exposed water surface to cast'};
 const [x,y,z]=point,habitat=fishingWater(read,x,y,z);
 if(!habitat)return {reason:'Aim at an exposed water surface to cast'};
 const dx=x-eye.x,dy=y+.52-eye.y,dz=z-eye.z,d=Math.hypot(dx,dy,dz);
 if(!Number.isFinite(d)||d>9)return {reason:'Water is out of casting range'};
 // Exclude the endpoint (the float itself) but include the full path.
 const steps=Math.ceil(d*5);
 for(let i=1;i<steps;i++){
  const t=i/steps;
  if(solid(Math.round(eye.x+dx*t),Math.round(eye.y+dy*t),Math.round(eye.z+dz*t)))return {reason:'Fishing line blocked'};
 }
 return {habitat};
}
export function fishingHint(habitat){
 return habitat==='Shallows'?'River Trout more likely':habitat==='Deepwater'?'Silverfin more likely':'Both species equally likely';
}

export function catchBook(saved){
 const counts=Object.fromEntries(fishNames.map(n=>[n,bounded(saved?.fish?.[n])]));
 const habitats=Object.fromEntries(waters.map(n=>[n,bounded(saved?.waters?.[n])]));
 let streak=0,best=bounded(saved?.best);
 return {
  record(fish,habitat){
   if(!fishNames.includes(fish)||!waters.includes(habitat))return false;
   counts[fish]=bounded(counts[fish]+1);habitats[habitat]=bounded(habitats[habitat]+1);
   streak=bounded(streak+1);best=Math.max(best,streak);return true;
  },
  miss(){streak=0},
  get total(){return Object.values(counts).reduce((a,b)=>a+b,0)},
  get streak(){return streak},
  get complete(){return waters.every(w=>habitats[w]>0)&&fishNames.every(f=>counts[f]>0)},
  snapshot(){return {fish:{...counts},waters:{...habitats},best}}
 };
}
export const biteWindow=3.2;
export function tidecast({random=Math.random,collect=()=>false,book=catchBook()}={}){
 let active=null;
 function cancel(reason='cancelled'){
  if(!active)return null;
  active=null;book.miss();return {type:reason};
 }
 function cast(point,habitat){
  if(active||!Array.isArray(point)||point.length!==3||!point.every(Number.isFinite)||!waters.includes(habitat))return null;
  active={point:[...point],habitat,phase:'wait',remaining:2.6+random()*2.8,duration:0};
  active.duration=active.remaining;
  return {type:'cast'};
 }
 function advance(dt,valid=true){
  if(!active)return null;
  if(!valid)return cancel();
  if(!Number.isFinite(dt)||dt<=0)return null;
  active.remaining=Math.max(0,active.remaining-dt);
  if(active.remaining>0)return null;
  if(active.phase==='wait'){
   active.phase='bite';active.duration=active.remaining=biteWindow;
   return {type:'bite'};
  }
  return cancel('escaped');
 }
 function reel(){
  if(!active)return null;
  if(active.phase!=='bite')return cancel('early');
  const habitat=active.habitat;
  active=null;
  const chance=habitat==='Shallows'?.78:habitat==='Open pool'?.5:.22;
  const fish=random()<chance?fishNames[0]:fishNames[1];
  // A failed inventory grant is never recorded as a catch.
  if(!collect(fish)){book.miss();return {type:'unavailable'}}
  book.record(fish,habitat);return {type:'caught',fish,habitat};
 }
 return {cast,advance,reel,cancel,get active(){return active?{...active,point:[...active.point]}:null},book};
}
