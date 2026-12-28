import {chestStore,validChestData,stageStacks,stackRequests,writeStoragePair,commitChestMove} from './storage.js';

// A per-profile personal store, including in hosted rooms. Reads and writes
// existing keys only. A damaged save stays untouched rather than being reset.
export function chestLogistics({storage,stock,stockKey,chestKey,valid,lootFor=()=>null}){
 const lootKey=chestKey+':looted';
 let store=chestStore(),looted=new Set(),blocked='';
 try{
  const saved=JSON.parse(storage.getItem(chestKey)??'[]'),claims=JSON.parse(storage.getItem(lootKey)??'[]');
  if(!validChestData(saved)||!Array.isArray(claims)||!claims.every(pos=>typeof pos==='string'&&/^-?\d+,-?\d+,-?\d+$/.test(pos)))throw Error('damaged');
  store=chestStore(saved);looted=new Set(claims);
 }catch{blocked='Chest data could not be read · existing saves were not changed'}
 const fail=error=>({ok:false,error});
 function check(pos){return blocked?fail(blocked):!valid(pos)?fail('Chest is no longer available'):null}
 function saveError(result){
  if(result.rollbackFailed)blocked='Storage recovery failed · reopen the game before moving items';
  return fail(blocked||'Could not save chest data · nothing moved');
 }
 function prepare(pos){
  const problem=check(pos);if(problem)return problem;
  if(looted.has(pos))return {ok:true};
  let loot;try{loot=lootFor(pos,looted)}catch{return fail('Could not inspect chest supplies')}
  if(!loot)return {ok:true};
  const source=new Map(loot),move=stageStacks(source,store.contents(pos),stackRequests(source));
  if(!move)return fail('Chest supplies could not be added safely');
  const newClaims=new Set(looted).add(pos);
  const saved=writeStoragePair(storage,[[chestKey,JSON.stringify(store.snapshotWith(pos,move.destination))],[lootKey,JSON.stringify([...newClaims])]]);
  if(!saved.ok)return saveError(saved);
  store.save(pos,move.destination);looted=newClaims;return {ok:true};
 }
 function move(pos,direction,requests,removeEmpty=false){
  const prepared=prepare(pos);if(!prepared.ok)return prepared;
  const result=commitChestMove(storage,{store,pos,stock,stockKey,chestKey,direction,requests,removeEmpty});
  if(result.rollbackFailed)return saveError(result);
  return result;
 }
 return {
  prepare,contents:pos=>store.contents(pos),move,
  takeAll(pos){const prepared=prepare(pos);if(!prepared.ok)return prepared;return move(pos,'take',stackRequests(store.contents(pos)))},
  depositMatching(pos){const prepared=prepare(pos);if(!prepared.ok)return prepared;return move(pos,'store',stackRequests(stock,store.contents(pos)))},
  spill(pos){
   const prepared=prepare(pos);if(!prepared.ok)return prepared;
   const requests=stackRequests(store.contents(pos));
   if(!requests.length)return {ok:true,moved:0,types:0};
   return move(pos,'take',requests,true);
  }
 };
}
