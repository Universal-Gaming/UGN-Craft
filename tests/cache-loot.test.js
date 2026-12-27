import test from 'node:test';
import assert from 'node:assert/strict';
import {cacheLoot,takeAll} from '../src/cache-loot.js';
import {chestStore} from '../src/storage.js';
import {items} from '../src/items.js';
import {blocks,generateChunk} from '../src/world.js';
import {structureLayout} from '../src/structures.js';
test('actual survey chests have repeatable bonus supplies, never a second roll',()=>{
 const kinds=new Set(),names=new Set([...blocks,...items].map(b=>b.name));
 for(let x=-8;x<=8&&kinds.size<2;x++)for(let z=-8;z<=8&&kinds.size<2;z++){
  const site=structureLayout(42,x,z);if(!site||kinds.has(site.kind))continue;
  const pos=[...generateChunk(42,x,z,'vaults')].find(([,id])=>blocks[id].name==='Chest')?.[0];
  if(!pos)continue;
  const loot=cacheLoot(42,pos,'vaults',new Set());
  assert.deepEqual(loot,cacheLoot(42,pos,'vaults',new Set()));
  assert.ok(loot.length===6&&loot.every(([n,c])=>names.has(n)&&c>0));
  assert.equal(cacheLoot(42,pos,'vaults',new Set([pos])),null);
  kinds.add(site.kind);
 }
 assert.equal(kinds.size,2);
 assert.equal(cacheLoot(42,'26,50,-26','vaults',new Set()),null);
});
test('take all adds to existing stacks, leaves invalid counts untouched, and cannot double transfer',()=>{
 const store=chestStore(),stock=new Map([['Bread',1]]),chest=new Map([['Bread',3],['Torch',4],['Glass',-1]]);
 assert.equal(takeAll(store,'a',chest,stock),7);
 assert.equal(takeAll(store,'a',chest,stock),0);
 assert.equal(stock.get('Bread'),4);assert.equal(stock.get('Torch'),4);
 assert.equal(chest.get('Glass'),-1);
});
