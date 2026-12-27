import test from 'node:test';
import assert from 'node:assert/strict';
import {collection,equipped} from '../src/trail-colors.js';
test('existing survey and region progress unlocks styles independently',()=>{
 const list=collection({regions:2,sites:1},false);
 for(const id of ['nova','kestrel','lagoon'])assert.equal(equipped(list,id).id,id);
 assert.equal(equipped(list,'glacier').id,'nova');
 assert.ok(!list.some(c=>c.id==='eclipse'));
});
test('invalid IDs and missing progress fall back to Nova, all thresholds unlock in vault worlds',()=>{
 assert.equal(equipped(collection({},true),'eclipse').id,'nova');
 const list=collection({regions:4,sites:20,level:3,guardians:3,studies:16},true);
 assert.ok(list.every(c=>c.unlocked));
 assert.equal(equipped(list,'eclipse').id,'eclipse');
 assert.equal(equipped(list,'invalid').id,'nova');
});
test('Zenith is available in both wild presets only after every study',()=>{
 assert.equal(equipped(collection({studies:15},true),'zenith').id,'nova');
 assert.equal(equipped(collection({studies:16},false,true),'zenith').id,'zenith');
 assert.equal(equipped(collection({studies:16},false,false),'zenith').id,'nova');
});
