import test from 'node:test';
import assert from 'node:assert/strict';
import {sprouts,growTree} from '../src/orchard.js';
import {blocks} from '../src/world.js';
const root=[-16,10,15];
const soil=plant=>(x,y,z)=>x===-16&&z===15?(y===10?plant:y===9?'Dirt':null):null;
test('six species produce distinct legal blocks across chunk boundaries',()=>{
 for(const [plant,wood] of sprouts){
  const {edits}=growTree(root,soil(plant));
  assert.equal(edits[0].name,wood+' Log');
  assert.ok(edits.every(e=>blocks.some(b=>b.name===e.name)));
  assert.equal(new Set(edits.map(e=>e.pos)).size,edits.length);
  assert.ok(edits.some(e=>e.name===wood+' Leaves'));
 }
});
test('trees reject unsuitable soil, blocked crowns, occupants and borders without partial edits',()=>{
 const read=soil('Oak Sapling');
 for(const r of [growTree(root,()=>null),growTree(root,(x,y,z)=>y===14?'Chest':read(x,y,z)),growTree(root,read,[{x:-16,y:11.62,z:15}]),growTree(root,read,[],x=>x>=-16)])assert.ok(r.error&&!r.edits);
});
