import {safePosition} from './checkpoint.js';
import {insideArea} from './world-library.js';

// Reuse the legacy bed array and eye-height offset; never invalidate a stored
// camp merely because its chunk is not loaded. Check only at use/respawn.
export function validCamp(position,limit){
 return Array.isArray(position)&&position.length===3&&position.every(Number.isFinite)&&
  Math.abs(position[0])<999000&&Math.abs(position[2])<999000&&position[1]>=-20&&position[1]<=512&&insideArea(position[0],position[2],limit);
}
export function campSafety(world,blocks,position,limit){
 if(!validCamp(position,limit))return false;
 const [x,y,z]=position;
 if(blocks[world.get([x,y-2.5,z].join(','))]?.name!=='Red Bed'||!safePosition(world,blocks,position,false))return false;
 for(let h=Math.floor(y-1.62+.501);h<=Math.floor(y+.18+.499);h++){
  const block=blocks[world.get([x,h,z].join(','))];
  if(block?.fluid||/Water|Lava/.test(block?.name??''))return false;
 }
 return true;
}
export function campAt(world,blocks,point,limit){
 const [x,y,z]=point,position=[x,y+2.5,z];
 return campSafety(world,blocks,position,limit)?position:null;
}
export function restClock(day,online){
 const dawn=!online&&Math.sin(day*Math.PI*2)<0;
 return {day:dawn?.23:day,message:online?'Camp registered · Room clock unchanged':dawn?'Camp registered · Rested until dawn':'Camp registered · Respawn point set'};
}
