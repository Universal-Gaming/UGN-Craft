// Companion crop records keep existing terrain arrays and all legacy saves
// unchanged. Terrain is authoritative: orphan records are never exposed.
import {mkdirSync,readFileSync,writeFileSync,renameSync,statSync} from 'node:fs';
import {crops,farmState,readFarmRows,irrigatedPlot} from '../src/farming.js';
import {chestPosition} from '../src/shared-chest-protocol.js';
const LIMIT=384;
export function roomFarm(dir){
 const folder=dir+'/.farms',cache=new Map();
 function path(key){
  if(typeof key!=='string'||!/^(?:(?:wilds|vaults|homestead|riftlands|abyss)\.-?\d+\.)?[a-zA-Z0-9_-]{1,48}$/.test(key))throw Error('Invalid farm room');
  return folder+'/'+key+'.json';
 }
 function load(key){
  if(cache.has(key))return cache.get(key);
  let rows=[];const file=path(key);
  try{if(statSync(file).size>256*1024)throw Error('Farm save too large');rows=readFarmRows(JSON.parse(readFileSync(file,'utf8')))}catch(e){if(e.code!=='ENOENT')throw e}
  if(!rows||rows.length>LIMIT||rows.some(([pos])=>!chestPosition(pos)))throw Error('Invalid farm data');
  if(cache.size>=32)cache.delete(cache.keys().next().value);cache.set(key,rows);return rows;
 }
 function save(key,rows){
  mkdirSync(folder,{recursive:true});const file=path(key);
  writeFileSync(file+'.tmp',JSON.stringify(rows),{mode:0o600});renameSync(file+'.tmp',file);cache.set(key,rows);
 }
 function active(key,read){
  return load(key).filter(([pos,row])=>read(...pos.split(',').map(Number))===crops[row.food]);
 }
 function snapshot(key,read,now=Date.now()){
  return {type:'farm-state',now,rows:active(key,read)};
 }
 // Metadata is saved first for planting; if terrain commit is interrupted,
 // the new record is invisible until the matching crop actually exists.
 function plant(key,pos,food,read,edit,now=Date.now()){
  if(!chestPosition(pos)||!Object.hasOwn(crops,food))return {error:'Invalid crop'};
  const [x,y,z]=pos.split(',').map(Number);
  if(read(x,y,z)!=null||read(x,y-1,z)!=='Farmland')return {error:'Planting space or farmland changed'};
  const previous=load(key),state=farmState(active(key,read).filter(([p])=>p!==pos));
  if(state.snapshot().length>=LIMIT)return {error:'Room crop limit reached'};
  if(!state.plant(pos,food,now,irrigatedPlot(read,x,y-1,z)))return {error:'Crop could not be planted'};
  save(key,state.snapshot());
  try{if(!edit(crops[food])){save(key,previous);return {error:'World edit limit reached'}}}
  catch(e){try{save(key,previous)}catch{}throw e}
  return {food};
 }
 function tend(key,pos,op,read,now=Date.now()){
  const [x,y,z]=pos.split(',').map(Number),name=read(x,y,z);
  if(read(x,y-1,z)!=='Farmland')return {error:'Crop needs farmland underneath'};
  const state=farmState(active(key,read)),crop=state.inspect(pos,name,now);
  if(!crop)return {error:'No synchronized crop here'};
  if(op==='farm-water'){
   const result=state.water(pos,name,now);if(!result.ok)return {error:result.error};
   save(key,state.snapshot());return {food:crop.food,advance:result.advance};
  }
  if(op!=='farm-reap'||crop.seconds)return {error:crop.seconds?'Growing · '+crop.seconds+'s left':'Invalid crop action'};
  if(!state.reap(pos,name,now,()=>true))return {error:'Harvest unavailable'};
  save(key,state.snapshot());return {food:crop.food,count:2};
 }
 function harvest(key,pos,read,now=Date.now()){
  const state=farmState(active(key,read)),name=read(...pos.split(',').map(Number)),crop=state.inspect(pos,name,now);
  return crop?{food:crop.food,count:crop.seconds?1:3}:null;
 }
 function clear(key,pos){
  const rows=load(key);if(!rows.some(([p])=>p===pos))return false;save(key,rows.filter(([p])=>p!==pos));return true;
 }
 return {snapshot,plant,tend,harvest,clear};
}
