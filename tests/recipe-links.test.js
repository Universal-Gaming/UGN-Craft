import test from 'node:test';
import assert from 'node:assert/strict';
import {recipes,smelting} from '../src/recipes.js';
import {sources} from '../src/recipe-links.js';
test('missing parts lead to the right tab without spending inventory',()=>{
 const stock=new Map([['Copper Ingot',1],['Glass',1]]);
 const recipe=recipes.find(r=>r.output==='Lantern'&&r.ingredients.Glass);
 assert.deepEqual(sources(recipe,stock,()=>true),[
  {name:'Torch',category:'Crafting',missing:1},
  {name:'Copper Ingot',category:'Crafting',missing:1},
  {name:'Copper Ingot',category:'Smelting',missing:1}
 ]);
 assert.equal(stock.get('Copper Ingot'),1);
 assert.equal(sources(recipe,stock,n=>n!=='Torch').length,2);
});
test('smelting links to a furnace only while missing',()=>{
 const recipe=smelting.find(r=>r.output==='Glass');
 const stock=new Map([['Sand',1],['Coal',1]]);
 assert.deepEqual(sources(recipe,stock,()=>true),[{name:'Furnace',category:'Crafting',missing:1}]);
 stock.set('Furnace',1);assert.deepEqual(sources(recipe,stock,()=>true),[]);
});
