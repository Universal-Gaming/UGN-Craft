import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {shardborn} from '../src/hostile-forms.js';
import {pastureModel} from '../src/animal-forms.js';
import {rig,animate} from '../src/animation.js';

const source={id:1,x:0,y:0,z:0,yaw:0,hp:16};
const meshList=v=>{const result=[];v.g.traverse(o=>{if(o.isMesh)result.push(o)});return result};
for(const [factory,kinds,budget] of [[shardborn,['Strider','Skitter','Sentinel'],16],[pastureModel,['Cow','Pig','Sheep','Chicken','Glintback','Bristlewing'],10]]){
 for(const kind of kinds)test(kind+' has shared, bounded geometry and independent animated joints',()=>{
  const scene=new T.Scene(),m={...source,kind},adult=factory(scene,m),other=factory(scene,{...m,x:3,baby:true});
  assert.ok(adult.preRigged);
  const list=meshList(adult),list2=meshList(other);
  assert.ok(list.length>0&&list.length<=budget,JSON.stringify({kind,draws:list.length}));
  assert.equal(list.length,list2.length);
  assert.equal(other.g.scale.x,adult.g.scale.x*.5);
  for(let i=0;i<list.length;i++){
   assert.equal(list[i].geometry,list2[i].geometry);
   assert.notEqual(list[i],list2[i]);
   const pos=list[i].geometry.attributes.position;
   assert.ok(pos.count>0&&pos.array.every(Number.isFinite));
   assert.equal(pos.count,list[i].geometry.attributes.color.count);
  }
  const box=new T.Box3().setFromObject(adult.g);
  assert.ok(box.min.y>=-.25&&box.max.y<=2.3,JSON.stringify(box));
  assert.ok(box.max.x-box.min.x<2.5);
  rig(adult,m);rig(other,m);
  assert.equal(adult.g.parent,scene);
  const move={...m,z:.4,yaw:.5,wind:kind==='Strider'?.5:0,graze:1};
  for(let i=0;i<6;i++)animate(adult,move,.03);
  assert.ok(adult.g.position.z>0);
  assert.equal(other.g.position.z,0);
  if(adult.head)assert.notEqual(adult.head.rotation.x,other.head.rotation.x);
  if(adult.hips.length)assert.ok(adult.hips.some(h=>Math.abs(h.rotation.x)+Math.abs(h.rotation.y)>0));
  assert.ok(scene.children.length===2);
  scene.updateMatrixWorld(true);
  const ray=new T.Raycaster(new T.Vector3(adult.g.position.x,box.max.y*.55,5),new T.Vector3(0,0,-1));
  assert.ok(ray.intersectObject(adult.g,true).length>0,kind+' remains raycastable');
 });
}
test('unrecognized species use existing fallback',()=>{const scene=new T.Scene();assert.equal(shardborn(scene,{kind:'unknown'}),undefined);assert.equal(pastureModel(scene,{kind:'unknown'}),undefined);assert.equal(scene.children.length,0)});
