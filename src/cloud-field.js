import {wrap} from './sky-motion.js';
const span=192,cols=6,rows=3;
export const cloudCapacity=cols*rows*7;
// A deterministic, stratified field. Each bank wraps as a whole, never as
// separate puffs, so silhouettes stay intact at long-distance boundaries.
export function cloudField(seed){
 let state=(Math.trunc(seed)^0xa45c28b1)>>>0;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 return Array.from({length:cols*rows},(_,i)=>{
  const x=-span/2+(i%cols+.2+rand()*.6)*span/cols,z=-span/2+(Math.floor(i/cols)+.2+rand()*.6)*span/rows;
  const y=39+Math.round(rand()*12),wide=12+Math.round(rand()*9),deep=6+Math.round(rand()*5),puffs=[];
  const add=(dx,dy,dz,w,h,d)=>puffs.push({dx,dy,dz,w,h,d});
  add(0,0,0,wide,1.25,deep);
  add(-wide*.35,.2,-deep*.1,wide*.48,1.65,deep*.68);
  add(wide*.36,.15,deep*.14,wide*.42,1.55,deep*.74);
  add(-wide*.15,1.3,deep*.04,wide*.63,2,deep*.82);
  add(wide*.23,1.75,-deep*.08,wide*.35,2.1,deep*.58);
  if(rand()>.32)add(-wide*.1,2.8,deep*.06,wide*.32,1.5,deep*.48);
  if(rand()>.65)add(wide*.1,.3,-deep*.5,wide*.5,1.2,deep*.46);
  return {x,y,z,puffs};
 });
}
export function cloudPlacements(field,drift,camera,fogFar){
 const visible=[];
 for(const bank of field){
  const x=wrap(bank.x+drift,camera.x),z=wrap(bank.z,camera.z);
  if(Math.abs(x-camera.x)>fogFar+20||Math.abs(z-camera.z)>fogFar+20)continue;
  for(const {dx,dy,dz,w,h,d} of bank.puffs)visible.push({x:x+dx,y:bank.y+dy,z:z+dz,w,h,d});
 }
 return visible;
}
