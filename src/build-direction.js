// Cardinal turns follow the camera's Y rotation and the legacy shapes:
// turn 0 points north (-Z), then west (-X), south (+Z), east (+X).
export const facingNames=Object.freeze(['North','West','South','East']);
import {slabBaseName} from './slab-state.js';
const directions=['N','W','S','E'];
const shapes=new Set(['stairs','door','doorOpen','gate','gateOpen','trapdoor','trapdoorOpen']);
export const directionalShape=shape=>shapes.has(shape);
export function facingTurn(yaw){return Number.isFinite(yaw)?((Math.round(yaw*2/Math.PI)%4)+4)%4:0;}
export function nextFacing(lock){return lock===null?0:lock===3?null:lock+1}
export function variantName(name,turn){
 if(typeof name!=='string'||!Number.isInteger(turn)||turn<0||turn>3)return name;
 return name.replace(/( \(Open\))?$/,(_,open='')=>' ['+directions[turn]+']'+open);
}
export function canonicalName(name){return typeof name==='string'?slabBaseName(name).replace(/ \[[NWSE]\](?= \(Open\)$|$)/,''):name}
export function baseItemName(name){return canonicalName(name)?.replace(/ \(Open\)$/,'')}
export function facingFromName(name){const m=typeof name==='string'&&name.match(/ \[([NWSE])\](?= \(Open\)$|$)/);return m?directions.indexOf(m[1]):null;}

// Append only, never alter a legacy numeric block ID. Closed and open
// variants use the same canonical geometry and material as their base.
export function directionalVariants(blocks){
 return blocks.filter(b=>directionalShape(b.shape)&&!b.directional).flatMap(b=>directions.map((_,turn)=>({
  ...b,name:variantName(b.name,turn),baseName:b.name,directional:true,turn,internal:true
 })));
}

export function placementFacing(block,yaw,lock,online=false){
 if(online||!block||block.directional||block.open||!directionalShape(block.shape))return null;
 return Number.isInteger(lock)&&lock>=0&&lock<4?lock:facingTurn(yaw);
}
export function placementBlockId(blocks,selected,yaw,lock,online=false,ids=null){
 const block=blocks[selected],turn=placementFacing(block,yaw,lock,online);
 if(turn===null)return selected;
 const name=variantName(block.name,turn),id=ids?ids.get(name):blocks.findIndex(b=>b.name===name);
 return Number.isInteger(id)&&id>=0?id:selected;
}
export function rotateBox(box,turn){
 const [x,y,z,X,Y,Z]=box;
 switch(turn){case 1:return [z,y,-X,Z,Y,-x];case 2:return [-X,y,-Z,-x,Y,-z];case 3:return [-Z,y,x,-z,Y,X];default:return box;}
}

// Cache only the few shape/turn pairs, not a geometry per material.
export function directedGeometry(shapes){
 const cache=new Map();
 return block=>{
  const g=shapes[block?.shape];
  if(!g||!block?.directional||!block.turn)return g;
  const key=block.shape+':'+block.turn;
  if(!cache.has(key))cache.set(key,g.clone().rotateY(block.turn*Math.PI/2));
  return cache.get(key);
 };
}
