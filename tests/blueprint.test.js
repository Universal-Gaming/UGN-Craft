import test from 'node:test';
import assert from 'node:assert/strict';
import {recipes,smelting,craftRecipe} from '../src/recipes.js';
import {recipeKey,findPlan,progress} from '../src/blueprint.js';
test('recipe keys preserve each ingredient variant across reload',()=>{
 for(const r of [...recipes,...smelting])assert.deepEqual(findPlan(recipeKey(r)),r);
 assert.equal(findPlan('retired'),null);
});
test('track smelting equipment separately from consumed inputs',()=>{
 const stock=new Map([['Raw Iron',1],['Coal',1]]);
 assert.equal(progress(smelting[0],stock),'Furnace 0/1');
 stock.set('Furnace',1);
 assert.equal(progress(smelting[0],stock),'Ready in Smelting');
 assert.ok(craftRecipe(smelting[0],stock));
 assert.equal(stock.get('Furnace'),1);
 assert.match(progress(smelting[0],stock),/Coal 0\/1/);
});
test('a pin always identifies exactly one recipe tile',()=>{
 const all=[...recipes,...smelting];
 assert.equal(new Set(all.map(recipeKey)).size,all.length);
});
