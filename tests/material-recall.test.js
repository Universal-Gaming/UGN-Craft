import test from 'node:test';
import assert from 'node:assert/strict';
import {blocks} from '../src/world.js';
import {recallBlock,recallSlot} from '../src/material-recall.js';
const id=name=>blocks.findIndex(b=>b.name===name);
const sample=name=>recallBlock(blocks,id(name));
test('recall maps every advanced directional and slab state to its public canonical block',()=>{
 const advanced=blocks.filter(b=>b.directional||b.slabState);
 assert.ok(advanced.length>300);
 for(const b of advanced){
  const got=sample(b.name);
  assert.ok(got,b.name);assert.ok(!blocks[got.id].internal&&!blocks[got.id].temporary);
  assert.equal(got.name,b.baseName.replace(/ \(Open\)$/,''));
 }
});
test('recall handles open, switched, lit and pressed blocks without exposing temporary IDs',()=>{
 for(const [name,canonical] of [['Oak Door (Open)','Oak Door'],['Switch On','Switch'],['Signal Lamp (Lit)','Signal Lamp'],['Oak Button (Active)','Oak Button']]){
  assert.ok(id(name)>=0,name);assert.equal(sample(name)?.name,canonical);
 }
 for(const b of ['Flowing Water','Flowing Lava','Cooled Basalt','Vault Cache','Missing'])assert.equal(sample(b),null,b);
 assert.equal(recallBlock(blocks,id('Grass'),()=>false),null);
 assert.deepEqual(sample('Grass'),{id:0,name:'Grass'});
});
test('recall selects an existing shortcut without duplication and prefers empty wells',()=>{
 const original=[1,2,3,null,null,null,null,null,null];
 assert.deepEqual(recallSlot(original,0,2),{slots:original,active:1,replaced:false});
 assert.deepEqual(recallSlot(original,0,4),{slots:[1,2,3,4,null,null,null,null,null],active:3,replaced:false});
 assert.equal(recallSlot(original,5,4).active,5);
 assert.deepEqual(original,[1,2,3,null,null,null,null,null,null]);
});
test('full bar only replaces the current shortcut and invalid input is rejected',()=>{
 const slots=[1,2,3,4,5,6,7,8,9];
 assert.deepEqual(recallSlot(slots,4,0),{slots:[1,2,3,4,0,6,7,8,9],active:4,replaced:true});
 for(const n of [-1,9,1.5,null])assert.equal(recallSlot(slots,n,0),null);
 assert.equal(recallSlot([],0,1),null);assert.equal(recallSlot(slots,0,-1),null);
});
