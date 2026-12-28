export const crops={Beetroot:'Beetroot Crop','Sweet Berries':'Sweet Berry Bush',Wheat:'Wheat Crop',Carrot:'Carrot Crop',Potato:'Potato Crop'};
const duration=60000;
export function farmState(initial=[]){
 const planted=new Map();
 if(Array.isArray(initial))for(const entry of initial){
  if(!Array.isArray(entry))continue;
  const [pos,crop]=entry;
  if(typeof pos==='string'&&Object.hasOwn(crops,crop?.food)&&Number.isFinite(crop.ready))
   planted.set(pos,{food:crop.food,ready:crop.ready});
 }
 function inspect(pos,block,now){
  const crop=planted.get(pos);
  if(!crop||crops[crop.food]!==block)return null;
  const remaining=Math.max(0,crop.ready-now);
  return {food:crop.food,seconds:Math.ceil(remaining/1000),stage:remaining===0?2:remaining<=duration/2?1:0,
   progress:Math.max(0,1-remaining/duration)};
 }
 return {
  inspect,
  canPlant(pos,food){return Object.hasOwn(crops,food)&&!planted.has(pos)},
  plant(pos,food,now){
   if(!Object.hasOwn(crops,food)||planted.has(pos))return false;
   planted.set(pos,{food,ready:now+duration});return true;
  },
  reap(pos,block,now,collect){
   const crop=inspect(pos,block,now);
   if(!crop||crop.seconds||!collect(crop.food,2))return false;
   planted.get(pos).ready=now+duration;
   return true;
  },
  harvest(pos,now,block){
   const crop=planted.get(pos);if(!crop)return null;
   planted.delete(pos);
   if(block!==undefined&&crops[crop.food]!==block)return null;
   return {food:crop.food,count:now>=crop.ready?3:1};
  },
  snapshot(){return [...planted].map(([pos,crop])=>[pos,{...crop}])}
 };
}
