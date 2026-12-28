import test from 'node:test';
import assert from 'node:assert/strict';
import {connectionMask,connectedBatches,connectedGeometry,gateGeometry} from '../src/connected-builds.js';
import {Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three';
const blocks=[{name:'Fence',shape:'fence'},{name:'Wall',shape:'wall'},{name:'Gate',shape:'gate'},{name:'Gate open',shape:'gateOpen'},{name:'Stone'},{name:'Grass',shape:'plant'},{name:'Water',fluid:true}];
test('rails connect to adjacent compatible cells, including chunk seams; air and plants remain open',()=>{
 const w=new Map([['16,1,0',0],['14,1,0',4],['15,1,1',5],['15,1,-1',6]]);
 assert.equal(connectionMask(w,blocks,'fence',[15,1,0]),3);
 w.set('15,1,1',0);assert.equal(connectionMask(w,blocks,'fence',[15,1,0]),7);
 w.delete('16,1,0');assert.equal(connectionMask(w,blocks,'fence',[15,1,0]),6);
 w.set('16,1,0',3);assert.equal(connectionMask(w,blocks,'fence',[15,1,0]),7);
 w.set('15,1,-1',2);assert.equal(connectionMask(w,blocks,'fence',[15,1,0]),7);
});
test('bounded instanced groups keep each cell exactly once and share geometry by mask',()=>{
 const geo=connectedGeometry(),w=new Map([['0,0,0',0],['1,0,0',0]]);
 const batch=connectedBatches(new Map([[0,[[0,0,0],[1,0,0],[5,0,0]]],[4,[[4,0,0]]]]),w,blocks,geo);
 assert.equal(batch.length,4);assert.equal(batch.flatMap(x=>x[1]).length,4);
 assert.equal(batch[0][2],geo('fence',1));assert.equal(batch[1][2],geo('fence',2));assert.equal(batch[2][2],geo('fence',0));assert.equal(batch[3][2],null);
 for(const s of ['fence','wall'])for(let i=0;i<16;i++){const g=geo(s,i);assert.equal(g,geo(s,i));g.computeBoundingBox();assert.ok(g.boundingBox.min.x>=-.501&&g.boundingBox.max.x<=.501&&g.boundingBox.min.z>=-.501&&g.boundingBox.max.z<=.501);assert.ok(g.index.count/3<=120)}
});
test('gate open leaves a visible passage and retains pickable posts',()=>{
 const material=new MeshBasicMaterial(),ray=(x)=>new Raycaster(new Vector3(x,.22,2),new Vector3(0,0,-1));
 const closed=new Mesh(gateGeometry(false),material),open=new Mesh(gateGeometry(true),material);
 assert.ok(ray(0).intersectObject(closed).length);assert.equal(ray(0).intersectObject(open).length,0);assert.ok(ray(.4).intersectObject(open).length);
});
