import {test} from 'node:test';
import assert from 'node:assert/strict';
import {storageEntries, transferCount, transferLabel} from '../src/storage-trays.js';
test('dual tray filters and sorts saved stacks without mutating inventory',()=>{
 const stock=new Map([['Torch',8],['Bread',3],['Oak Log',70],['Legacy Relic',1],['Coal',0]]);
 assert.deepEqual(storageEntries(stock,'','quantity').map(x=>x[0]),['Oak Log','Torch','Bread','Legacy Relic']);
 assert.deepEqual(storageEntries(stock,'torch'),[['Torch',8]]);assert.equal(stock.size,5);
 assert.deepEqual(storageEntries(stock,'legacy'),[['Legacy Relic',1]]);
});
test('direct transfer defaults to full stack while amount presets stay bounded',()=>{
 assert.equal(transferLabel(Infinity),'All');assert.equal(transferCount(70,Infinity),70);
 assert.equal(transferCount(70,64),64);assert.equal(transferCount(3,8),3);
 assert.equal(transferCount(70,1,Infinity,true),70);
});
test('shared locker cap also applies to shift and full-stack gestures',()=>{
 assert.equal(transferCount(70,1,64,true),64);assert.equal(transferCount(70,Infinity,64),64);
 assert.equal(transferCount(3,64,64),3);
});
test('missing, malformed, negative or unsafe counts cannot produce transfers',()=>{
 for(const value of [undefined,null,NaN,Infinity,0,-1,1.5,Number.MAX_SAFE_INTEGER+1,'8'])assert.equal(transferCount(value,8),0);
 for(const quantity of [0,-1,NaN,1.2,'8'])assert.equal(transferCount(70,quantity),0);
 assert.equal(transferCount(70,8,0),0);
});
