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
