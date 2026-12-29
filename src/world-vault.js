import {readIntegrity} from './armor-integrity.js';
import {readFarmRows} from './farming.js';
import {validDepositNotes} from './prospector.js';
import {validCircuit} from './expedition-circuit.js';
import {newWorldId,normalizeWorld,validWorldId} from './world-library.js';
import {validCheckpoint} from './checkpoint.js';
import {worldLibraryKey,worldStateKey,worldStateKeys,worldStateSlots} from './world-state.js';

export const MAX_BACKUP_BYTES=8*1024*1024;
const MAX_STATE_CHARS=4_000_000;
const format='ugncraft-world', version=1;
const fail=error=>({ok:false,error});
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
const short=v=>typeof v==='string'&&v.length>0&&v.length<=128;
const amount=v=>Number.isSafeInteger(v)&&v>=0;
const coordinate=v=>typeof v==='string'&&/^-?\d{1,6},-?\d{1,6},-?\d{1,6}$/.test(v);
const strings=v=>Array.isArray(v)&&v.every(short);
const pairs=(v,key,value)=>Array.isArray(v)&&v.every(p=>Array.isArray(p)&&p.length===2&&key(p[0])&&value(p[1]));
const stock=v=>pairs(v,short,amount);
const hotbar=v=>plain(v)&&Array.isArray(v.slots)&&v.slots.length===9&&v.slots.every(n=>n===null||short(n))&&Number.isInteger(v.active)&&v.active>=0&&v.active<9;
const numbers=v=>plain(v)&&Object.values(v).every(amount);

