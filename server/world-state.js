import {isLocalBuildState} from '../src/slab-state.js';
import {mkdirSync,readFileSync,writeFileSync,renameSync} from 'node:fs';
import {validSnapshotEntry,SNAPSHOT_LIMIT} from '../src/room-snapshot.js';
import {blocks} from '../src/world.js';

const knownNames=new Set(blocks.filter(b=>!isLocalBuildState(b)).map(b=>b.name)),advancedNames=new Set(blocks.filter(isLocalBuildState).map(b=>b.name));
export const advancedName=name=>advancedNames.has(name);
export function validEdit(m,allowAdvanced=false){return !!m&&validSnapshotEntry([m.pos,m.name])&&m.pos.split(',').map(Number).join(',')===m.pos&&(m.name===null||knownNames.has(m.name)||allowAdvanced&&advancedNames.has(m.name));}
export function worldState(dir){
 mkdirSync(dir,{recursive:true});const cache=new Map();
 function path(room){
  if(typeof room!=='string'||! /^(?:(?:wilds|vaults|homestead|riftlands|abyss|crownlands)\.-?\d+\.)?[a-zA-Z0-9_-]{1,48}$/.test(room))throw Error('Invalid room key');
  return dir+'/'+room+'.json';
 }
 function get(room){
  if(!cache.has(room)){
   let data=[];
   try{data=JSON.parse(readFileSync(path(room),'utf8'))}
   catch(error){if(error.code!=='ENOENT')throw error}
   // A missing file is a new room. A corrupted/inaccessible file is NOT.
   // Never create an empty replacement for it or expose a false snapshot.
   if(!Array.isArray(data)||data.length>SNAPSHOT_LIMIT||!data.every(validSnapshotEntry))throw Error('Invalid world file');
   const map=new Map(data);if(map.size!==data.length)throw Error('Duplicate world entries');
   cache.set(room,map);
  }
  return cache.get(room);
 }
 function flush(room){
  const destination=path(room);
  writeFileSync(destination+'.tmp',JSON.stringify([...get(room)]));renameSync(destination+'.tmp',destination);
 }
 return {
  get,flush,
  edit(room,m,allowAdvanced=false){
   if(!validEdit(m,allowAdvanced))return false;
   const map=get(room),had=map.has(m.pos),previous=map.get(m.pos);
   if(!allowAdvanced&&advancedNames.has(previous))return false;
   if(map.size>=SNAPSHOT_LIMIT&&!had)return false;
   map.set(m.pos,m.name);
   try{flush(room)}catch(error){if(had)map.set(m.pos,previous);else map.delete(m.pos);throw error}
   return true;
  }
 };
}
