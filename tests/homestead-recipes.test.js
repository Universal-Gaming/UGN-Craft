import test from 'node:test';
import assert from 'node:assert/strict';
import {recipes,craftRecipe} from '../src/recipes.js';
import {meals} from '../src/trail-meals.js';
import {blocks} from '../src/world.js';
import {items} from '../src/items.js';
test('homestead food paths preserve regional meal benefits and consume exact quantities',()=>{
 const cases=[['Sun Crisp','Egg'],['Mooncap Soup','Brown Mushroom'],['Reed Cake','Egg'],['Lily Jam','Sugar'],['Woven Reed Panel','Gloam Silk'],['Aurora Mosaic','Prism Moss'],['Stellar Lantern','Daystar'],['Mossy Stone Bricks','Prism Moss']];
 const catalog=new Set([...blocks,...items].map(b=>b.name));
 for(const [name,input] of cases){
  const r=recipes.find(r=>r.output===name&&Object.hasOwn(r.ingredients,input));
  assert.ok(r,name);assert.ok(catalog.has(name));
  for(const key of Object.keys(r.ingredients))assert.ok(catalog.has(key),key);
  const stock=new Map(Object.entries(r.ingredients));assert.ok(craftRecipe(r,stock));
  for(const key of Object.keys(r.ingredients))assert.equal(stock.get(key),0);
  assert.equal(stock.get(name),r.count);assert.equal(craftRecipe(r,stock),false);
 }
 for(const [name] of cases.slice(0,4))assert.ok(meals[name]?.benefit);
});
