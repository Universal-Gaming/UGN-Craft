import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {hostiles} from '../src/hostiles.js';
import {vaults} from '../src/vaults.js';
import {rig,animate} from '../src/animation.js';
import {creatureBodyMeshes,pickCreature} from '../src/creature-pick.js';
test('three guardian silhouettes have shared budgeted geometry and independently animated joints',()=>{
 const scene=new T.Group(),spawn=hostiles(scene),widths=[];
 for(const v of vaults){
  const data={id:1,kind:v.boss,x:0,y:0,z:0,yaw:0,hp:v.hp,wind:.6,move:'Sweep',strike:0};
  const a=spawn(data),b=spawn({...data,id:2,x:10});a.m=data;
  const meshes=creatureBodyMeshes(a),other=creatureBodyMeshes(b);
  assert.ok(meshes.length<=14);assert.ok(meshes.length>=7);
  assert.ok(meshes.every((m,i)=>m.geometry===other[i].geometry));
  assert.equal(a.arms.length,2);assert.equal(a.hips.length,2);assert.ok(a.preRigged);
  assert.equal(a.warning.visible,false);
  const bounds=new T.Box3();a.g.updateMatrixWorld(true);
  for(const m of meshes)bounds.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld));
  widths.push(bounds.max.x-bounds.min.x);
  assert.ok(bounds.min.y>=-.03&&bounds.max.y<3.25);
  rig(a,data);animate(a,data,.05);assert.ok(a.arms.some(x=>Math.abs(x.rotation.x)>.01));
  assert.equal(b.arms[0].rotation.x,0);
  assert.equal(a.warning.visible,true);assert.equal(b.warning.visible,false);
  assert.ok(a.warning.children.filter(o=>o.visible).every(o=>o.name==='Sweep'));
  const sweep=a.arms[0].rotation.z;animate(a,{...data,move:'Burst'},.05);
  assert.notEqual(a.arms[0].rotation.z,sweep);
  assert.ok(a.warning.children.filter(o=>o.visible).every(o=>o.name==='Burst'));
  animate(a,{...data,move:'Lance'},.05);assert.notEqual(a.arms[0].rotation.x,a.arms[1].rotation.x);
  animate(a,{...data,wind:0,move:null},.05);assert.equal(a.warning.visible,false);assert.equal(a.arms[0].rotation.z,0);
  const r=new T.Raycaster(new T.Vector3(0,1.4,5),new T.Vector3(0,0,-1));
  assert.equal(pickCreature(r,[a],8).creature.kind,v.boss);
  a.dispose();b.dispose();
 }
 assert.ok(widths[2]>widths[0]&&widths[2]>widths[1]);
});
