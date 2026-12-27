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
import {items} from '../src/items.js';
import {recipes,smelting,craftRecipe} from '../src/recipes.js';
test('every recipe has registered inputs and output, consumes exactly its ingredients and rejects missing stock',()=>{
 const names=new Set([...blocks,...items].map(b=>b.name));
 for(const r of [...recipes,...smelting]){
  for(const name of [r.output,...Object.keys(r.ingredients)])assert.ok(names.has(name),name);
  const stock=new Map(Object.entries(r.ingredients));
  assert.equal(craftRecipe(r,new Map()),false);
  assert.ok(craftRecipe(r,stock));assert.equal(stock.get(r.output),r.count);
  for(const n of Object.keys(r.ingredients))assert.equal(stock.get(n),0);
 }
});
import {gather,fieldReading,products} from '../src/fieldwork.js';
test('animal products enforce tools, adult status and harvest cooldowns',()=>{
 for(const [name,[tool,product]] of Object.entries(products)){
 const m={spec:{name},baby:true},stock=[];
 const use=()=>gather(m,tool,()=>true,p=>stock.push(p));
 assert.equal(use(),false);m.baby=false;assert.equal(use(),true);assert.equal(use(),false);
 assert.deepEqual(stock,[product]);
 }
});
test('field instruments report world time and spawn direction',()=>{
 assert.match(fieldReading('Clock',{},.25),/12:00/);
 assert.match(fieldReading('Compass',{x:-10,z:10}),/10 blocks E/);
});
import {miningRule,forageDrops} from '../src/mining.js';
import {species} from '../src/animals.js';
test('all mineable block drops and animal loot resolve in inventory',()=>{
 const ids=new Set([...blocks,...items].map(x=>x.name));
 for(const b of blocks){
 const drop=miningRule(b,{kind:'Pickaxe',name:'Diamond Pickaxe'}).drop;
 if(drop)assert.ok(ids.has(drop),drop);
 for(const n of forageDrops(b,()=>0))assert.ok(ids.has(n),n);
 }
 for(const animal of species)for(const name of animal.loot)assert.ok(ids.has(name));
 assert.deepEqual(forageDrops({name:'Gravel'},()=>0),['Flint']);
});
test('fruit keeps its original harvest range and saplings have a separate range',()=>{
 assert.deepEqual(forageDrops({name:'Oak Leaves'},()=>.14),['Apple']);
 assert.deepEqual(forageDrops({name:'Oak Leaves'},()=>.2),['Oak Sapling']);
 assert.deepEqual(forageDrops({name:'Oak Leaves'},()=>.4),[]);
});
