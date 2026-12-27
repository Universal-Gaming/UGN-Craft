import {point} from './cartography.js';
import {bearing} from './vault-hud.js';

const valid=p=>point(p)&&Number.isFinite(p.y)&&Math.abs(p.y)<1e5;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const copy=({x,y,z})=>({x,y,z});
export function directions(camera,q){
 const flat=bearing(camera,q);
 if(!valid(q))return flat;
 const dy=Math.round(q.y-camera.position.y);
 if(Math.abs(dy)<2)return flat;
 return (flat==='Here'?'':flat+' · ')+Math.abs(dy)+' m '+(dy>0?'above':'below');
}

// A single player-recorded trail. Stop at capacity rather than losing the start.
export function returnTrail(saved){
 let path=Array.isArray(saved?.path)?saved.path.slice(0,512).filter(valid).map(copy):[];
 let mode=path.length&&['record','return','paused'].includes(saved?.mode)?saved.mode:'idle';
 let index=Number.isInteger(saved?.index)&&saved.index>=0&&saved.index<path.length?saved.index:path.length-1;
 function start(p){
  if(!valid(p))return;
  path=[copy(p)];mode='record';index=0;
 }
 function step(p){
  if(!valid(p)||!path.length)return false;
  if(mode==='record'){
   const gap=distance(path.at(-1),p);
   if(gap<2)return false;
   if(gap>16||path.length>=512){mode='paused';return true}
   path.push(copy(p));index=path.length-1;
   if(path.length===512)mode='paused';
   return true;
  }
  if(mode!=='return')return false;
  let moved=false;
  while(index>=0&&distance(path[index],p)<1.65){index--;moved=true}
  if(index<0){mode='arrived';index=0}
  return moved;
 }
 return {
  get mode(){return mode},get path(){return path},get index(){return index},
  get target(){return mode==='return'?path[index]:null},
  start,step,
  retrace(p){if(!path.length)return;mode='return';step(p)},
  pause(){if(path.length)mode='paused'},
  clear(){mode='idle';path=[];index=-1},
  snapshot(){return {mode:mode==='arrived'?'paused':mode,index,path:path.map(copy)}}
 };
}
