import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chestLogistics} from '../src/chest-logistics.js';
const pos='0,43,7',ck='chests',sk='stock';
function fixture(saved='[]',loot='[]'){
 const values=new Map([[ck,saved],[ck+':looted',loot],[sk,'[["Bread",5]]']]);
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 let valid=true,rolls=0;
 const stock=new Map([['Bread',5]]);
 const build=()=>chestLogistics({storage,stock,stockKey:sk,chestKey:ck,valid:()=>valid,lootFor:()=>{rolls++;return [['Bread',3],['Torch',4]]}});
 return {values,storage,stock,build,set valid(v){valid=v},get rolls(){return rolls}};
}
test('cache initialization persists both reward and claim; reopening never grants duplicates',()=>{
 const f=fixture();let model=f.build();assert.equal(model.prepare(pos).ok,true);assert.equal(model.contents(pos).get('Bread'),3);
 assert.equal(model.prepare(pos).ok,true);assert.equal(f.rolls,1);model=f.build();
 assert.equal(model.prepare(pos).ok,true);assert.equal(f.rolls,1);assert.equal(model.contents(pos).get('Bread'),3);
 assert.equal(model.takeAll(pos).moved,7);assert.equal(f.stock.get('Bread'),8);assert.equal(model.takeAll(pos).ok,false);
});
test('cache claim write failure rolls back supplies and allows a safe later retry',()=>{
 const f=fixture(),m=f.build();const before=[...f.values],set=f.storage.setItem;
 f.storage.setItem=(key,value)=>{if(key===ck+':looted')throw Error('quota');set(key,value)};
 assert.equal(m.prepare(pos).ok,false);assert.equal(m.contents(pos).size,0);assert.deepEqual([...f.values],before);
 f.storage.setItem=set;assert.equal(m.prepare(pos).ok,true);assert.equal(m.contents(pos).get('Bread'),3);
});
test('a removed chest or damaged store cannot move items or overwrite the original save',()=>{
 const f=fixture();const m=f.build();m.prepare(pos);const before=[...f.values];f.valid=false;
 assert.equal(m.takeAll(pos).ok,false);assert.equal(m.spill(pos).ok,false);assert.deepEqual([...f.values],before);
 const bad=fixture('{broken');const b=bad.build();assert.equal(b.prepare(pos).ok,false);assert.equal(b.spill(pos).ok,false);assert.equal(bad.values.get(ck),'{broken');
});
test('bulk deposit matching and mining recovery preserve full stacks without collecting a new cache twice',()=>{
 const f=fixture(),m=f.build();m.prepare(pos);
 assert.equal(m.depositMatching(pos).moved,5);
 assert.equal(f.stock.has('Bread'),false);assert.equal(m.contents(pos).get('Bread'),8);
 assert.equal(m.spill(pos).moved,12);assert.equal(f.stock.get('Bread'),8);assert.equal(f.stock.get('Torch'),4);
 assert.equal(m.spill(pos).moved,0);assert.equal(f.rolls,1);
});
