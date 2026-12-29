import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {sharedChests} from '../server/shared-chests.js';
import {chestItem,chestPosition} from '../src/shared-chest-protocol.js';
test('shared chest persists scoped stacks, rejects overdraw and replays a durable receipt only once',()=>{
 const dir=mkdtempSync(join(tmpdir(),'ugn-chest-'));
 try{
  const room='abyss.42.friends',pos='1,8,2',a='a'.repeat(64),b='b'.repeat(64);
  assert.ok(chestItem('Stone'));assert.ok(!chestItem('Diamond Sword'));assert.ok(!chestPosition('-0,0,0'));
  let bank=sharedChests(dir);const move={pos,client:a,seq:1,direction:'store',item:'Stone',amount:8};
  assert.ok(bank.move(room,move,true).receipt.accepted);
  assert.deepEqual(bank.snapshot(room,pos).stacks,[['Stone',8]]);
  assert.deepEqual(bank.snapshot(room,'2,8,2').stacks,[]);
  assert.deepEqual(bank.snapshot('abyss.43.friends',pos).stacks,[]);
  bank=sharedChests(dir);assert.deepEqual(bank.move(room,move,false).receipt,{pos,seq:1,direction:'store',item:'Stone',amount:8,accepted:true,error:null});
  assert.deepEqual(bank.snapshot(room,pos).stacks,[['Stone',8]]);
  assert.equal(bank.move(room,{...move,client:b,direction:'take',amount:9},true).receipt.accepted,false);
  assert.ok(bank.move(room,{...move,client:b,seq:2,direction:'take'},true).receipt.accepted);
  assert.equal(bank.hasContents(room,pos),false);
  assert.ok(!bank.move(room,{...move,seq:2},false).receipt.accepted);
 }finally{rmSync(dir,{recursive:true,force:true})}
});

import {lockerJournal} from '../src/locker-journal.js';
test('chest journal preserves the physical coordinate through reservation, reload and replay',()=>{
 const data=new Map([['stock',JSON.stringify([['Stone',12]])]]);
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 let stock;const open=()=>lockerJournal({storage,key:'chest',stockKey:'stock',stock:stock=new Map(JSON.parse(data.get('stock'))),newClient:()=> 'a'.repeat(64),channel:'chest'});
 let j=open();assert.ok(j.begin('store','Stone',8,'1,8,2').ok);assert.equal(stock.get('Stone'),4);const msg=j.message();assert.equal(msg.type,'chest-op');
 j=open();assert.deepEqual(j.message(),msg);
 const receipt={pos:msg.pos,seq:msg.seq,direction:msg.direction,item:msg.item,amount:msg.amount,accepted:true,error:null};
 assert.equal(j.receive({...receipt,pos:'2,8,2'}).ok,false);assert.ok(j.receive(receipt).ok);assert.equal(stock.get('Stone'),4);
 assert.ok(j.begin('take','Stone',8,'2,8,2').ok);const take=j.message();assert.equal(take.seq,2);
 j=open();assert.ok(j.receive({...take,accepted:true,error:null}).ok);assert.equal(stock.get('Stone'),12);
 assert.equal(j.receive({...take,accepted:true,error:null}).ok,false);
});
