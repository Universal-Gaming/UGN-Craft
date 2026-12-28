import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {impactProfile,impactChips,impactSounds,appendChips,advanceChips,debrisLimit} from '../src/mining-feedback.js';
import {miningDebris} from '../src/mining-debris.js';
import {gestureStyle,gesturePose} from '../src/tool-motion.js';
test('material feedback separates common surfaces without changing rules',()=>{
 const cases={'Oak Log':'wood','Grass':'soil','Iron Ore':'stone','Oak Leaves':'foliage','Glass':'glass','Water':'liquid','Farmland':'soil','Short Grass':'foliage'};
 for(const [name,expected] of Object.entries(cases))assert.equal(impactProfile({name}),expected);
 assert.equal(new Set(Object.values(impactSounds).map(s=>s.filter)).size,6);
});
test('partial and breaking chips are colored and directed away from all six faces',()=>{
 for(const axis of [0,1,2])for(const sign of [-1,1]){
  const n=[0,0,0];n[axis]=sign;const point=[3,4,5];
  for(const broken of [false,true]){
   const list=impactChips(point,n,{name:'Stone',color:0x456789},broken,()=>.5);
   assert.equal(list.length,broken?16:5);
   for(const p of list){assert.ok((p.position[axis]-point[axis])*sign>0);assert.ok(p.velocity[axis]*sign>0);assert.equal(p.color,0x456789);assert.ok(p.life>0);}
  }
 }
 assert.deepEqual(impactChips([0,0,0],[0,0,0],{}),[]);
 assert.deepEqual(impactChips([NaN,0,0],[1,0,0],{}),[]);
});
test('particle cap is strict and lifetime is pause-safe',()=>{
 const chips=[];
 for(let i=0;i<20;i++)appendChips(chips,impactChips([0,0,0],[0,1,0],{},true,()=>.5));
 assert.equal(chips.length,debrisLimit);
 const first=JSON.stringify(chips[0]);advanceChips(chips,0);assert.equal(JSON.stringify(chips[0]),first);
 advanceChips(chips,1);assert.equal(chips.length,0);
});
test('real Three.js pool remains one mesh and clears after expiration',()=>{
 const scene=new THREE.Scene(),fx=miningDebris(scene),mesh=scene.children[0];
 for(let i=0;i<10;i++)fx.impact([0,1,0],[0,1,0],{color:0x467322},true);
 assert.equal(scene.children.length,1);assert.equal(mesh.count,debrisLimit);
 assert.ok(mesh.visible);assert.ok(mesh.instanceColor);fx.update(1);assert.equal(mesh.count,0);assert.equal(mesh.visible,false);
});
test('gestures have distinct motion, bounded peak and continuous rest endpoints',()=>{
 const kinds=['Pickaxe','Axe','Shovel','Sword','Hoe','hand'];
 const poses=kinds.map(kind=>{const s=gestureStyle(kind),pose=gesturePose(s,s.duration*.36);assert.ok(pose.pitch>0&&pose.pitch<1);assert.ok(pose.reach>0&&pose.reach<.2);assert.equal(gesturePose(s,0).pitch,0);assert.equal(gesturePose(s,s.duration).pitch,0);return JSON.stringify(pose)});
 assert.equal(new Set(poses).size,kinds.length);
 assert.ok(gesturePose(gestureStyle('Pickaxe','use'),.1).pitch<gesturePose(gestureStyle('Pickaxe'),.1).pitch);
});
