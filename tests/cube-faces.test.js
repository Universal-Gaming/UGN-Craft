import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three';
import {faceGeometry} from '../src/cube-faces.js';

test('all six face centers sample their original texture and retain edit normals',()=>{
 const cube=new BoxGeometry(),mat=new MeshBasicMaterial();
 for(const layout of [[0,0,1,2,0,0],[0,0,1,1,0,0],[0,0,1,0,2,0]]){
  const geometry=faceGeometry(cube,layout),mesh=new Mesh(geometry,mat);
  assert.equal(geometry.groups.length,0);
  assert.deepEqual(geometry.index.array,cube.index.array);
  for(let i=0;i<6;i++){
   const normal=new Vector3().setComponent(i>>1,i%2?-1:1);
   const hit=new Raycaster(normal.clone().multiplyScalar(2),normal.clone().negate()).intersectObject(mesh)[0];
   assert.ok(hit.face.normal.equals(normal));
   assert.equal(Math.floor(hit.uv.x*2)+2*Math.floor((1-hit.uv.y)*2),layout[i]);
  }
 }
 assert.equal(cube.groups.length,6);
});

test('atlas UV corners leave a half-texel margin inside their own tile',()=>{
 const geometry=faceGeometry(new BoxGeometry(),[0,0,1,2,0,0]);
 const uv=geometry.attributes.uv;
 for(let i=0;i<uv.count;i++){
  for(const value of [uv.getX(i),uv.getY(i)]){
   const cell=value*2-Math.floor(value*2);
   assert.ok(cell>=.5/16-1e-7&&cell<=15.5/16+1e-7);
  }
 }
});
