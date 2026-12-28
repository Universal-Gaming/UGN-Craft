import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chestStore,validChestData,stageStacks,stackRequests,writeStoragePair,commitChestMove} from '../src/storage.js';
const pos='0,43,7',ck='existing-chests',sk='existing-stock';
function fixture(){
 const initial=[[pos,[['Bread',3],['Torch',8],['Legacy Relic',1]]],['4,5,6',[['Coal',7]]]];
 const store=chestStore(initial),stock=new Map([['Bread',10],['Coal',5]]);
 const values=new Map([[ck,JSON.stringify(initial)],[sk,JSON.stringify([...stock])]]);
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 return {initial,store,stock,values,storage,move:(direction,requests,removeEmpty=false)=>commitChestMove(storage,{store,stock,pos,chestKey:ck,stockKey:sk,direction,requests,removeEmpty})};
}
test('stage validates every request before touching live maps and protects integer limits',()=>{
 const a=new Map([['Bread',5],['Stone',1]]),b=new Map([['Bread',2],['Stone',Number.MAX_SAFE_INTEGER]]);
 const before=[...a];
 assert.equal(stageStacks(a,b,[['Bread',2],['Stone',1]]),null);
 assert.equal(stageStacks(a,b,[['Bread',2],['Bread',2]]),null);
 assert.equal(stageStacks(a,a,[['Bread',2]]),null);
 assert.equal(stageStacks(a,b,[['Bread',6]]),null);
 assert.deepEqual([...a],before);
 const result=stageStacks(a,b,[['Bread',5]]);
 assert.equal(result.source.has('Bread'),false);assert.equal(result.destination.get('Bread'),7);assert.equal(a.get('Bread'),5);
});
test('deposit matching and take all conserve item counts, leave unrelated chests and legacy names intact',()=>{
 const f=fixture();assert.deepEqual(stackRequests(f.stock,f.store.contents(pos)),[['Bread',10]]);
 assert.deepEqual(f.move('store',stackRequests(f.stock,f.store.contents(pos))),{ok:true,moved:10,types:1});
 assert.deepEqual([...f.stock],[['Coal',5]]);
 assert.equal(f.store.contents(pos).get('Bread'),13);
 assert.equal(f.move('take',stackRequests(f.store.contents(pos))).moved,22);
 assert.equal(f.stock.get('Bread'),13);assert.equal(f.stock.get('Legacy Relic'),1);
 assert.equal(f.store.contents(pos).size,0);
 assert.deepEqual([...f.store.contents('4,5,6')],[['Coal',7]]);
 assert.deepEqual(JSON.parse(f.values.get(sk)),[...f.stock]);
 assert.deepEqual(JSON.parse(f.values.get(ck)),f.store.snapshot());
 assert.equal(f.move('take',[['Bread',1]]).ok,false);
});
test('first or second storage write failure restores exact bytes and leaves live inventory untouched',()=>{
 for(const failKey of [ck,sk]){
  const f=fixture(),before=[...f.values];const write=f.storage.setItem;
  f.storage.setItem=(key,value)=>{if(key===failKey)throw Error('quota');write(key,value)};
  const result=f.move('take',[['Bread',2]]);
  assert.equal(result.ok,false);assert.equal(result.rollbackFailed,false);
  assert.deepEqual([...f.values],before);assert.equal(f.stock.get('Bread'),10);assert.equal(f.store.contents(pos).get('Bread'),3);
 }
});
test('rollback of newly created key removes it, and rollback failure is reported',()=>{
 const f=fixture();f.values.delete(ck);f.storage.setItem=(k,v)=>{if(k===sk)throw Error('quota');f.values.set(k,v)};
 assert.equal(f.move('take',[['Bread',1]]).ok,false);assert.equal(f.values.has(ck),false);
 const g=fixture();g.storage.setItem=()=>{throw Error('quota')};
 assert.equal(writeStoragePair(g.storage,[[ck,'[]'],[sk,'[]']]).rollbackFailed,false);
 let writes=0;g.storage.setItem=(k,v)=>{if(++writes>=2)throw Error('quota');g.values.set(k,v)};
 assert.equal(g.move('take',[['Bread',1]]).rollbackFailed,true);
});
test('breaking a chest only removes it when all contents have safely transferred',()=>{
 const f=fixture();assert.equal(f.move('take',[['Bread',1]],true).ok,false);
 assert.equal(f.store.has(pos),true);assert.equal(f.move('take',stackRequests(f.store.contents(pos)),true).ok,true);
 assert.equal(f.store.has(pos),false);assert.equal(f.stock.get('Torch'),8);
});
test('legacy chest save validates unknown names, but rejects duplicate and damaged entries without repair',()=>{
 const f=fixture();assert.equal(validChestData(f.initial),true);
 assert.equal(validChestData([[pos,[['Bread',-1]]]]),false);
 assert.equal(validChestData([[pos,[['Bread',1],['Bread',2]]]]),false);
 assert.equal(validChestData([f.initial[0],f.initial[0]]),false);
 assert.equal(validChestData({}),false);
});
