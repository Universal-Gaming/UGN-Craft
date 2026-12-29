import test from 'node:test';
import assert from 'node:assert/strict';
import {smelting} from '../src/recipes.js';
import {hearth,hearthDuration,commitHearthBatch} from '../src/hearth.js';
import {HEARTH_FUELS,hearthVariant,canonicalHearthRecipe,hearthFuel,hearthOrder} from '../src/hearth-fuels.js';
import {blocks} from '../src/world.js';
import {items} from '../src/items.js';

const iron=smelting.find(r=>r.output==='Iron Ingot'),fish=smelting.find(r=>r.output==='Cooked Salmon');
const plank=hearthVariant(iron,'Birch Planks'),kindling=hearthVariant(fish,'Stick');
test('all fuel variants use existing registered materials and preserve canonical products',()=>{
 const names=new Set([...blocks,...items].map(x=>x.name));
 for(const base of smelting){
  for(const fuel of HEARTH_FUELS){
   assert.ok(names.has(fuel.name),fuel.name);
   const r=hearthVariant(base,fuel.name);
   assert.ok(r);assert.equal(canonicalHearthRecipe(r),base);assert.equal(hearthFuel(r),fuel);
   assert.equal(r.count,base.count);assert.equal(r.output,base.output);
   assert.equal(r.ingredients[fuel.name],fuel.cost);
   for(const [name,n] of Object.entries(base.ingredients))if(name!=='Coal')assert.equal(r.ingredients[name],n);
   if(fuel.name!=='Coal')assert.equal(r.ingredients.Coal,undefined);
  }
 }
 assert.equal(hearthVariant(iron,'Coal'),iron);
 assert.equal(hearthVariant(iron,'Dirt'),null);
 assert.equal(canonicalHearthRecipe({...plank}),null);
 assert.equal(canonicalHearthRecipe({...iron,ingredients:{'Raw Iron':1}}),null);
});
test('fixed four-batch order never silently shrinks; max and fuel costs use unallocated stock',()=>{
 const free=new Map([['Raw Iron',6],['Birch Planks',5],['Coal',10]]);
 const four=hearthOrder(plank,free,4);
 assert.equal(four.count,4);assert.equal(four.ready,false);assert.deepEqual(four.lines.find(x=>x.name==='Birch Planks'),{name:'Birch Planks',needed:8,free:5,missing:3});
 const max=hearthOrder(plank,free,'max');assert.equal(max.count,2);assert.equal(max.ready,true);assert.equal(max.quantity,2);
 assert.equal(hearthOrder(iron,free,4).count,4);
 assert.equal(hearthOrder(iron,free,4).ready,true);
 assert.equal(hearthOrder(iron,free,3),null);
});
test('mixed-fuel FIFO reserves exact materials, leaves coal alone and gives timber its own duration',()=>{
 const stock=new Map([['Raw Iron',4],['Birch Planks',6],['River Trout',2],['Stick',8],['Coal',1]]);
 const oven=hearth({stock,valid:()=>true,canRecipe:r=>!!canonicalHearthRecipe(r)});
 assert.equal(oven.start('a',plank,3,0),true);
 assert.equal(oven.start('a',plank,1,0),false);
 assert.equal(oven.start('a',iron,1,10),true);
 assert.equal(oven.start('a',kindling,2,10),true);
 assert.equal(stock.get('Birch Planks'),6);
 assert.equal(oven.unallocated().get('Birch Planks'),0);
 assert.equal(oven.unallocated().get('Coal'),0);
 const time=hearthDuration(3,plank);
 assert.equal(time,8100);assert.deepEqual(oven.advance(time-1),[]);
 assert.equal(oven.advance(time)[0].type,'done');assert.equal(stock.get('Iron Ingot'),3);assert.equal(stock.get('Birch Planks'),0);assert.equal(stock.get('Coal'),1);
 assert.equal(oven.snapshot(time)[0].remaining,3000);
 assert.equal(oven.advance(time+3000)[0].type,'done');
 assert.equal(stock.get('Coal'),0);assert.equal(stock.get('Iron Ingot'),4);
 assert.equal(oven.snapshot(time+3000)[0].remaining,hearthDuration(2,kindling));
 assert.equal(oven.advance(time+3000+hearthDuration(2,kindling))[0].type,'done');assert.equal(stock.get('Cooked Salmon'),2);assert.equal(stock.get('Stick'),0);
});
test('cancel and fuel shortage release soft allocations without substituting a different fuel',()=>{
 const stock=new Map([['Raw Iron',4],['Birch Planks',6],['Coal',10]]);
 const oven=hearth({stock,valid:()=>true});
 oven.start('a',plank,3,0);const id=oven.snapshot(0)[0].id;
 assert.equal(oven.cancel(id,1).type,'cancelled');assert.equal(oven.available(plank),3);
 oven.start('a',plank,3,2);stock.set('Birch Planks',1);
 assert.equal(oven.advance(10000)[0].type,'shortage');assert.equal(stock.get('Coal'),10);assert.equal(stock.get('Raw Iron'),4);assert.equal(stock.get('Iron Ingot'),undefined);
});
test('alternative fuel debit and product use same guarded inventory commit',()=>{
 const stock=new Map([['Raw Iron',2],['Birch Planks',4],['Coal',5]]);let saved=JSON.stringify([...stock]);const storage={getItem:()=>saved,setItem:(k,v)=>saved=v};
 assert.equal(commitHearthBatch(storage,'s',stock,plank,2).ok,true);assert.equal(stock.get('Coal'),5);assert.equal(stock.get('Iron Ingot'),2);assert.equal(stock.get('Birch Planks'),0);
 assert.deepEqual(JSON.parse(saved),[...stock]);
});
