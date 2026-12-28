import test from 'node:test';
import assert from 'node:assert/strict';
import {compassFrame} from '../src/wayfinder.js';
const p={x:0,z:0};
test('cardinal heading matches yaw and world axis convention',()=>{
 for(const [yaw,heading,facing] of [[0,0,'N'],[-Math.PI/2,90,'E'],[Math.PI,180,'S'],[Math.PI/2,270,'W'],[-Math.PI/4,45,'NE']]){
  const f=compassFrame(yaw,p,null);assert.equal(f.heading,heading);assert.equal(f.facing,facing);assert.ok(f.ticks.some(t=>t.offset===0&&t.label===facing));
 }
});
test('tracked point aligns across the wrap, clips offside and marks arrival',()=>{
 const north=compassFrame(.02,p,{x:0,z:-20}).mark;assert.ok(north.offset>0&&north.offset<2);assert.equal(north.edge,0);
 const east=compassFrame(0,p,{x:100,z:0}).mark;assert.deepEqual(east,{offset:70,edge:1,here:false,distance:100});
 const west=compassFrame(0,p,{x:-100,z:0}).mark;assert.equal(west.edge,-1);
 assert.equal(compassFrame(0,p,{x:.4,z:.5}).mark.here,true);
 assert.equal(compassFrame(0,p,{x:Infinity,z:0}).mark,null);
});
