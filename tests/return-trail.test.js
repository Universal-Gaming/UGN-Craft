import test from 'node:test';
import assert from 'node:assert/strict';
import {returnTrail,directions} from '../src/return-trail.js';
const p=(x,y=0,z=0)=>({x,y,z});
test('walk a bend and a ladder in reverse, restoring progress mid-route',()=>{
 const trail=returnTrail();const camera={position:p(4,5,4),rotation:{y:0}};
 trail.start(p(0));trail.step(p(4));trail.step(p(4,0,4));trail.step(camera.position);
 trail.retrace(camera.position);
 assert.equal(directions(camera,trail.target),'5 m below');
 trail.step(p(4,0,4));
 const back=returnTrail(JSON.parse(JSON.stringify(trail.snapshot())));
 assert.deepEqual(back.target,p(4));
 back.step(p(4));back.step(p(0));
 assert.equal(back.mode,'arrived');assert.equal(back.target,null);
 assert.equal(directions(camera,{x:4,z:4}),'Here');
});
test('never connect a teleport or forget the starting point on long trails',()=>{
 const trail=returnTrail();trail.start(p(0));trail.step(p(60));
 assert.equal(trail.mode,'paused');assert.equal(trail.path.length,1);
 trail.start(p(0));for(let i=1;i<=600;i++)trail.step(p(i*2));
 assert.equal(trail.path.length,512);assert.equal(trail.mode,'paused');
 assert.deepEqual(trail.path[0],p(0));trail.clear();assert.equal(trail.mode,'idle');
});
test('discard broken coordinates, retain independent snapshots',()=>{
 const trail=returnTrail({mode:'record',path:[null,{},p(3),p(5,NaN)]});
 const old=trail.snapshot();trail.step(p(7));assert.deepEqual(old.path,[p(3)]);
});
