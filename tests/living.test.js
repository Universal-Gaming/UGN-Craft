import test from 'node:test';
import assert from 'node:assert/strict';
import {blocks,generateChunk} from '../src/world.js';
import {habitats} from '../src/living.js';
import {frontierRegion,validPreset} from '../src/frontier.js';
import {farmState} from '../src/farming.js';
test('all four habitats produce registered deposits in their own chunks',()=>{
 const seen=new Set();
 for(let x=-10;x<=10&&seen.size<4;x++)for(let z=-10;z<=10&&seen.size<4;z++){
  const region=frontierRegion(42,x*16,z*16).name;
  if(seen.has(region))continue;
  const a=generateChunk(42,x,z,'living');
  assert.deepEqual(a,generateChunk(42,x,z,'living'));
  const names=new Set([...a.values()].map(id=>blocks[id].name));
  if(habitats[region].seams.some(n=>names.has(n)))seen.add(region);
 }
 assert.equal(seen.size,4);assert.equal(validPreset('living'),'living');
 assert.equal(validPreset('frontier'),'frontier');
});
test('berries and beets grow and survive a save cycle',()=>{
 for(const food of ['Sweet Berries','Beetroot']){
 const farm=farmState();assert.ok(farm.plant('1,2,3',food,0));
 assert.deepEqual(farmState(farm.snapshot()).harvest('1,2,3',60000),{food,count:3});
 }
});
