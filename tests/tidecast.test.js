import test from 'node:test';
import assert from 'node:assert/strict';
import {tidecast,catchBook,fishingWater,biteWindow} from '../src/tidecast.js';

test('classifies real exposed water, including depth, width and flowing water',()=>{
 const map=new Map([['0,2,0','Water']]);
 const read=(...p)=>map.get(p.join(','));
 assert.equal(fishingWater(read,0,2,0),'Shallows');
 for(const p of [[1,2,0],[-1,2,0],[0,2,1]])map.set(p.join(','),'Flowing Water');
 assert.equal(fishingWater(read,0,2,0),'Open pool');
 map.set('0,1,0','Water');map.set('0,0,0','Water');
 assert.equal(fishingWater(read,0,2,0),'Deepwater');
 map.set('0,3,0','Stone');assert.equal(fishingWater(read,0,2,0),null);
 assert.equal(fishingWater(read,0,3,0),null);
});
test('cast, bite and reel grant exactly one fish; impatient reeling grants none',()=>{
 const caught=[],s=tidecast({random:()=>0,collect:n=>{caught.push(n);return true}});
 assert.equal(s.cast([1,2,3],'Shallows').type,'cast');
 assert.equal(s.cast([1,2,3],'Shallows'),null);
 assert.equal(s.reel().type,'early');
 assert.deepEqual(caught,[]);
 s.cast([1,2,3],'Shallows');
 assert.equal(s.advance(2),null);
 assert.equal(s.advance(.7).type,'bite');
 assert.equal(s.active.remaining,biteWindow);
 assert.equal(s.reel().fish,'River Trout');
 assert.equal(s.reel(),null);
 assert.deepEqual(caught,['River Trout']);
 assert.equal(s.book.streak,1);
});
test('expired bites and invalid casts reset streak; no phantom catch if grant fails',()=>{
 const s=tidecast({random:()=>0,collect:()=>false});
 assert.equal(s.cast([NaN,0,0],'Shallows'),null);
 assert.equal(s.cast([0,0,0],'fake'),null);
 s.cast([0,0,0],'Deepwater');s.advance(3);
 assert.equal(s.advance(biteWindow).type,'escaped');
 s.cast([0,0,0],'Deepwater');assert.equal(s.advance(0,false).type,'cancelled');
 s.cast([0,0,0],'Deepwater');s.advance(3);
 assert.equal(s.reel().type,'unavailable');assert.equal(s.book.total,0);
});
test('journal sanitizes saved values, preserves records and tracks all habitats',()=>{
 const book=catchBook({fish:{'River Trout':5,Silverfin:-1},waters:{Shallows:3,'Open pool':Infinity},best:4});
 assert.equal(book.total,5);assert.equal(book.streak,0);
 book.record('Silverfin','Deepwater');assert.equal(book.complete,false);
 book.record('River Trout','Open pool');assert.equal(book.complete,true);
 assert.equal(book.record('unknown','Open pool'),false);
 assert.equal(book.snapshot().best,4);
 book.miss();assert.equal(book.streak,0);
 assert.deepEqual(catchBook(book.snapshot()).snapshot(),book.snapshot());
});
