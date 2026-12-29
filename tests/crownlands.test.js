import test from 'node:test';
import assert from 'node:assert/strict';
import {blocks,generateChunk} from '../src/world.js';
import {wildRegion,crownRegions} from '../src/wilds.js';
import {crownVaults,crownMonuments,floorAt} from '../src/vaults.js';
import {population} from '../src/population.js';
import {items} from '../src/items.js';
import {recipes} from '../src/recipes.js';
import {hostedPreset,needsContentPack} from '../src/hosted-content.js';
import {saveProfile} from '../src/save-profile.js';
test('Crownlands adds two deterministic biomes and two new dungeon passages without changing Riftlands',()=>{
 const names=new Set(),legacy=new Set();
 for(let x=-240;x<240;x+=24)for(let z=-240;z<240;z+=24){names.add(wildRegion(42,x,z,'crownlands').name);legacy.add(wildRegion(42,x,z,true).name)}
 assert.equal(names.size,8);assert.equal(legacy.size,6);for(const r of crownRegions)assert.ok(names.has(r.name)&&!legacy.has(r.name));
 for(const v of crownVaults){
  const cx=Math.floor(v.x/16),cz=Math.floor(v.z/16),chunk=generateChunk(42,cx,cz,'crownlands');
  assert.deepEqual(chunk,generateChunk(42,cx,cz,'crownlands'));
  assert.equal(blocks[chunk.get([v.x,floorAt(42,v),v.z].join(','))]?.name,'Star-Iron Inlay');
  assert.ok([...chunk.values()].every(id=>Number.isInteger(id)&&blocks[id]));
  assert.ok([...generateChunk(42,cx,cz+1,'crownlands').values()].some(id=>blocks[id]?.name==='Vault Cache'));
 }
 assert.equal(hostedPreset('crownlands'),'crownlands');assert.ok(needsContentPack('crownlands'));
 const profile=p=>saveProfile(new URLSearchParams('world_preset='+p+'&room=crew&server=wss://example.org'),'example.org',42);
 assert.notEqual(profile('crownlands').worldKey,profile('riftlands').worldKey);
 assert.notEqual(profile('crownlands').key('stock'),profile('riftlands').key('stock'));
});
test('Crownlands guardian unlock, loot and monument crafting',()=>{
 const sim=population({ground:()=>10,seed:42,wild:true,vault:true,riftlands:'crownlands',random:()=>.5});
 const [first,second]=crownVaults,player=v=>({x:v.x,z:v.z+1,y:11,survival:true});
 sim.step(.1,[player(second)],1,()=>{});assert.ok(!sim.mobs.some(m=>m.kind===second.boss));
 sim.step(.1,[player(first)],1,()=>{});const boss=sim.mobs.find(m=>m.kind===first.boss);assert.ok(boss);
 let reward;for(let i=0;i<20&&!reward?.boss;i++){boss.stun=0;reward=sim.act(player(first),{action:'hit',id:boss.id,tool:'Diamond Sword'})}
 assert.equal(reward.boss,first.boss);assert.ok(reward.items.includes(first.loot));
 sim.step(.1,[player(second)],1,()=>{});assert.ok(sim.mobs.some(m=>m.kind===second.boss));
 for(const v of crownVaults)assert.ok(items.some(i=>i.name===v.loot));
 for(const r of crownMonuments)assert.ok(recipes.includes(r));
});
