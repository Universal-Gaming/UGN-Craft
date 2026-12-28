import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
export function connectionMask(world,blocks,shape,[x,y,z]){
 let mask=0;
 for(let i=0;i<4;i++){
  const [dx,dz]=dirs[i],neighbor=blocks[world.get([x+dx,y,z+dz].join(','))];
  if(!neighbor)continue;
  // Gates connect along their actual crossbar, including the rotated states.
  const gate=neighbor.shape==='gate'||neighbor.shape==='gateOpen';
  const full=!neighbor.shape&&!neighbor.fluid&&!/Leaves$|Glass|Water|Lava/.test(neighbor.name);
  if(neighbor.shape===shape||gate&&(neighbor.turn%2===1?i>=2:i<2)||full)mask|=1<<i;
 }
 return mask;
}
export function connectedBatches(batch,world,blocks,geometry){
 const result=[];
 for(const [id,list] of batch){
  const shape=blocks[id]?.shape;
  if(shape!=='fence'&&shape!=='wall'){result.push([id,list,null]);continue}
  const groups=new Map();
  for(const p of list){const mask=connectionMask(world,blocks,shape,p);if(!groups.has(mask))groups.set(mask,[]);groups.get(mask).push(p)}
  for(const [mask,coords] of groups)result.push([id,coords,geometry(shape,mask)]);
 }
 return result;
}
function merge(parts){const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());return g}
const box=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
export function connectedGeometry(){
 const cache=new Map();
 return (shape,mask)=>{
  const key=shape+':'+mask;
  if(!cache.has(key)){
   const fence=shape==='fence',parts=fence?[box(.24,1,.24),box(.30,.10,.30,0,.45,0)]:[box(.48,1,.48),box(.54,.09,.54,0,.455,0)];
   for(let i=0;i<4;i++)if(mask&(1<<i)){
    const [dx,dz]=dirs[i],width=fence?.14:.30;
    if(fence)for(const y of [.22,-.18])parts.push(box(dx?.38:width,.13,dz?.38:width,dx*.31,y,dz*.31));
    else parts.push(box(dx?.36:width,.73,dz?.36:width,dx*.32,-.135,dz*.32));
   }
   cache.set(key,merge(parts));
  }
  return cache.get(key);
 };
}
export function gateGeometry(open){
 const parts=[...[-.4,.4].flatMap(x=>[box(.16,1,.18,x,0,0),box(.20,.09,.22,x,.455,0)])];
 if(open){
  for(const x of [-.4,.4])for(const y of [.22,-.18])parts.push(box(.12,.13,.36,x,y,.23));
  for(const x of [-.4,.4])parts.push(box(.12,.52,.10,x,.02,.41));
 }else{
  for(const y of [.22,-.18])parts.push(box(.64,.13,.12,0,y,0));
  for(const x of [-.15,.15])parts.push(box(.08,.53,.10,x,.02,0));
  parts.push(box(.13,.10,.16,0,.02,0));
 }
 return merge(parts);
}
