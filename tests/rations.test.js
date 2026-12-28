import test from 'node:test';
import assert from 'node:assert/strict';
import {rationProfile,useRation} from '../src/rations.js';
import {survivalVitals} from '../src/survival.js';
import {trailMeals} from '../src/trail-meals.js';
const food=name=>({name,category:'Food'});
test('known nutrition stays balanced and crop-food and drinks share the same lookup',()=>{
 assert.equal(rationProfile(food('Bread')).food,5);assert.equal(rationProfile(food('Cooked Beef')).food,8);
 assert.equal(rationProfile(food('Raw Beef')).food,2);assert.equal(rationProfile(food('Carrot')).food,4);
 assert.equal(rationProfile({name:'Water Bottle'}).food,2);assert.equal(rationProfile({name:'Milk Bucket'}).container,'Bucket');
 assert.equal(rationProfile({name:'String',category:'Resources'}),null);assert.equal(rationProfile(food('Mooncap Soup')).effect.label,'Guard');
});
test('successful ration restores the capped exact amount, returns containers, and applies only real meal effects',()=>{
 const v=survivalVitals({health:12,hunger:15}),m=trailMeals(),returned=[];let consumed=0;
 const consume=()=>{consumed++;return true},collect=n=>returned.push(n);
 let result=useRation(food('Mooncap Soup'),v,consume,collect,n=>m.start(n));
 assert.equal(result.status,'used');assert.equal(result.restored,5);assert.equal(v.hunger,20);assert.equal(m.active,'Mooncap Soup');assert.equal(consumed,1);
 result=useRation(food('Bread'),v,consume,collect,n=>m.start(n));assert.equal(result.status,'full');assert.equal(consumed,1);
 const other=survivalVitals({hunger:10});
 result=useRation({name:'Milk Bucket'},other,consume,collect,n=>m.start(n));assert.equal(result.restored,5);assert.deepEqual(returned,['Bucket']);assert.equal(consumed,2);
});
test('a displayed-full meter, death or unavailable stock never spends a ration',()=>{
 let calls=0;const consume=()=>{calls++;return false};
 assert.equal(useRation(food('Bread'),survivalVitals({hunger:19.4}),consume,()=>{},()=>{}).status,'full');assert.equal(calls,0);
 assert.equal(useRation(food('Bread'),survivalVitals({health:0,hunger:5}),consume,()=>{},()=>{}).status,'unavailable');assert.equal(calls,0);
 const v=survivalVitals({hunger:5});assert.equal(useRation(food('Bread'),v,consume,()=>{},()=>{}).status,'unavailable');assert.equal(v.hunger,5);assert.equal(calls,1);
});
