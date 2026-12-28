import test from 'node:test';
import assert from 'node:assert/strict';
import {ration,rationDetails,reserveLimit,stageRation,useRation} from '../src/rations.js';
import {survivalVitals} from '../src/survival.js';
import {trailMeals} from '../src/trail-meals.js';
import {items} from '../src/items.js';

test('all existing food and drinks have explicit positive nutrition; cooking improves reserve',()=>{
 for(const item of items.filter(i=>i.category==='Food'||['Milk Bucket','Water Bottle'].includes(i.name))){
  const r=ration(item.name);assert.ok(r?.food>0,item.name);assert.ok(r.reserve>=0);assert.ok(rationDetails(item.name));
 }
 assert.ok(ration('Cooked Beef').reserve>ration('Raw Beef').reserve);
 assert.equal(ration('Wheat'),null);assert.equal(ration('__proto__'),null);
});
test('cooked rations buffer hunger during travel and reserve expires, persists, caps and resets',()=>{
 const v=survivalVitals({health:20,hunger:8});
 assert.ok(v.eat(8,3.5));assert.equal(v.reserve,3.5);
 v.step(10,true,true);assert.equal(v.hunger,16);assert.ok(Math.abs(v.reserve-2.3)<1e-8);
 const restored=survivalVitals(v.snapshot());restored.step(30,true,true);
 assert.equal(restored.reserve,0);assert.ok(restored.hunger<16);
 const filled=survivalVitals({health:20,hunger:18,reserve:7.9});filled.eat(8,4);assert.equal(filled.reserve,reserveLimit);
 filled.reset();assert.deepEqual(filled.snapshot(),{health:20,hunger:20});
 assert.equal(survivalVitals({reserve:Infinity}).reserve,0);
 assert.equal(survivalVitals({reserve:-2}).reserve,0);
});
test('ration staging returns containers atomically without altering original stock',()=>{
 const stock=new Map([['Milk Bucket',2],['Bucket',1],['Bread',1]]);
 assert.deepEqual([...stageRation(stock,'Milk Bucket')],[['Milk Bucket',1],['Bucket',2],['Bread',1]]);
 assert.deepEqual([...stock],[['Milk Bucket',2],['Bucket',1],['Bread',1]]);
 assert.deepEqual([...stageRation(stock,'Bread')],[['Milk Bucket',2],['Bucket',1]]);
 assert.equal(stageRation(stock,'Milk Bucket',n=>n!=='Bucket'),null);
 assert.equal(stageRation(new Map([['Water Bottle',1],['Glass Bottle',Number.MAX_SAFE_INTEGER]]),'Water Bottle'),null);
 assert.equal(stageRation(stock,'Water Bottle'),null);
});
test('full, dead or unavailable players never spend; a meal is applied once after spend',()=>{
 let spends=0;const spend=()=>{spends++;return true;};
 assert.equal(useRation(survivalVitals({hunger:19.5}),'Bread',spend).reason,'full');
 assert.equal(useRation(survivalVitals({health:0,hunger:8}),'Bread',spend).ok,false);
 assert.equal(spends,0);
 const v=survivalVitals({hunger:13}),meal=trailMeals();
 assert.equal(useRation(v,'Reed Cake',()=>false,meal).ok,false);assert.equal(v.hunger,13);assert.equal(meal.active,null);
 assert.deepEqual(useRation(v,'Reed Cake',spend,meal),{ok:true,food:6,reserve:2.5,bonus:true});
 assert.equal(spends,1);assert.equal(meal.active,'Reed Cake');assert.equal(v.hunger,19);
});
