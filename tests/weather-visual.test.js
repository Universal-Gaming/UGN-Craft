import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {weatherVisual} from '../src/weather-visual.js';
import {weatherFront} from '../src/weather-front.js';

test('weather uses a single visual draw and the same bounded geometry over time',()=>{
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),update=weatherVisual(scene,camera);
 const group=scene.getObjectByName('UGN regional weather'),[points,lines]=group.children;
 const rain={...weatherFront(42,0,0,0,'plains'),strength:1},snow={...weatherFront(42,0,0,0,'taiga'),strength:.5};
 const pool=points.geometry.getAttribute('position').array;
 update(.016,0,rain,false,false);
 assert.equal(lines.visible,true);assert.equal(points.visible,false);
 assert.equal(lines.geometry.drawRange.count,112);
 for(let i=0;i<112*3;i++)assert.ok(Number.isFinite(lines.geometry.getAttribute('position').array[i]));
 camera.position.set(900000,150,-900000);
 update(.016,1,snow,false,false);
 assert.equal(points.visible,true);assert.equal(lines.visible,false);
 assert.equal(points.geometry.drawRange.count,56);
 assert.equal(points.geometry.getAttribute('position').array,pool);
 assert.ok(pool.every(n=>Math.abs(n)<=11));
 assert.deepEqual(group.position.toArray(),camera.position.toArray());
 update(.016,2,snow,true,false);assert.equal(points.visible||lines.visible,false);
 update(.016,2,rain,false,true);assert.equal(points.visible||lines.visible,false);
 update(.016,2,{...rain,strength:0},false,false);assert.equal(points.visible||lines.visible,false);
});
