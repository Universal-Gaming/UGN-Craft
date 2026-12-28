import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {blocks,exposed} from '../src/world.js';
import {fluidKind,fluidFaces} from '../src/fluid-surface.js';
import {buildFluidMesh} from '../src/fluid-mesh.js';
import {fluidArt,fluidPixels} from '../src/fluid-art.js';
const id=n=>blocks.findIndex(b=>b.name===n),cell=(w,x,y,z,n)=>w.set([x,y,z].join(','),id(n));
const mat=new T.MeshLambertMaterial({side:T.DoubleSide});
test('source and flow share boundaries across chunk edges and omit submerged faces',()=>{
 const w=new Map();cell(w,15,0,0,'Water');cell(w,16,0,0,'Flowing Water');
 assert.equal(fluidKind(blocks[id('Flowing Water')]),'water');
 assert.ok(!fluidFaces(w,blocks,15,0,0).some(f=>f.face==='east'));
 assert.ok(!fluidFaces(w,blocks,16,0,0).some(f=>f.face==='west'));
 cell(w,15,1,0,'Flowing Water');
 assert.ok(!fluidFaces(w,blocks,15,0,0).some(f=>f.face==='top'));
 assert.deepEqual(fluidFaces(w,blocks,15,0,0).find(f=>f.face==='east'),{face:'east',low:.42,high:.5});
 assert.ok(exposed(w,15,0,0));assert.ok(exposed(w,16,0,0));
});
test('interior liquid is not drawn; bordering solid remains exposed through flowing water',()=>{
 const w=new Map();cell(w,0,0,0,'Water');
 for(const [x,y,z] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])cell(w,x,y,z,'Flowing Water');
 for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]])cell(w,x,1,z,'Water');
 assert.equal(exposed(w,0,0,0),false);
 cell(w,0,0,0,'Stone');assert.equal(exposed(w,0,0,0),true);
});
test('one mesh per liquid batch preserves exact cell index and axis normal for picking',()=>{
 const w=new Map();cell(w,0,0,0,'Water');cell(w,1,0,0,'Flowing Water');
 const mesh=buildFluidMesh(w,blocks,[[0,0,0],[1,0,0]],mat);
 assert.equal(mesh.geometry.index.count,60); // 10 exposed quad faces
 mesh.updateMatrixWorld(true);
 for(const [x,index] of [[0,0],[1,1]]){
  const ray=new T.Raycaster(new T.Vector3(x,4,0),new T.Vector3(0,-1,0));
  const hit=ray.intersectObject(mesh)[0];assert.equal(hit.instanceId,index);assert.deepEqual(hit.face.normal.toArray(),[0,1,0]);assert.ok(Math.abs(hit.point.y-.42)<1e-6);
 }
 const side=new T.Raycaster(new T.Vector3(3,0,0),new T.Vector3(-1,0,0)).intersectObject(mesh)[0];
 assert.equal(side.instanceId,1);assert.ok(side.face.normal.distanceTo(new T.Vector3(1,0,0))<1e-9);
 const bottom=new T.Raycaster(new T.Vector3(0,-3,0),new T.Vector3(0,1,0)).intersectObject(mesh)[0];
 assert.equal(bottom.instanceId,0);assert.equal(bottom.face.normal.y,-1);
 let disposed=false;mesh.geometry.addEventListener('dispose',()=>disposed=true);mesh.dispose();assert.ok(disposed);
});
test('water and lava surfaces remain distinct with deterministic tiles and bounded animation',()=>{
 const w=new Map();cell(w,0,0,0,'Lava');cell(w,1,0,0,'Flowing Lava');assert.ok(!fluidFaces(w,blocks,0,0,0).some(f=>f.face==='east'));assert.equal(fluidFaces(w,blocks,0,0,0).find(f=>f.face==='top').high,.39);
 const a=fluidPixels('water'),b=fluidPixels('lava');assert.deepEqual(a,fluidPixels('water'));assert.notDeepEqual(a,b);assert.equal(a.length,4096);
 const f=fluidArt();assert.equal(f.water.depthWrite,false);assert.equal(f.lava.depthWrite,true);assert.ok(f.lava.emissiveIntensity>0);
 f.update(.1);assert.ok(f.water.map.offset.x>f.lava.map.offset.x);
 const before=f.water.map.offset.x;f.update(NaN);f.update(-2);assert.equal(f.water.map.offset.x,before);
});
