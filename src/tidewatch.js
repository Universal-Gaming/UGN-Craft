// Bounded aquatic movement and water-column queries. Fish are ambient visual
// wildlife; the existing Tidecast activity remains the source of catches.
export const waterName=name=>name==='Water'||name==='Flowing Water';
export const shoalLimits=[6,10,14];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export function surfaceReading(read,p,max=16){
 const x=Math.round(p.x),z=Math.round(p.z),base=Math.round(p.y);
 if(!waterName(read(x,base,z)))return null;
 for(let i=1;i<=max;i++){
  const above=read(x,base+i,z);
  if(waterName(above))continue;
  if(above!=null)return {kind:'covered',blocks:null};
  return {kind:'surface',blocks:Math.max(0,Math.ceil(base+i-1+.42-p.y))};
 }
 return {kind:'deep',blocks:max};
}
export function shoalClear(at,p){
 // Conservative radius covers the entire small model, including tail.
 return at(p)&&at({...p,x:p.x+.29})&&at({...p,x:p.x-.29})&&
 at({...p,z:p.z+.29})&&at({...p,z:p.z-.29})&&
 at({...p,y:p.y+.15})&&at({...p,y:p.y-.15});
}
export function shoalCandidates(read,at,origin,limit,existing=[]){
 const found=[],cx=Math.round(origin.x),cy=Math.round(origin.y),cz=Math.round(origin.z);
 // Prefer nearby columns, never enumerate the whole voxel map.
 for(let radius=0;radius<=8&&found.length<limit;radius+=2){
  for(let x=-radius;x<=radius&&found.length<limit;x+=2)for(let z=-radius;z<=radius&&found.length<limit;z+=2){
   if(Math.max(Math.abs(x),Math.abs(z))!==radius)continue;
   for(const dy of [0,-1,-2,1,-3,2,-4]){
    const p={x:cx+x,y:cy+dy,z:cz+z};
    if(!waterName(read(p.x,p.y,p.z))||!shoalClear(at,p))continue;
    if(![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>waterName(read(p.x+dx,p.y,p.z+dz))))continue;
    if(existing.some(f=>distance(f,p)<1.7)||found.some(f=>distance(f,p)<1.7))continue;
    found.push(p);break;
   }
  }
 }
 return found;
}
export function swimFish(fish,dt,at){
 if(!Number.isFinite(dt)||dt<=0)return false;
 const step=Math.min(dt,.1)*fish.speed,turn=fish.turn||1;
 for(const offset of [0,.7*turn,-.7*turn,1.5*turn,-1.5*turn,Math.PI]){
  const yaw=fish.yaw+offset,p={x:fish.x+Math.sin(yaw)*step,y:fish.y,z:fish.z+Math.cos(yaw)*step};
  if(shoalClear(at,p)){Object.assign(fish,p,{yaw});return true}
 }
 fish.yaw+=Math.PI;return false;
}
export function keepShoal(fish,origin,at){
 return distance(fish,origin)<=13&&shoalClear(at,fish);
}
