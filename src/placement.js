import {slabHalf,slabBaseName,slabStateName} from './slab-state.js';
import {insideArea} from './world-library.js';

// Both the guide and the actual place command use this resolver. It has no
// side effects and preserves the old source-water replacement rule.
export function placementDestination(world,blocks,point,normal,canPlace,limit){
 if(!point||point.length!==3||!point.every(Number.isSafeInteger)||!normal)return null;
 const source=point.join(',');
 if(!world.has(source)||!insideArea(point[0],point[2],limit))return null;
 const axis=blocks[world.get(source)]?.shape==='plant'?[0,1,0]:[normal.x,normal.y,normal.z].map(v=>Math.round(v));
 if(axis.some(v=>!Number.isInteger(v)||Math.abs(v)>1)||axis.reduce((n,v)=>n+Math.abs(v),0)!==1)return null;
 const target=point.map((v,i)=>v+axis[i]),key=target.join(',');
 const reason=!insideArea(target[0],target[2],limit)?'World boundary':!canPlace(...target)?'Too close to you':world.has(key)&&world.get(key)!==8?'Space occupied':null;
 return {target,key,reason,ok:!reason};
}

// Context-sensitive construction uses the same authoritative ray hit for the
// actual edit and the ghost. Normal placement and hosted rooms stay unchanged.
// The only occupied-cell replacement is a matching complementary slab.
const slabIds=new WeakMap();
function findSlab(blocks,name,state){
 if(!slabIds.has(blocks))slabIds.set(blocks,new Map(blocks.map((b,id)=>[b.name,id])));
 return slabIds.get(blocks).get(slabStateName(name,state));
}
export function constructionDestination(world,blocks,point,normal,hitY,selected,canPlace,canPlaceShape,limit,online=false){
 const chosen=blocks[selected];
 if(online||!chosen||slabHalf(chosen)!=='lower'){
  const dest=placementDestination(world,blocks,point,normal,canPlace,limit);
  return dest&&{...dest,placing:selected,previewId:selected,merge:false};
 }
 const adjacent=placementDestination(world,blocks,point,normal,()=>true,limit);
 if(!adjacent||!Number.isFinite(hitY))return null;
 const sourceKey=point.join(','),source=blocks[world.get(sourceKey)],sourceHalf=slabHalf(source);
 const matching=b=>slabHalf(b)&&slabBaseName(b.name)===chosen.name;
 const finish=(target,placing,previewId,merge,occupied=false)=>{
  const key=target.join(',');
  const reason=!insideArea(target[0],target[2],limit)?'World boundary':occupied?'Space occupied':!canPlaceShape(...target,placing)?'Too close to you':null;
  return {target,key,placing,previewId,merge,reason,ok:!reason};
 };
 const upper=findSlab(blocks,chosen.name,'upper'),joined=findSlab(blocks,chosen.name,'joined');
 if(upper===undefined||joined===undefined)return null;
 // Looking directly at the exposed horizontal middle face fills the empty
 // half of this voxel. The outer face instead places in the next cell.
 if(matching(source)&&Math.abs(hitY-point[1])<.002&&(
   sourceHalf==='lower'&&Math.round(normal.y)===1||
   sourceHalf==='upper'&&Math.round(normal.y)===-1)){
  return finish(point,joined,sourceHalf==='lower'?upper:selected,true);
 }
 const target=adjacent.target,axisY=target[1]-point[1];
 const half=axisY<0?'upper':axisY>0?'lower':hitY-target[1]>.000001?'upper':'lower';
 const placing=half==='upper'?upper:selected;
 const existingId=world.get(adjacent.key),existing=blocks[existingId];
 if(matching(existing)&&slabHalf(existing)!==half)return finish(target,joined,placing,true);
 return finish(target,placing,placing,false,world.has(adjacent.key)&&existingId!==8);
}
