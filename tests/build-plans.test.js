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
