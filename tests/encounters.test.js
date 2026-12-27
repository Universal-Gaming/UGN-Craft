import test from 'node:test';
import assert from 'node:assert/strict';
import {population} from '../src/population.js';
import {describeCreature} from '../src/creature-focus.js';
import {advance} from '../src/encounters.js';

test('strider telegraphs, misses a dodge, and hits a stationary player once',()=>{
 for(const dodge of [false,true]){
  const sim=population({ground:()=>0}),m=sim.spawn('Strider',0,0);
  const p={x:0,y:1.62,z:1.5,survival:true};let damage=0;
  const tick=()=>sim.step(.1,[p],0,(_,d)=>damage+=d);
  tick();assert.ok(m.wind>0);assert.equal(damage,0);
  if(dodge)p.z=5;
  for(let i=0;i<13;i++)tick();
  assert.equal(damage,dodge?0:4);
 }
});
test('cover stops hits in both directions and melee cannot spam',()=>{
 let wall=true;const sim=population({ground:()=>0,solid:(x,y,z)=>wall&&z===1}),m=sim.spawn('Sentinel',0,0);
 const p={x:0,y:1.62,z:2,survival:true},hit={id:m.id,action:'hit',tool:null};
 assert.equal(sim.act(p,hit),undefined);sim.step(.1,[p],0,assert.fail);assert.ok(!m.wind);
 wall=false;assert.ok(sim.act(p,hit));assert.equal(sim.act(p,hit),undefined);assert.equal(m.hp,10);
});
test('young animals follow an adult and steer away from drops',()=>{
 const sim=population({ground:()=>0}),m=sim.spawn('Cow',0,0,true);
 sim.spawn('Cow',5,0);sim.step(.1,[{x:2,z:1}],1,assert.fail);
 assert.ok(m.x>0);assert.match(describeCreature(m,true).hint,/Grows/);
 const v={x:0,y:0,z:0,yaw:0,id:1};advance(v,1,(_,z)=>z>.8?-4:0);assert.ok(v.x>.5);assert.equal(v.y,0);
});
