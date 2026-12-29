import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene} from 'three';
import {population} from '../src/population.js';
import {animals} from '../src/animals.js';
import {rig,animate} from '../src/animation.js';
import {homesteadFauna,homesteadSpecies} from '../src/homestead-fauna.js';
import {species,notes} from '../src/sightings.js';
import {blocks} from '../src/world.js';
import {items} from '../src/items.js';
for(const [name,rule] of Object.entries(homesteadFauna))test(name+' has unique animated geometry, breeding and gathering in Homestead only',()=>{
 const classic=population({ground:()=>0});assert.equal(classic.spawn(name,0,0),undefined);
 const sim=population({homestead:true,ground:()=>0,random:()=>.5});
 const player={x:0,y:1,z:1,survival:true};const scene=new Scene();
 for(const x of [0,1]){
  const m=sim.spawn(name,x,0),v=animals(scene)(m);
  assert.ok(v.preRigged&&v.hips.length>=2);rig(v,m);animate(v,m,.1);v.g.updateMatrixWorld(true);
  v.g.traverse(p=>assert.ok(p.matrixWorld.elements.every(Number.isFinite)));
  const use=tool=>sim.act(player,{action:'use',id:m.id,tool});
  assert.deepEqual(use(rule.product[0]).items,[rule.product[1]]);assert.equal(use(rule.product[0]),undefined);
  assert.equal(use(rule.food).consume,rule.food);
 }
 sim.step(.1,[player],1,assert.fail);
 assert.equal(sim.mobs.length,3);assert.ok(sim.mobs.some(m=>m.baby&&m.kind===name));
 const copy=population({homestead:true,ground:()=>0,state:JSON.parse(JSON.stringify(sim.snapshot()))});
 assert.equal(copy.mobs.length,3);assert.equal(copy.mobs[0].kind,name);
 assert.ok(species({homestead:true}).includes(name));assert.ok(!species({}).includes(name));
 assert.ok(notes(name).includes(rule.food));
 const names=new Set([...blocks,...items].map(b=>b.name));
 assert.ok([rule.food,rule.product[1],...rule.loot].every(n=>names.has(n)));
});
test('regional spawning and skittish Suncrest flee while the correct food calms an unstartled bird',()=>{
 assert.equal(homesteadSpecies('Tideglass Fen'),'Mossback');assert.equal(homesteadSpecies('Sunveil Steppe'),'Suncrest');
 const sim=population({homestead:true,ground:()=>0,random:()=>0,seed:42});
 const m=sim.spawn('Suncrest',0,0);const player={x:0,y:1,z:1,survival:true};
 sim.step(.1,[player],1,assert.fail);assert.ok(m.flee>0);assert.ok(m.z<0);
 m.flee=0;player.heldFood='Sunspike';sim.step(.1,[player],1,assert.fail);assert.ok(sim.lured.has(m.id));assert.equal(m.flee,0);
 sim.step(1,[{x:10,y:1,z:10,survival:true}],1,assert.fail);assert.ok(sim.mobs.length>=2);assert.ok(sim.mobs.every(m=>Object.hasOwn(homesteadFauna,m.kind)));
});
