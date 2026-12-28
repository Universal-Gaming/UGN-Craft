import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {lockerState} from '../server/locker-state.js';
import {lockerSupplies,lockerScope,LOCKER_STACK} from '../src/locker-protocol.js';
import {blocks} from '../src/world.js';
import {items} from '../src/items.js';
const A='a'.repeat(64),B='b'.repeat(64),scope='classic.42.trail';
function fixture(t){const dir=mkdtempSync(join(tmpdir(),'ugn-locker-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));return dir}
const op=(client,seq,direction,amount,item='Bread')=>({client,seq,direction,amount,item});
test('locker supply catalog contains only actual stackable gameplay items',()=>{
 const names=new Set([...blocks,...items].map(b=>b.name));
 assert.equal(lockerSupplies.length,new Set(lockerSupplies).size);
 assert.ok(lockerSupplies.every(n=>names.has(n)));
 assert.equal(lockerSupplies.includes('Iron Pickaxe'),false);
 assert.equal(lockerSupplies.includes('Tide Sigil'),false);
});
test('two peers share one persisted stack; racing withdrawals cannot overdraw',t=>{
 const dir=fixture(t),s=lockerState(dir);
 assert.equal(s.move(scope,op(A,1,'store',12)).receipt.accepted,true);
 assert.equal(s.move(scope,op(B,1,'take',8)).receipt.accepted,true);
 const denied=s.move(scope,op(A,2,'take',8));assert.equal(denied.receipt.accepted,false);
 assert.deepEqual(s.snapshot(scope).stacks,[['Bread',4]]);
 const restarted=lockerState(dir);
 assert.deepEqual(restarted.move(scope,op(B,1,'take',8)),{receipt:{seq:1,item:'Bread',direction:'take',amount:8,accepted:true,error:null},changed:false});
 assert.deepEqual(restarted.move(scope,op(A,2,'take',8)).receipt,denied.receipt);
 assert.equal(restarted.move(scope,op(B,2,'take',4)).receipt.accepted,true);
 assert.deepEqual(restarted.snapshot(scope).stacks,[]);
 assert.equal(restarted.move(scope,op(B,1,'take',8)).error,'Transfer sequence could not be verified');
});
test('invalid item, quantity, token or sequence never creates a receipt',t=>{
 const s=lockerState(fixture(t));
 for(const m of [op(A,1,'store',0),op(A,1,'store',65),op(A,1,'store',1,'Iron Pickaxe'),op('123',1,'store',1),op(A,2,'store',1)])assert.ok(s.move(scope,m).error);
 assert.equal(s.snapshot(scope).revision,0);
 assert.equal(s.move(scope,op(A,1,'store',1)).receipt.accepted,true);
 assert.ok(s.move(scope,op(A,1,'store',2)).error);
});
test('bounded stacks and rejected operations are replayable but do not mint supplies',t=>{
 const s=lockerState(fixture(t));let seq=0;
 for(let n=0;n<LOCKER_STACK;n+=64)assert.equal(s.move(scope,op(A,++seq,'store',64)).receipt.accepted,true);
 const rejected=s.move(scope,op(A,++seq,'store',1));assert.equal(rejected.receipt.accepted,false);
 assert.equal(s.move(scope,op(B,1,'take',64)).receipt.accepted,true);
 assert.deepEqual(s.move(scope,op(A,seq,'store',1)).receipt,rejected.receipt);
 assert.deepEqual(s.snapshot(scope).stacks,[['Bread',LOCKER_STACK-64]]);
});
test('room, seed and preset isolation; token is not persisted or exposed in snapshot',t=>{
 const dir=fixture(t),s=lockerState(dir);
 s.move(scope,op(A,1,'store',2));
 for(const key of ['classic.42.other','classic.43.trail','wilds.42.trail'])assert.deepEqual(s.snapshot(key).stacks,[]);
 assert.ok(!readFileSync(join(dir,'.lockers',scope+'.json'),'utf8').includes(A));
 assert.ok(!JSON.stringify(s.snapshot(scope)).includes('receipts'));
 assert.equal(lockerScope('classic',42,'../bad'),null);
 assert.throws(()=>s.snapshot('../bad'));
});
test('failed atomic save never advances stock or sequence; corrupt files fail closed',t=>{
 const dir=fixture(t),s=lockerState(dir);
 s.move(scope,op(A,1,'store',3));
 const path=join(dir,'.lockers',scope+'.json'),before=readFileSync(path,'utf8');
 mkdirSync(path+'.tmp');
 assert.throws(()=>s.move(scope,op(A,2,'take',2)));
 assert.deepEqual(s.snapshot(scope).stacks,[['Bread',3]]);assert.equal(readFileSync(path,'utf8'),before);
 rmSync(path+'.tmp',{recursive:true});
 assert.equal(s.move(scope,op(A,2,'take',2)).receipt.accepted,true);
 writeFileSync(path,'broken');
 const other=lockerState(dir);assert.throws(()=>other.snapshot(scope));assert.throws(()=>other.move(scope,op(A,3,'store',2)));
 assert.equal(readFileSync(path,'utf8'),'broken');
});
