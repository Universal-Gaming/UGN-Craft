import {newWorldId,normalizeWorld,validWorldId} from './world-library.js';

import {worldLibraryKey as library,worldStateKeys as keys} from './world-state.js';

export function copyWorld(storage,sourceId,newId=newWorldId()){
 const written=[];
 try{
  const rows=JSON.parse(storage.getItem(library));
  if(!Array.isArray(rows)||!validWorldId(newId)||rows.some(w=>w?.id===newId))return null;
  const source=normalizeWorld(rows.find(w=>w?.id===sourceId));
  if(!source)return null;
  const names=new Set(rows.map(w=>w?.name));
  let n=1,name;
  do{
   const suffix=n===1?' (copy)':' (copy '+n+')';
   name=source.name.slice(0,48-suffix.length)+suffix;n++;
  }while(names.has(name));
  const copy={...source,id:newId,name,lastPlayed:Date.now()};
  const from=keys(source),to=keys(copy);
  if(to.some(k=>storage.getItem(k)!==null))return null;
  for(let i=0;i<from.length;i++){
   const value=storage.getItem(from[i]);
   if(value===null)continue;
   storage.setItem(to[i],value);written.push(to[i]);
  }
  storage.setItem(library,JSON.stringify([copy,...rows]));
  return copy;
 }catch{
  for(const key of written){try{storage.removeItem(key)}catch{}}
  return null;
 }
}
