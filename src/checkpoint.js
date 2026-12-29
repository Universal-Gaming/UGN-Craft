import {playerOverlaps,playerSupported,RADIUS,EYE,HEAD,EPS} from './player-collision.js';
// Positions are camera eye coordinates, matching playerPhysics's collision box.
const MAX_XZ=999000, MIN_Y=-20, MAX_Y=512;
export function validCheckpoint(value) {
  if(!value||value.skiff!==undefined&&value.skiff!==true||value.climb!==undefined&&value.climb!==true||value.skiff===true&&value.climb===true||!Array.isArray(value.position)||value.position.length!==3||
    !value.position.every(Number.isFinite))return null;
  const [x,y,z]=value.position;
  if(Math.abs(x)>MAX_XZ||Math.abs(z)>MAX_XZ||y<MIN_Y||y>MAX_Y||
    !Number.isFinite(value.yaw)||!Number.isFinite(value.pitch)||
    Math.abs(value.pitch)>1.55||!Number.isFinite(value.day)||value.day<0||value.day>=1)return null;
  return {position:[x,y,z],yaw:Math.atan2(Math.sin(value.yaw),Math.cos(value.yaw)),pitch:value.pitch,day:value.day,...(value.skiff===true?{skiff:true}:value.climb===true?{climb:true}:{})};
}

export function readCheckpoint(storage,key){
  if(!storage)return null;
  try{return validCheckpoint(JSON.parse(storage.getItem(key)||'null'));}catch{return null;}
}
export function writeCheckpoint(storage,key,value){
  const checkpoint=validCheckpoint(value);
  if(!checkpoint||!storage)return false;
  try{storage.setItem(key,JSON.stringify(checkpoint));return true;}catch{return false;}
}

export function safePosition(world,blocks,position,requireGround=true){
 if(!Array.isArray(position)||position.length!==3||!position.every(Number.isFinite))return false;
 const [x,y,z]=position,p={x,y,z};
 if(playerOverlaps(world,blocks,p))return false;
 if(!requireGround)return true;
 for(let a=Math.floor(x-RADIUS+.5+EPS);a<=Math.floor(x+RADIUS+.5-EPS);a++)
 for(let c=Math.floor(z-RADIUS+.5+EPS);c<=Math.floor(z+RADIUS+.5-EPS);c++)
 for(let b=Math.floor(y-EYE+.5+EPS);b<=Math.floor(y+HEAD+.5-EPS);b++)
  if(world.get([a,b,c].join(','))===8)return false;
 return playerSupported(world,blocks,p,.08);
}
