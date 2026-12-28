import test from 'node:test';
import assert from 'node:assert/strict';
import {items} from '../src/items.js';
import {itemSolidArt} from '../src/item-solid-art.js';
import {resourceArt} from '../src/resource-art.js';
import {gearArt} from '../src/gear-art.js';
test('all currently registered inventory items resolve to one canonical solid art object',()=>{
 for(const item of items){const art=itemSolidArt(item.name);assert.ok(art,item.name);assert.equal(art,itemSolidArt(item.name));}
 assert.equal(itemSolidArt('Blaze Rod'),resourceArt('Blaze Rod'));
 assert.equal(itemSolidArt('Iron Pickaxe'),gearArt('Iron Pickaxe'));
 assert.equal(itemSolidArt('Unknown'),null);
});
