import test from 'node:test';
import assert from 'node:assert/strict';
import {discoveries} from '../src/discoveries.js';
test('legacy discovered regions get coordinates on revisiting, without more XP',()=>{
 const book=discoveries(['Jade Basin','Ember Reach']);
 assert.equal(book.destination('Jade Basin'),null);assert.equal(book.enter('Jade Basin',{x:-7.3,y:18,z:3.7}),0);
 assert.deepEqual(book.destination('Jade Basin'),{name:'First visit: Jade Basin',x:-7,z:4,y:18,region:true});
 book.enter('Jade Basin',{x:50,z:60});assert.equal(book.destination('Jade Basin').x,-7);
 assert.equal(book.enter('Mooncap Hollow',{x:30,z:-60}),5);assert.equal(book.enter('Glasswake',{x:90,z:1}),25);
 const restored=discoveries([...book.found],JSON.parse(JSON.stringify(book.snapshotLocations())));
 assert.deepEqual(restored.snapshotLocations(),book.snapshotLocations());assert.equal(restored.enter('Glasswake',{x:0,z:0}),0);
});
test('malformed or unearned location records cannot create discoveries or tracking targets',()=>{
 const book=discoveries(['Plains'],[['Unknown',{x:0,z:0}],['Plains',{x:Infinity,z:1}],['Plains',{x:9,z:4}],['Plains',{x:3,z:2}],null]);
 assert.deepEqual([...book.found],['Plains']);assert.equal(book.destination('Unknown'),null);assert.equal(book.destination('Plains').x,9);
 assert.equal(book.enter('',{x:5,z:5}),0);assert.equal(book.enter('x'.repeat(49),{x:0,z:0}),0);
 const full=discoveries(Array.from({length:32},(_,i)=>String(i)));assert.equal(full.enter('Too many',{x:1,z:2}),0);assert.equal(full.destination('Too many'),null);
});
