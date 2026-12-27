// Positions are camera eye coordinates, matching playerPhysics's collision box.
const MAX_XZ=999000, MIN_Y=-20, MAX_Y=512;
export function validCheckpoint(value) {
  if(!value||!Array.isArray(value.position)||value.position.length!==3||
    !value.position.every(Number.isFinite))return null;
  const [x,y,z]=value.position;
  if(Math.abs(x)>MAX_XZ||Math.abs(z)>MAX_XZ||y<MIN_Y||y>MAX_Y||
    !Number.isFinite(value.yaw)||!Number.isFinite(value.pitch)||
    Math.abs(value.pitch)>1.55||!Number.isFinite(value.day)||value.day<0||value.day>=1)return null;
  return {position:[x,y,z],yaw:Math.atan2(Math.sin(value.yaw),Math.cos(value.yaw)),pitch:value.pitch,day:value.day};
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
  const [x,y,z]=position;
  if(!position.every(Number.isFinite))return false;
  const solid=(a,b,c)=>{
    const id=world.get([a,b,c].join(','));
    return id!==undefined&&id!==8&&!blocks[id]?.fluid&&!['button','plate'].includes(blocks[id]?.shape)&&!['Ladder','Scaffolding'].includes(blocks[id]?.name)&&!blocks[id]?.open&&blocks[id]?.shape!=='plant';
  };
  let supported=false;
  for(let a=Math.floor(x-.29+.5);a<=Math.floor(x+.29+.5);a++)
    for(let c=Math.floor(z-.29+.5);c<=Math.floor(z+.29+.5);c++){
      for(let b=Math.floor(y-1.62+.501);b<=Math.floor(y+.18+.499);b++){
        if(solid(a,b,c))return false;
        // Don't resume underwater in survival.
        if(requireGround&&world.get([a,b,c].join(','))===8)return false;
      }
      if(solid(a,Math.floor(y-1.62-.08+.5),c))supported=true;
    }
  return !requireGround||supported;
}
