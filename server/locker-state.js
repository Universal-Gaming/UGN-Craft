import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync,renameSync,statSync} from 'node:fs';
import {LOCKER_VERSION,LOCKER_STACK,LOCKER_MEMBERS,validLockerClient,validLockerMove,sameLockerMove,validLockerStacks,validLockerReceipt,lockerScope} from '../src/locker-protocol.js';

// One atomic file per actual game room/preset/seed. No existing world, mob or
// player save is migrated. The latest sequence and receipt for each device
// survive restarts, including rejected operations, so a retry never replays a
// successful withdrawal. Device secrets are hashed, never broadcast.
const hash=token=>createHash('sha256').update(token).digest('hex');
const empty=()=>({version:LOCKER_VERSION,revision:0,stacks:[],receipts:[]});
const validState=s=>!!s&&s.version===LOCKER_VERSION&&Number.isSafeInteger(s.revision)&&s.revision>=0&&
 validLockerStacks(s.stacks)&&Array.isArray(s.receipts)&&s.receipts.length<=LOCKER_MEMBERS&&
 s.receipts.every(e=>Array.isArray(e)&&e.length===2&&validLockerClient(e[0])&&validLockerReceipt(e[1]))&&new Map(s.receipts).size===s.receipts.length;
export function lockerState(dir){
 const folder=dir+'/.lockers';
 const cache=new Map();
 function path(scope){
  const match=typeof scope==='string'&&/^(classic|wilds|vaults|homestead|riftlands|abyss|crownlands)\.(-?\d+)\.([a-zA-Z0-9_-]{1,48})$/.exec(scope);
  if(!match||lockerScope(match[1],Number(match[2]),match[3])!==scope)throw Error('Invalid locker scope');
  return folder+'/'+scope+'.json';
 }
 function load(scope){
  if(cache.has(scope))return cache.get(scope);
  const file=path(scope);let state;
  try{
   if(statSync(file).size>256*1024)throw Error('Locker file too large');
   state=JSON.parse(readFileSync(file,'utf8'));
  }catch(error){if(error.code!=='ENOENT')throw error;state=empty()}
  if(!validState(state))throw Error('Invalid locker file');
  // Limit cached inactive rooms. An evicted file is loaded on next access.
  if(cache.size>=64)cache.delete(cache.keys().next().value);
  cache.set(scope,state);return state;
 }
 function snapshot(scope){
  const state=load(scope);
  return {type:'locker-state',revision:state.revision,stacks:state.stacks.map(e=>[...e])};
 }
 function save(scope,state){
  mkdirSync(folder,{recursive:true});const file=path(scope);
  writeFileSync(file+'.tmp',JSON.stringify(state),{mode:0o600});
  renameSync(file+'.tmp',file);cache.set(scope,state);
 }
 function move(scope,m){
  if(!validLockerClient(m?.client)||!validLockerMove(m))return {error:'Invalid supply transfer',retry:false};
  const state=load(scope),receipts=new Map(state.receipts),client=hash(m.client),previous=receipts.get(client);
  if(previous&&m.seq===previous.seq&&sameLockerMove(m,previous))return {receipt:{...previous},changed:false};
  if(m.seq!==(previous?.seq??0)+1)return {error:'Transfer sequence could not be verified',retry:false};
  if(!previous&&receipts.size>=LOCKER_MEMBERS)return {error:'Room locker device limit reached',retry:false,uncommitted:true};
  const stacks=new Map(state.stacks),n=stacks.get(m.item)??0,next=n+(m.direction==='store'?m.amount:-m.amount);
  const error=next<0?'Not enough supplies in room locker':next>LOCKER_STACK?'Room locker stack is full':null;
  const receipt={seq:m.seq,direction:m.direction,item:m.item,amount:m.amount,accepted:error===null,error};
  if(!error){if(next===0)stacks.delete(m.item);else stacks.set(m.item,next)}
  receipts.set(client,receipt);
  if(!Number.isSafeInteger(state.revision+1))return {error:'Room locker revision limit reached',retry:false,uncommitted:true};
  const nextState={version:LOCKER_VERSION,revision:state.revision+1,stacks:[...stacks],receipts:[...receipts]};
  // Mutation is only published after durable rename; exceptions leave the
  // old state and receipt unchanged. Every accepted or rejected result is
  // recorded, including an empty/insufficient withdrawal.
  save(scope,nextState);
  return {receipt,changed:true};
 }
 return {snapshot,move};
}
