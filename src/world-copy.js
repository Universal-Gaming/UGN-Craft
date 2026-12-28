import {newWorldId,normalizeWorld,validWorldId} from './world-library.js';

const library='ugncraft-world-library-v1';
// Never enumerate storage. Only copy known game state for this exact solo ID.
function keys({id,seed,mode}){
 const suffix=':'+seed+':world:'+id;
 const result=['world-v5','atlas-v1','bed','chests','crafting-stock','creative-bar','expedition-v1',
  'farm','starfall-v1','mobs-v1','objective-v1','perk-v1','sightings-v1','survival-bar','survival-stock',
  'build-v1','build-record-v1','honors-v1','tidecast-v1','trials-v1','trail-color-v1','vitals','xp'].map(name=>'ugncraft-'+name+suffix);
 for(const stock of ['crafting-stock','survival-stock']){
  for(const field of ['plan','armor','wear'])result.push('ugncraft-'+stock+suffix+':'+field);
 }
 result.push('ugncraft-chests'+suffix+':looted','ugncraft-checkpoint-v1:'+seed+':'+mode+':world:'+id);
 return result;
}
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
