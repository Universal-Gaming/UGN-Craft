import test from 'node:test';
import assert from 'node:assert/strict';
import {pickupFeed} from '../src/pickup-feed.js';
test('confirmed loot stacks aggregate and expire independently without touching inventory',()=>{
 const f=pickupFeed(2.7,5);f.record('Coal');f.advance(1);f.record('Bread',2);f.record('Coal',3);
 assert.deepEqual(f.entries(),[{name:'Coal',count:4},{name:'Bread',count:2}]);
 f.advance(2);f.record('Arrow');assert.equal(f.advance(.71),true);assert.deepEqual(f.entries(),[{name:'Arrow',count:1}]);
 f.advance(3);assert.deepEqual(f.entries(),[]);
});
test('feedback stays bounded and rejects invalid records, never creates negative stacks',()=>{
 const f=pickupFeed(2,3);for(const n of ['A','B','C','D'])f.record(n);
 assert.deepEqual(f.entries().map(r=>r.name),['D','C','B']);assert.equal(f.record('D',0),false);assert.equal(f.record('D',-1),false);assert.equal(f.record('',1),false);assert.equal(f.advance(NaN),false);assert.equal(f.advance(-1),false);
 assert.equal(f.entries()[0].count,1);
});
