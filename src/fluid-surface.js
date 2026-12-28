// Render-only fluid boundaries. The simulation, saved IDs and voxel occupancy
// remain entirely unchanged. Coordinates are the game's cell centers.
export const fluidKind=b=>b?.name==='Water'||b?.name==='Flowing Water'?'water':b?.name==='Lava'||b?.name==='Flowing Lava'?'lava':null;
const open=b=>!b||!!b.shape||/Leaves$|Glass/.test(b.name);
const at=(world,blocks,x,y,z)=>blocks[world.get(x+','+y+','+z)];
function height(world,blocks,x,y,z,kind){
 const above=at(world,blocks,x,y+1,z);
 if(fluidKind(above)===kind||!open(above))return .5;
 return kind==='water'?.42:.39;
}
// Point samples use the actual rendered recessed top, not rounded occupancy.
// An eye just above the visible surface must not lose air or enter fog.
export function fluidAtPoint(world,blocks,p,offset=0){
 const py=p.y+offset,x=Math.round(p.x),y=Math.round(py),z=Math.round(p.z);
 const kind=fluidKind(at(world,blocks,x,y,z));
 return kind&&py<=y+height(world,blocks,x,y,z,kind)?kind:null;
}
export function fluidFaces(world,blocks,x,y,z){
 const kind=fluidKind(at(world,blocks,x,y,z));if(!kind)return [];
 const h=height(world,blocks,x,y,z,kind),above=at(world,blocks,x,y+1,z),below=at(world,blocks,x,y-1,z);
 const result=[];
 if(open(above)&&fluidKind(above)!==kind)result.push({face:'top',low:h,high:h});
 if(open(below)&&fluidKind(below)!==kind)result.push({face:'bottom',low:-.5,high:-.5});
 for(const [face,dx,dz] of [['east',1,0],['west',-1,0],['south',0,1],['north',0,-1]]){
  const adjacent=at(world,blocks,x+dx,y,z+dz);
  const neighborKind=fluidKind(adjacent);
  if(neighborKind===kind){
   const low=height(world,blocks,x+dx,y,z+dz,kind);
   if(low<h)result.push({face,low,high:h});
  }else if(open(adjacent)||neighborKind)result.push({face,low:-.5,high:h});
 }
 return result;
}
