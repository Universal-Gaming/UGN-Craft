import test from 'node:test';
import assert from 'node:assert/strict';
import {blocks,generateChunk} from '../src/world.js';
import {abyssSites,deepGround,deepHostiles} from '../src/abyss.js';
import {population} from '../src/population.js';
import {farmState,irrigatedPlot,CROP_DURATION,IRRIGATION_BOOST} from '../src/farming.js';
import {createExpedition,farmGoals,recipeGoal} from '../src/expedition.js';
import {plans} from '../src/build-plans.js';
test('Abyss halls and continuous stairs generate below the surface with stable chunk boundaries',()=>{
 for(const seed of [42,88,121])for(const v of abyssSites(seed)){
  const chunks=new Map(),read=(x,y,z)=>{let cx=Math.floor(x/16),cz=Math.floor(z/16),k=cx+','+cz;if(!chunks.has(k))chunks.set(k,generateChunk(seed,cx,cz,'abyss'));return blocks[chunks.get(k).get([x,y,z].join(','))]};
  assert.equal(read(v.x,v.floor,v.z)?.name,v.trim);
  assert.equal(read(v.x,v.floor+1,v.z),undefined);
  assert.equal(read(v.x-4,v.floor+1,v.z+3)?.name,'Vault Cache');
  assert.equal(deepGround(read,v.x,v.z,v.floor+.5),v.floor+.5);
  for(let x=v.x+6;x<=v.entryX;x++){let floor=v.floor+x-v.x-6;assert.equal(read(x,floor,v.z)?.name,v.trim);assert.equal(read(x,floor+1,v.z),undefined);assert.equal(read(x,floor+2,v.z),undefined)}
  for(const [k,area] of chunks)for(const [pos,id] of area){const [x,,z]=pos.split(',').map(Number);assert.equal([Math.floor(x/16),Math.floor(z/16)].join(','),k);assert.ok(blocks[id])}
 }
});
test('deep hostiles spawn only for survival explorers in their own chambers, not on surface or other presets',()=>{
 const sites=abyssSites(42),ground=(x,z,h)=>Number.isFinite(h)?h:10;
 const normal=population({seed:42,ground});assert.equal(normal.spawn(deepHostiles[0],0,0,false,-12),undefined);
 const sim=population({seed:42,ground,abyss:true,random:()=>.5});
 for(const v of sites){
  sim.step(.1,[{x:v.x,y:20,z:v.z,survival:true}],1,()=>{});assert.ok(!sim.mobs.some(m=>m.kind===v.kind));
  sim.step(.1,[{x:v.x,y:v.floor+2,z:v.z,survival:true}],1,()=>{});assert.ok(sim.mobs.some(m=>m.kind===v.kind));
 }
 assert.ok(deepHostiles.every(kind=>sim.mobs.some(m=>m.kind===kind)));
});
test('irrigation speeds new crops, preserves old duration, and farming journal uses actual events',()=>{
 assert.equal(irrigatedPlot((x,y,z)=>x===4&&y===1&&z===0?'Water':null,0,1,0),true);
 assert.equal(irrigatedPlot((x,y,z)=>x===5&&y===1&&z===0?'Water':null,0,1,0),false);
 const farm=farmState();assert.ok(farm.plant('0,1,0','Wheat',100,true));assert.ok(farm.plant('1,1,0','Wheat',100));
 assert.equal(farm.snapshot()[0][1].ready,100+CROP_DURATION-IRRIGATION_BOOST);assert.equal(farm.snapshot()[1][1].ready,100+CROP_DURATION);
 const journal=createExpedition({},farmGoals);journal.record('till','Farmland',6);journal.record('plant','Wheat',6);journal.record('harvest','Wheat',12);journal.record('craft','Bread',3);assert.ok(journal.complete);assert.ok(recipeGoal('hearth'));assert.equal(plans[11].parts.filter(c=>c[3]==='Chest').length,4);
});
