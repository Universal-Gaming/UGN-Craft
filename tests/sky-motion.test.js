import test from 'node:test';
import assert from 'node:assert/strict';
import {orbit,wrap} from '../src/sky-motion.js';
test('distant clouds stay local and only wrap past terrain visibility',()=>{
 for(const x of [-80000,-70,0,50,92400]){
  const a=wrap(2,x),b=wrap(2.1,x);
  assert.ok(Math.abs(a-x)<=96);
  if(Math.abs(a-x)<80)assert.ok(Math.abs(b-a-.1)<1e-8);
 }
});
test('sun crosses the horizon and returns to its original heading',()=>{
 assert.equal(orbit(.25)[1],1);
 assert.equal(orbit(.75)[1],-1);
 assert.equal(orbit(0)[0],orbit(1)[0]);
});
import {Scene,PerspectiveCamera,Fog} from 'three';
import {skyDetails} from '../src/sky.js';
test('one cloud batch follows long-distance travel and stars stay within the low clip plane',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(75,1,.1,65);
 scene.fog=new Fog(0,18,42);
 const sky=skyDetails(scene,camera);
 for(const x of [0,25000,-9999]){
  camera.position.set(x,18,-x);
  sky.update(.016,0,.75);
  const clouds=scene.children.filter(o=>o.isInstancedMesh);
  assert.equal(clouds.length,1);assert.ok(clouds[0].count>0);
  const stars=scene.children.find(o=>o.isPoints);
  assert.ok(stars.visible&&stars.scale.x<camera.far&&stars.position.equals(camera.position));
  assert.equal(scene.children.filter(o=>o.geometry.type==='CircleGeometry'&&o.visible).length,1);
  sky.update(.1,1,.25);assert.equal(stars.visible,false);
 }
});
