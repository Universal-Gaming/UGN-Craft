import test from 'node:test';
import assert from 'node:assert/strict';
import {frontierBlocks,frontierItems,frontierRecipes,frontierRegion,decorateFrontier} from '../src/frontier.js';
import {craftRecipe} from '../src/recipes.js';
import {blocks,generateChunk} from '../src/world.js';
import {items} from '../src/items.js';
test('original content names are unique and recipe inputs and outputs resolve',()=>{
 const catalog=new Set([...blocks,...items].map(e=>e.name));
 for(const e of [...frontierBlocks,...frontierItems])assert.ok(catalog.has(e.name),e.name);
 assert.equal(new Set([...frontierBlocks,...frontierItems].map(e=>e.name)).size,frontierBlocks.length+frontierItems.length);
 for(const r of frontierRecipes)for(const name of [r.output,...Object.keys(r.ingredients)])assert.ok(catalog.has(name),name);
});
test('frontier generation is deterministic, preserves classic terrain, and only emits valid IDs',()=>{
 const classic=generateChunk(42,0,0),a=generateChunk(42,0,0,'frontier'),b=generateChunk(42,0,0,'frontier');
 assert.deepEqual(a,b);assert.deepEqual(classic,generateChunk(42,0,0,'classic'));
 assert.notDeepEqual(classic,a);
 for(const [k,id] of a){const [x,,z]=k.split(',').map(Number);assert.ok(x>=0&&x<16&&z>=0&&z<16);assert.ok(Number.isInteger(id)&&blocks[id]);}
 assert.equal(frontierRegion(42,12,34),frontierRegion(42,12,34));
});
test('frontier lantern requires real resources and consumes the ingredients',()=>{
 const recipe=frontierRecipes.find(r=>r.output==='Stellar Lantern');
 const stock=new Map(Object.entries(recipe.ingredients));
 assert.equal(craftRecipe(recipe,stock),true);assert.equal(stock.get('Stellar Lantern'),1);
 assert.equal(craftRecipe(recipe,stock),false);
});
import {miningRule} from '../src/mining.js';
import {createExpedition,goals,frontierGoals} from '../src/expedition.js';
import {normalizeWorld} from '../src/world-library.js';
test('ore requires a capable tool and returns Frontier resources',()=>{
 for(const [ore,resource] of [['Star-Iron Ore','Star-Iron Fragment'],['Lumicrystal Ore','Lumicrystal Shard']]){
  const block=blocks.find(b=>b.name===ore);
  assert.equal(miningRule(block,{name:'Wooden Pickaxe',kind:'Pickaxe'}).drop,null);
  assert.equal(miningRule(block,{name:'Stone Pickaxe',kind:'Pickaxe'}).drop,resource);
 }
});
test('classic saved world presets default safely; Frontier progress extends the base journal',()=>{
 const base={id:'abcdefgh',name:'My World',seed:42};
 assert.equal(normalizeWorld(base).preset,'classic');
 assert.equal(normalizeWorld({...base,preset:'frontier'}).preset,'frontier');
 const e=createExpedition({},[...goals,...frontierGoals]);
 e.record('collect','Star-Iron Fragment',1);e.record('collect','Lumicrystal Shard',2);e.record('craft','Stellar Lantern');e.record('place','Stellar Lantern');
 assert.ok(e.entries.filter(g=>frontierGoals.some(f=>f.id===g.id)).every(g=>g.done));
 assert.equal(e.complete,false);
});

import {displayName,nameMatches} from '../src/content-names.js';
test('legacy content names get distinct visible labels without changing canonical save keys',()=>{
 assert.equal(displayName('Netherite Pickaxe'),'Voidsteel Pickaxe');
 assert.equal(displayName('Redstone Dust'),'Flux Powder');
 assert.ok(nameMatches('Redstone Dust','flux'));
 assert.ok(nameMatches('Redstone Dust','redstone'));
 const names=[...blocks,...items].map(b=>displayName(b.name));
 assert.equal(new Set(names).size,names.length);
 assert.equal(names.filter(n=>/Netherite|Netherrack|Ender Pearl|Purpur|Redstone|Froglight|Nether Wart|Glowstone/i.test(n)).length,0);
});
