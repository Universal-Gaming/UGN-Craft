export const crops={Beetroot:'Beetroot Crop','Sweet Berries':'Sweet Berry Bush',Wheat:'Wheat Crop',Carrot:'Carrot Crop',Potato:'Potato Crop'};
export const CROP_DURATION=60000;
export const WATER_BOOST=20000;
const duration=CROP_DURATION;
export const IRRIGATION_BOOST=15000;
export function irrigatedPlot(read,x,y,z){
 for(let dx=-4;dx<=4;dx++)for(let dz=-4;dz<=4;dz++)if(Math.abs(dx)+Math.abs(dz)<=4&&read(x+dx,y,z+dz)==='Water')return true;
 return false;
}
export function farmState(initial=[]){
 const planted=new Map();
 if(Array.isArray(initial))for(const entry of initial){
  if(!Array.isArray(entry))continue;
  const [pos,crop]=entry;
  if(typeof pos==='string'&&Object.hasOwn(crops,crop?.food)&&Number.isFinite(crop.ready))
   planted.set(pos,{food:crop.food,ready:crop.ready,...(crop.watered===true?{watered:true}:{})});
 }
 function inspect(pos,block,now){
  const crop=planted.get(pos);
  if(!crop||crops[crop.food]!==block||!Number.isFinite(now))return null;
  const remaining=Math.max(0,crop.ready-now);
  return {food:crop.food,seconds:Math.ceil(remaining/1000),stage:remaining===0?2:remaining<=duration/2?1:0,
   progress:Math.max(0,1-remaining/duration),watered:crop.watered===true};
 }
 return {
  inspect,
  canPlant(pos,food){return Object.hasOwn(crops,food)&&!planted.has(pos)},
  plant(pos,food,now,irrigated=false){
   if(!Object.hasOwn(crops,food)||planted.has(pos)||!Number.isFinite(now))return false;
   planted.set(pos,{food,ready:now+duration-(irrigated?IRRIGATION_BOOST:0)});return true;
  },
  reap(pos,block,now,collect){
   const crop=inspect(pos,block,now);
   if(!crop||crop.seconds||!collect(crop.food,2))return false;
   planted.set(pos,{food:crop.food,ready:now+duration});
   return true;
  },
  water(pos,block,now){
   const crop=inspect(pos,block,now);
   if(!crop)return {ok:false,error:'No planted crop here'};
   if(!crop.seconds)return {ok:false,error:'Crop already ripe · harvest it'};
   if(crop.watered)return {ok:false,error:'Already watered this growth cycle'};
   const row=planted.get(pos),advance=Math.min(WATER_BOOST,row.ready-now);
   row.ready-=advance;row.watered=true;
   return {ok:true,advance,food:crop.food};
  },
  // Replace only after the paired material/condition save has succeeded.
  replace(rows){planted.clear();for(const [pos,crop] of rows)planted.set(pos,{...crop})},
  harvest(pos,now,block){
   const crop=planted.get(pos);if(!crop)return null;
   planted.delete(pos);
   if(block!==undefined&&crops[crop.food]!==block)return null;
   return {food:crop.food,count:now>=crop.ready?3:1};
  },
  snapshot(){return [...planted].map(([pos,crop])=>[pos,{...crop}])}
 };
}

// The legacy runtime reader remains tolerant. A service write/portable backup
// must not overwrite duplicate, invalid, or unrecognized stored crop records.
export function readFarmRows(raw){
 if(!Array.isArray(raw))return null;
 const seen=new Set(),rows=[];
 for(const row of raw){
  if(!Array.isArray(row)||row.length!==2)return null;
  const [pos,crop]=row;
  if(typeof pos!=='string'||!/^[-]?\d{1,6},[-]?\d{1,6},[-]?\d{1,6}$/.test(pos)||seen.has(pos)||!crop||typeof crop!=='object'||Array.isArray(crop)||!Object.hasOwn(crops,crop.food)||!Number.isFinite(crop.ready)||crop.ready<0||Object.keys(crop).some(k=>!['food','ready','watered'].includes(k))||Object.hasOwn(crop,'watered')&&typeof crop.watered!=='boolean')return null;
  seen.add(pos);rows.push([pos,{food:crop.food,ready:crop.ready,...(crop.watered?{watered:true}:{})}]);
 }
 return rows;
}
