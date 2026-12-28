import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {creatureBodyMeshes,pickCreature} from '../src/creature-pick.js';
const cube=(w=1,h=1,d=1)=>new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({side:T.DoubleSide}));
const ray=(x,y,z)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(0,0,-1));
function visual(id,z=0){
 const g=new T.Group(),body=cube(),warning=new T.Group();const ring=cube(8,.05,8);
 g.position.z=z;body.position.y=1;warning.add(ring);g.add(body,warning);
 return {g,warning,body,m:{id}};
}
test('combat never targets visible or hidden guardian telegraphs',()=>{
 const v=visual(1);
 assert.deepEqual(creatureBodyMeshes(v),[v.body]);
 assert.equal(pickCreature(ray(2,0,5),[v],8),undefined);
 v.warning.visible=false;
 assert.equal(pickCreature(ray(2,0,5),[v],8),undefined);
 assert.equal(pickCreature(ray(0,1,5),[v],8).distance,4.5);
});
test('body pick uses current pose, real surface, visibility, closest target and terrain limit',()=>{
 const a=visual(1),b=visual(2,2),r=ray(0,1,5);
 assert.equal(pickCreature(r,[a,b],8).creature.id,2);
 assert.equal(pickCreature(r,[a,b],2),undefined);
 b.body.visible=false;assert.equal(pickCreature(r,[a,b],8).creature.id,1);
 a.body.position.x=2;assert.equal(pickCreature(r,[a,b],8),undefined);
 a.body.position.x=0;a.g.visible=false;assert.equal(pickCreature(r,[a,b],8),undefined);
});
test('single mesh arrow geometry places its silver point at the flight endpoint',async()=>{
 const {arrowGeometry}=await import('../src/arrow-art.js');const g=arrowGeometry();
 g.computeBoundingBox();assert.ok(g.boundingBox.max.z<0.001&&g.boundingBox.max.z>-.01);
 assert.ok(g.boundingBox.min.z<-.58);assert.equal(g.attributes.color.count,g.attributes.position.count);
 assert.equal(g.groups.length,0);g.dispose();
});
