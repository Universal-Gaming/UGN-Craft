import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene} from 'three';
import {rig,animate} from '../src/animation.js';
import {hostiles} from '../src/hostiles.js';
import {animals} from '../src/animals.js';
const start=(kind,id=1)=>({kind,id,x:0,y:5,z:0,yaw:0,hp:10});
const pose=(v,m,seconds=.4)=>{for(let t=0;t<seconds;t+=.025)animate(v,m,.025)};
test('ordinary attack preparations visibly differ across the three hostile rigs',()=>{
 const scene=new Scene(),build=hostiles(scene);
 for(const kind of ['Strider','Skitter','Sentinel']){
  const m=start(kind),v=build(m);rig(v,m);pose(v,{...m,wind:.4});
  assert.ok(v.pace>.8);assert.ok(v.signal.scale.x>1.15);
  if(kind==='Strider')assert.ok(Math.abs(v.arms[0].rotation.x-v.arms[1].rotation.x)>.3);
  if(kind==='Skitter')assert.ok(v.body.position.y<0);
  if(kind==='Sentinel')assert.ok(v.body.position.y>.1);
  pose(v,{...m,wind:0,cool:1},.8);assert.ok(v.pace<.02);
  v.g.updateMatrixWorld(true);v.g.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
 }
});
test('idle wildlife scans, grazes and startled gait remains anchored',()=>{
 const scene=new Scene(),build=animals(scene);
 const m=start('Cow'),v=build(m);rig(v,m);
 pose(v,{...m,graze:2});assert.ok(v.head.rotation.x>.7);
 pose(v,{...m,graze:0,flee:2,z:1});assert.ok(v.head.rotation.x<.3);assert.ok(v.alert>.8);
 const hare=start('Gloam Hare',2),h=build(hare);rig(h,hare);
 for(let i=0;i<150;i++)animate(h,{...hare,x:i*.03,flee:2},.03);
 assert.equal(h.motionY,5);assert.ok(h.g.position.y>=5&&h.g.position.y<5.1);
});
