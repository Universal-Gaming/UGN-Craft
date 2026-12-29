import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync,renameSync,statSync} from 'node:fs';
import {CHEST_VERSION,CHEST_TYPES,CHEST_LIMIT,chestPosition,validChestMove,validChestReceipt,validSharedStacks,sameChestMove,validLockerClient} from '../src/shared-chest-protocol.js';
import {LOCKER_STACK,LOCKER_MEMBERS} from '../src/locker-protocol.js';
// Chest content and each device's last receipt commit in ONE atomic file.
// Coordinate keys are anchored to the same namespace as terrain, even in
// legacy Classic rooms; no personal contents or existing locker files migrate.
const empty=()=>({version:CHEST_VERSION,revision:0,chests:[],receipts:[]});
const validState=s=>s?.version===CHEST_VERSION&&Number.isSafeInteger(s.revision)&&s.revision>=0&&Array.isArray(s.chests)&&s.chests.length<=CHEST_LIMIT&&s.chests.every(r=>Array.isArray(r)&&r.length===2&&chestPosition(r[0])&&validSharedStacks(r[1])&&r[1].length>0)&&new Map(s.chests).size===s.chests.length&&Array.isArray(s.receipts)&&s.receipts.length<=LOCKER_MEMBERS&&s.receipts.every(r=>Array.isArray(r)&&r.length===2&&validLockerClient(r[0])&&validChestReceipt(r[1]))&&new Map(s.receipts).size===s.receipts.length;
export function sharedChests(dir){
 const folder=dir+'/.chests',cache=new Map();
 function path(key){if(typeof key!=='string'||! /^(?:(?:wilds|vaults|homestead|riftlands|abyss|crownlands)\.-?\d+\.)?[a-zA-Z0-9_-]{1,48}$/.test(key))throw Error('Invalid chest room');return folder+'/'+key+'.json'}
 function load(key){
  if(cache.has(key))return cache.get(key);
  const file=path(key);let s;
  try{if(statSync(file).size>2*1024*1024)throw Error('Chest file too large');s=JSON.parse(readFileSync(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e;s=empty()}
  if(!validState(s))throw Error('Invalid shared chest data');if(cache.size>=32)cache.delete(cache.keys().next().value);cache.set(key,s);return s;
 }
 function save(key,s){mkdirSync(folder,{recursive:true});const file=path(key);writeFileSync(file+'.tmp',JSON.stringify(s),{mode:0o600});renameSync(file+'.tmp',file);cache.set(key,s)}
 const fail=error=>({error,retry:false,uncommitted:true});
 function snapshot(key,pos){const s=load(key);return {type:'chest-state',pos,revision:s.revision,stacks:new Map(s.chests).get(pos)||[]}}
 function move(key,m,available){
  if(!validLockerClient(m.client)||!validChestMove(m))return fail('Invalid chest transfer');
  const s=load(key),receipts=new Map(s.receipts),client=createHash('sha256').update(m.client).digest('hex'),prior=receipts.get(client);
  // Replay lookup precedes reach/physical chest checks. A player who lost the
  // acknowledgement can recover a committed transfer even after the chest was removed.
  if(prior&&sameChestMove(prior,m))return {receipt:prior,changed:false};
  if(m.seq!==(prior?.seq??0)+1)return {error:'Transfer sequence could not be verified',retry:false};
  if(!prior&&receipts.size>=LOCKER_MEMBERS)return fail('Chest device limit reached');
  const chests=new Map(s.chests),stack=new Map(chests.get(m.pos)),n=stack.get(m.item)||0,next=n+(m.direction==='take'?-m.amount:m.amount);
  const error=!available?'Shared chest is unavailable or out of reach':next<0?'Not enough supplies in chest':next>LOCKER_STACK?'Chest stack is full':next>0&&!stack.has(m.item)&&stack.size>=CHEST_TYPES?'Chest has 64 item types':next>0&&!chests.has(m.pos)&&chests.size>=CHEST_LIMIT?'Room shared chest limit reached':null;
  const receipt={pos:m.pos,seq:m.seq,direction:m.direction,item:m.item,amount:m.amount,accepted:error===null,error};
  if(!error){if(next)stack.set(m.item,next);else stack.delete(m.item);if(stack.size)chests.set(m.pos,[...stack]);else chests.delete(m.pos)}
  if(!Number.isSafeInteger(s.revision+1))return fail('Chest revision limit reached');
  receipts.set(client,receipt);save(key,{version:CHEST_VERSION,revision:s.revision+1,chests:[...chests],receipts:[...receipts]});
  return {receipt,changed:!error};
 }
 return {snapshot,move,hasContents:(key,pos)=>new Map(load(key).chests).has(pos)};
}
