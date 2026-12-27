import test from 'node:test';
import assert from 'node:assert/strict';
import {farmState,crops} from '../src/farming.js';
for(const [food,block] of Object.entries(crops)){
 test(food+' becomes ripe exactly at 60s and regrows after one harvest',()=>{
  const farm=farmState(),pos='0,1,0';
  farm.plant(pos,food,0);
  const stock=[];
  const collect=(name,count)=>stock.push([name,count]);
  for(const [now,stage,seconds] of [[0,0,60],[30000,1,30],[59999,1,1],[60000,2,0]]){
   const crop=farm.inspect(pos,block,now);
   assert.equal(crop.stage,stage);assert.equal(crop.seconds,seconds);
  }
  assert.equal(farm.reap(pos,block,59999,collect),false);
  assert.equal(farm.reap(pos,block,60000,()=>false),false);
  assert.equal(farm.reap(pos,block,60000,collect),true);
  const restored=farmState(farm.snapshot());
  assert.equal(restored.reap(pos,block,60100,collect),false);
  assert.deepEqual(stock,[[food,2]]);
  assert.deepEqual(restored.harvest(pos,120000,block),{food,count:3});
 });
}
test('stale or malformed rows never turn unrelated blocks into produce',()=>{
 const farm=farmState([null,{},['x',{food:'Carrot',ready:1}],['y',{food:'Diamond',ready:0}]]);
 assert.equal(farm.inspect('x','Stone',2000),null);
 assert.equal(farm.harvest('x',2000,'Stone'),null);
 assert.deepEqual(farm.snapshot(),[]);
});
