import {EYE,playerOverlaps} from './player-collision.js';
import {fluidAtPoint} from './fluid-surface.js';

export const climbNames=new Set(['Ladder','Scaffolding']);
const cell=n=>Math.floor(n+.5);
const at=(world,blocks,x,y,z)=>blocks[world.get([x,y,z].join(','))]?.name;
const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
// Use the same centered voxel as the legacy climb rule, but include the feet
// so a player may reach the top of the final rung and step onto a landing.
export function climbContact(world,blocks,p){
 if(!finite(p))return null;
 const x=cell(p.x),z=cell(p.z),bottom=cell(p.y-EYE-.055),top=cell(p.y-.30);
 for(let y=top;y>=bottom;y--){
  const name=at(world,blocks,x,y,z);
  if(climbNames.has(name))return name;
 }
 return null;
}
export function climbVelocity(keys){
 const up=keys.has('Space'),down=keys.has('ControlLeft');
 return up===down?0:up?4:-3.2;
}
// Stop at the end of a continuous climbing section instead of repeatedly
// launching into empty air. Collision with terrain is still handled by axis().
export function climbRise(world,blocks,p,delta){
 if(!finite(p)||!Number.isFinite(delta)||delta<=0||!climbContact(world,blocks,p))return 0;
 let accepted=0;
 const n=Math.max(1,Math.ceil(delta/.04));
 for(let i=1;i<=n;i++){
  const next=delta*i/n;
  if(climbContact(world,blocks,{x:p.x,y:p.y+next,z:p.z})){accepted=next;continue}
  let lo=accepted,hi=next;
  for(let k=0;k<8;k++){
   const mid=(lo+hi)/2;
   if(climbContact(world,blocks,{x:p.x,y:p.y+mid,z:p.z}))lo=mid;else hi=mid;
  }
  return lo;
 }
 return accepted;
}
export function safeClimbPosition(world,blocks,position){
 if(!Array.isArray(position)||position.length!==3||!position.every(Number.isFinite))return false;
 const [x,y,z]=position,p={x,y,z};
 return !!climbContact(world,blocks,p)&&!playerOverlaps(world,blocks,p)&&
  ![0,-.75,-1.55].some(offset=>fluidAtPoint(world,blocks,p,offset));
}
export function climbCheckpoint(checkpoint,world,blocks){
 return checkpoint?.climb===true&&safeClimbPosition(world,blocks,checkpoint.position);
}
