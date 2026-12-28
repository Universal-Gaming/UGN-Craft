import test from 'node:test';
import assert from 'node:assert/strict';
import {validCamp,campSafety,campAt,restClock} from '../src/waystation.js';
const blocks=[{name:'Red Bed',shape:'bed'},{name:'Stone'},{name:'Water',fluid:true},{name:'Lava',fluid:true}];
test('legacy camp coordinates remain compatible, unsafe and removed beds never qualify',()=>{
 const world=new Map([['0,10,0',0]]);
 const expected=[0,12.5,0];assert.deepEqual(campAt(world,blocks,[0,10,0],null),expected);assert.ok(campSafety(world,blocks,expected,null));
 for(const id of [1,2,3]){world.set('0,11,0',id);assert.equal(campAt(world,blocks,[0,10,0],null),null)}
 world.delete('0,11,0');world.delete('0,10,0');assert.equal(campSafety(world,blocks,expected,null),false);
 assert.equal(validCamp([NaN,12,0],null),false);assert.equal(validCamp([999001,12,0],null),false);assert.equal(validCamp([15,12,0],8),false);
});
test('solo rest keeps existing dawn behavior while hosted rest does not alter the room clock',()=>{
 assert.deepEqual(restClock(.75,false),{day:.23,message:'Camp registered · Rested until dawn'});
 assert.equal(restClock(.25,false).day,.25);assert.equal(restClock(.75,true).day,.75);
});
