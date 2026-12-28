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
  const data={id:1,kind:v.boss,x:0,y:0,z:0,yaw:0,hp:v.hp,wind:.6,move:'sweep',strike:0};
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
  const r=new T.Raycaster(new T.Vector3(0,1.4,5),new T.Vector3(0,0,-1));
  assert.equal(pickCreature(r,[a],8).creature.kind,v.boss);
  a.dispose();b.dispose();
 }
 assert.ok(widths[2]>widths[0]&&widths[2]>widths[1]);
});
