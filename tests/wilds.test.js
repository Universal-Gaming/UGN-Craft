import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene} from 'three';
import {wilds,wildBlocks,wildItems,wildRecipes} from '../src/wilds.js';
import {generateChunk,blocks} from '../src/world.js';
import {population} from '../src/population.js';
import {animals} from '../src/animals.js';
import {rig,animate} from '../src/animation.js';
import {miningRule} from '../src/mining.js';
import {items} from '../src/items.js';
import {craftRecipe,recipes} from '../src/recipes.js';
import {saveProfile} from '../src/save-profile.js';
test('all Starfall biomes generate forage and mineable seams on fixed seeds',()=>{
 const seen=new Set();
 for(let x=-6;x<=6;x++)for(let z=-1;z<=1;z++){
  const area=generateChunk(42,x,z,'wilds');
  for(const id of area.values())seen.add(blocks[id].name);
  if(!z)assert.deepEqual(area,generateChunk(42,x,z,'wilds'));
 }
 for(const w of wilds)for(const key of [w.stone,w.plant,w.ore])assert.ok(seen.has(key),key);
});
test('all 36 entries and 16 recipes resolve, consume costs and yield exact quantities',()=>{
 const catalog=[...blocks,...items];
 for(const e of [...wildBlocks,...wildItems])assert.equal(catalog.filter(v=>v.name===e.name).length,1,e.name);
 for(const r of wildRecipes){
  assert.ok(recipes.includes(r));const stock=new Map(Object.entries(r.ingredients));
  assert.ok(craftRecipe(r,stock));assert.equal(stock.get(r.output),r.count);
  for(const k of Object.keys(r.ingredients))assert.equal(stock.get(k),0);
  assert.equal(craftRecipe(r,stock),false);
 }
});
for(const w of wilds)test(w.animal+' can spawn, animate, breed, yield material and persist',()=>{
 assert.equal(miningRule({name:w.ore},{name:'Wooden Pickaxe',kind:'Pickaxe'}).drop,w.gem);
 const sim=population({ground:()=>0,wild:true,seed:42});
 const player={x:0,y:1,z:0};
 for(const x of [0,1]){
  const m=sim.spawn(w.animal,x,0),v=animals(new Scene())(m);rig(v,m);animate(v,m,.1);v.g.updateMatrixWorld();
  v.g.traverse(p=>assert.ok(p.matrixWorld.elements.every(Number.isFinite)));
  const use=tool=>sim.act(player,{action:'use',id:m.id,tool});
  assert.deepEqual(use('Shears').items,[w.drop]);assert.equal(use('Shears'),undefined);
  assert.equal(use(w.plant).consume,w.plant);
 }
 sim.step(.1,[player],1,assert.fail);
 const copy=population({ground:()=>0,wild:true,state:JSON.parse(JSON.stringify(sim.snapshot()))});
 assert.equal(copy.mobs.length,3);assert.ok(copy.mobs[2].baby);assert.equal(copy.mobs[2].kind,w.animal);
});
test('same named Classic and Wilds rooms never share caches or progress',()=>{
 for(const host of ['123.discordsays.com','localhost']){
 const get=preset=>saveProfile(new URLSearchParams({server:'ws://localhost',room:'one',frame_id:'1',world_preset:preset}),host,42);
 for(const k of ['checkpointKey','worldKey'])assert.notEqual(get('classic')[k],get('wilds')[k]);
 assert.notEqual(get('classic').key('bag'),get('wilds').key('bag'));
 }
});