// Bound depth, size and dangerous property names before handing decoded state
// to any game subsystem. Do not normalize/rewrite payloads; preserve exact saves.
function safeTree(value){
 let nodes=0;
 function visit(v,depth){
  if(++nodes>400_000||depth>16)return false;
  if(v===null||typeof v==='boolean')return true;
  if(typeof v==='number')return Number.isFinite(v);
  if(typeof v==='string')return v.length<=2048;
  if(Array.isArray(v))return v.every(x=>visit(x,depth+1));
  return plain(v)&&Object.entries(v).every(([k,x])=>k.length<=128&&!['__proto__','prototype','constructor'].includes(k)&&visit(x,depth+1));
 }
 return visit(value,0);
}
function validState(slot,raw){
 if(typeof raw!=='string')return false;
 if(slot==='xp')return /^\d+$/.test(raw)&&amount(Number(raw));
 if(['objective-v1','perk-v1','trail-color-v1'].includes(slot))return raw.length<=128;
 let v;try{v=JSON.parse(raw)}catch{return false}
 if(!safeTree(v))return false;
 if(slot.endsWith(':plan'))return Array.isArray(v)&&v.length===4&&typeof v[0]==='boolean'&&short(v[1])&&amount(v[2])&&stock(v[3]);
 if(slot.endsWith(':armor'))return plain(v)&&Object.values(v).every(short);
 if(slot.endsWith(':integrity'))return readIntegrity(v)!==null;
 if(slot.endsWith(':wear')||slot.endsWith('-stock'))return stock(v);
 if(slot.endsWith('-bar'))return hotbar(v)&&(!Object.hasOwn(v,'reserve')||hotbar(v.reserve));
 switch(slot){
  case 'atlas-v1':return plain(v)&&(!Object.hasOwn(v,'deposits')||validDepositNotes(v.deposits))&&(!Object.hasOwn(v,'circuit')||validCircuit(v.circuit));
  case 'world-v5':return pairs(v,coordinate,n=>n===null||short(n));
  case 'bed':return v===null||Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
  case 'chests':return pairs(v,coordinate,stock);
  case 'chests:looted':return Array.isArray(v)&&v.every(coordinate);
  case 'farm':return !!readFarmRows(v);
  case 'starfall-v1':case 'sightings-v1':return strings(v);
  case 'build-record-v1':return Array.isArray(v)&&v.every(amount);
  case 'checkpoint-v1':return !!validCheckpoint(v);
  case 'mobs-v1':return plain(v)&&amount(v.serial)&&Array.isArray(v.mobs)&&v.mobs.length<=48&&v.mobs.every(m=>plain(m)&&short(m.kind)&&['id','x','y','z','hp','yaw'].every(k=>Number.isFinite(m[k])))&&strings(v.clears)&&plain(v.rest);
  case 'expedition-v1':return numbers(v);
  case 'vitals':return plain(v)&&Number.isFinite(v.health)&&Number.isFinite(v.hunger);
  case 'build-v1':return plain(v)&&['index','turn','x','y','z'].every(k=>Number.isSafeInteger(v[k]));
  default:return plain(v);
 }
}
function validMeta(w){
 return plain(w)&&Object.keys(w).length===5&&typeof w.name==='string'&&w.name.trim().length>0&&w.name.length<=48&&Number.isSafeInteger(w.seed)&&
 ['survival','creative'].includes(w.mode)&&['infinite','256','1024','4096'].includes(w.size)&&
 ['classic','frontier','living','wilds','vaults','underdeep','homestead'].includes(w.preset);
}
function library(storage){
 const rows=JSON.parse(storage.getItem(worldLibraryKey)??'[]');
 if(!Array.isArray(rows))throw new Error('World list unreadable');
 return rows;
}
export function readWorldBackup(text){
 if(typeof text!=='string'||text.length>MAX_BACKUP_BYTES||new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)return fail('Backup exceeds the 8 MB file limit.');
 let v;try{v=JSON.parse(text)}catch{return fail('This file is not valid JSON.')}
 if(!plain(v)||v.format!==format||v.version!==version)return fail('This is not a supported UGN Craft world backup.');
 if(Object.keys(v).length!==4||!validMeta(v.world)||!Array.isArray(v.state)||v.state.length>worldStateSlots.length)return fail('The backup world details are invalid.');
 let size=0;const seen=new Set();
 for(const entry of v.state){
  if(!Array.isArray(entry)||entry.length!==2)return fail('The backup contains an invalid save entry.');
  const [slot,raw]=entry;
  if(!worldStateSlots.includes(slot)||seen.has(slot)||typeof raw!=='string')return fail('The backup contains an unknown or duplicate save entry.');
  size+=raw.length;
  if(size>MAX_STATE_CHARS)return fail('This backup contains too much saved data for a browser restore.');
  if(!validState(slot,raw))return fail('The '+slot+' save entry is damaged or unsupported.');
  seen.add(slot);
 }
 return {ok:true,world:v.world,state:v.state};
}
export function createWorldBackup(storage,sourceId){
 try{
  const source=normalizeWorld(library(storage).find(w=>w?.id===sourceId));
  if(!source)return fail('The named world was not found.');
  const {name,seed,mode,size,preset}=source,state=[];
  for(const slot of worldStateSlots){
   const raw=storage.getItem(worldStateKey(source,slot));
   if(raw!==null)state.push([slot,raw]);
  }
  const text=JSON.stringify({format,version,world:{name,seed,mode,size,preset},state});
  const checked=readWorldBackup(text);
  return checked.ok?{ok:true,text,world:checked.world,entries:state.length}:checked;
 }catch{return fail('Could not read the local world save.')}
}
export function restoreWorldBackup(storage,text,newId,now=Date.now()){
 const data=readWorldBackup(text);
 if(!data.ok)return data;
 const written=[];
 try{
  const id=newId??newWorldId(),rows=library(storage);
  if(!validWorldId(id)||rows.some(w=>w?.id===id))return fail('Could not allocate a new world ID. Try again.');
  const names=new Set(rows.map(w=>w?.name));let n=1,name;
  do{const suffix=n===1?' (restored)':' (restored '+n+')';name=data.world.name.slice(0,48-suffix.length)+suffix;n++}while(names.has(name));
  const world={...data.world,id,name,lastPlayed:now};
  if(worldStateKeys(world).some(key=>storage.getItem(key)!==null))return fail('A local save already uses this ID. Try again.');
  for(const [slot,raw] of data.state){
   const key=worldStateKey(world,slot);storage.setItem(key,raw);written.push(key);
  }
  // Catalog commit last: quota errors must never replace existing worlds.
  storage.setItem(worldLibraryKey,JSON.stringify([world,...rows]));
  return {ok:true,world,entries:written.length};
 }catch{
  for(const key of written){try{storage.removeItem(key)}catch{}}
  return fail('Restore failed. Free browser storage and try again. Existing worlds were not replaced.');
 }
}
