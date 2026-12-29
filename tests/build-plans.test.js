import test from 'node:test';
import assert from 'node:assert/strict';
import {anchor,blueprint,inspectPlan,plans} from '../src/build-plans.js';

test('plans face away from the player with unique cells in every orientation',()=>{
 for(const [index] of plans.entries())for(let i=-4;i<=4;i++){
  const a=anchor(index,{x:0,y:2.12,z:0},i*Math.PI/2);
  const cells=blueprint(a,128);
  assert.equal(new Set(cells.map(c=>[c.x,c.y,c.z].join())).size,cells.length);
  assert.ok(cells.every(c=>Math.hypot(c.x,c.z)>=2&&c.y>=1));
  assert.equal(blueprint({...a,y:55},128),null);
 }
 assert.equal(blueprint(anchor(1,{x:0,y:8,z:-127},0),128),null);
 for(const raw of [null,{},[],{turn:4,index:0,x:0,y:3,z:2}])assert.equal(blueprint(raw),null);
});
test('live edits advance, obstruct or reopen a layer without spending materials',()=>{
 const cells=blueprint(anchor(0,{x:0,y:2.12,z:0},0),0);
 const built=['Dirt','Birch Planks','Torch'];
 const inspect=()=>inspectPlan(cells,(_,y)=>built[y-1]);
 assert.equal(inspect().layer[0].have,'Dirt');assert.equal(inspect().done,2);
 built[0]='Cobble';assert.equal(inspect().done,3);
 built[1]=undefined;assert.equal(inspect().needed.get('Planks'),1);
 assert.equal(inspect().layer[0].y,2);
});

import {materialCount,constructionLog} from '../src/build-plans.js';
import {blocks} from '../src/world.js';
import {recipes,smelting} from '../src/recipes.js';
test('expanded builds use obtainable block names and uniquely shaped, bounded plans',()=>{
 assert.equal(plans.length,12);
 for(const plan of plans){
  const ids=new Set(plan.parts.map(p=>p[3]));
  for(const need of ids){
   assert.ok(need==='Planks'||blocks.some(b=>b.name===need),need);
   if(!['Cobble','Dirt'].includes(need))assert.ok([...recipes,...smelting].some(r=>r.output===need),need+' has a crafting or smelting recipe');
  }
  assert.equal(new Set(plan.parts.map(p=>p.slice(0,3).join(','))).size,plan.parts.length);
 }
 const depot=plans[4].parts.map(p=>p[3]);
 for(const need of ['Furnace','Crafting Table','Chest','Lantern'])assert.ok(depot.includes(need));
 assert.ok(plans[5].parts.length>24,'new designs can exceed old ghost capacity');
});
test('materials tally compatible plank stacks, exact utility supplies and valid counts',()=>{
 const stock=new Map([['Oak Planks',4],['Birch Planks',6],['Planks',2],['Glass',3],['Bogus Planks',-5],['Spruce Planks',1.5]]);
 assert.equal(materialCount(stock,'Planks'),12);
 assert.equal(materialCount(stock,'Glass'),3);
 assert.equal(materialCount(stock,'Lantern'),0);
});
test('construction history grants one record per fully matched design and persists',()=>{
 const log=constructionLog([0,0,-1,999,'3']);
 assert.equal(log.count,1);
 const total=plans[4].parts.length;
 assert.equal(log.record(4,total-1,total),false);
 assert.equal(log.record(4,1,1),false);
 assert.equal(log.record(4,total,total),true);
 assert.equal(log.record(4,total,total),false);
 assert.deepEqual(constructionLog(log.snapshot()).snapshot(),[0,4]);
});

test('homestead designs preserve old indices and count placed directional gates',()=>{
 assert.deepEqual(plans.slice(6,9).map(p=>p.name),['Reed paddock','Seed conservatory','Hearth kitchen']);
 const pen=blueprint({index:6,turn:0,x:0,y:1,z:0},128);
 const done=inspectPlan(pen,(x,y,z)=>{
  const need=pen.find(c=>c.x===x&&c.y===y&&c.z===z).need;
  return need==='Oak Fence Gate'?'Oak Fence Gate [W] (Open)':need;
 });
 assert.equal(done.done,pen.length);
 assert.equal(plans[8].parts.filter(p=>p[3]==='Furnace').length,2);
 assert.equal(materialCount(new Map([['Oak Fence Gate',2]]),'Oak Fence Gate'),2);
});
