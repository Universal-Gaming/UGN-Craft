import test from 'node:test';
import assert from 'node:assert/strict';
import {recipes,smelting} from '../src/recipes.js';
import {batches,craftBatch} from '../src/batches.js';
test('bulk crafting spends exact ingredients and respects shortcut caps for all recipes',()=>{
 for(const r of [...recipes,...smelting]){
  const supply=new Map(Object.entries(r.ingredients).map(([k,v])=>[k,v*12]));
  const n=batches(r,supply);
  assert.ok(n>=1&&n<=8&&n*r.count<=64);
  assert.ok(craftBatch(r,supply,n));
  assert.equal(supply.get(r.output),n*r.count);
  for(const [k,v] of Object.entries(r.ingredients))assert.equal(supply.get(k),(12-n)*v);
 }
});
test('stale or invalid quantities cannot partially spend or duplicate stock',()=>{
 const r=recipes.find(r=>r.output==='Torch'),s=new Map([['Coal',7],['Stick',3]]);
 assert.equal(batches(r,s),3);
 for(const n of [0,1.5,NaN,4,Infinity,-2])assert.equal(craftBatch(r,s,n),false);
 assert.deepEqual([...s],[['Coal',7],['Stick',3]]);
});
test('ready filtering and exact preview match the bounded actual recipe transaction',async()=>{
 const {availableBatches,batchQuote}=await import('../src/batches.js');
 const r=recipes.find(r=>r.output==='Torch'),stock=new Map([['Coal',7],['Stick',3]]);
 assert.equal(availableBatches(r,stock),3);assert.equal(availableBatches(r,stock,true),0);
 assert.deepEqual(batchQuote(r,2),{quantity:r.count*2,ingredients:Object.entries(r.ingredients).map(([n,v])=>[n,v*2])});
 assert.equal(batchQuote(r,0),null);assert.equal(batchQuote(r,9),null);
 stock.set('Furnace',1);assert.equal(availableBatches(r,stock,true),3);
 assert.ok(craftBatch(r,stock,2));assert.equal(availableBatches(r,stock,true),1);
});
