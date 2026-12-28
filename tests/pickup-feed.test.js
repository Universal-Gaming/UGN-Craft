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
import {Scene,PerspectiveCamera} from 'three';
import {createDrops} from '../src/drops.js';
test('a failed collection retains the actual drop; success commits once before the cosmetic flight',()=>{
 const nodes=[];globalThis.document={createElement:()=>({setAttribute(){},replaceChildren(...rows){this.rows=rows}}),body:{append(node){nodes.push(node)}}};
 try{
  const scene=new Scene(),camera=new PerspectiveCamera();camera.position.set(0,1,0);let allow=false,attempts=0,accepted=0;
  const drop=createDrops(scene,camera,[{name:'Stone'}],()=>{attempts++;if(allow){accepted++;return true}return false});
  drop.spawn([0,0,0],'Stone',0xffffff);drop.update(.4);assert.equal(attempts,1);assert.equal(accepted,0);assert.equal(scene.children.length,1);assert.equal(nodes[0].hidden,true);
  allow=true;drop.update(.04);assert.equal(accepted,1);assert.equal(scene.children.length,1);assert.equal(nodes[0].rows[0].textContent,'+1 Stone');
  for(let i=0;i<8;i++)drop.update(.05);assert.equal(attempts,2);assert.equal(accepted,1);assert.equal(scene.children.length,0);
  drop.update(3);assert.equal(nodes[0].hidden,true);
 }finally{delete globalThis.document}
});
