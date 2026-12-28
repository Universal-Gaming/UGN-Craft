import test from 'node:test';
import assert from 'node:assert/strict';
import {fluidAtPoint} from '../src/fluid-surface.js';
import {playerPhysics,swimVelocity} from '../src/physics.js';
const blocks=[{name:'Stone'},{name:'Water',fluid:true},{name:'Flowing Water',fluid:true},{name:'Lava',fluid:true}];
const p=(x,y,z=0)=>({x,y,z});
test('immersion uses the visible fluid boundary and handles columns, flowing and negatives',()=>{
 const w=new Map([['0,0,0',1],['-1,0,0',2],['2,0,0',3]]);
 assert.equal(fluidAtPoint(w,blocks,p(0,.42)),'water');assert.equal(fluidAtPoint(w,blocks,p(0,.44)),null);
 assert.equal(fluidAtPoint(w,blocks,p(-.6,.41)),'water');assert.equal(fluidAtPoint(w,blocks,p(2,.4)),null);assert.equal(fluidAtPoint(w,blocks,p(2,.39)),'lava');
 assert.equal(fluidAtPoint(w,blocks,p(0,1.4),-1),'water');
 w.set('0,1,0',2);assert.equal(fluidAtPoint(w,blocks,p(0,.49)),'water');assert.equal(fluidAtPoint(w,blocks,p(0,1.43)),null);
 w.set('0,1,0',0);assert.equal(fluidAtPoint(w,blocks,p(0,.49)),'water');
 assert.equal(fluidAtPoint(w,blocks,p(3,0)),null);
});
test('real survival physics gently surfaces from deep water, floats at the surface and obeys explicit dive',()=>{
 globalThis.document={createElement:()=>({style:{}}),body:{append(){}}};globalThis.location={search:'?mode=survival'};globalThis.addEventListener=()=>{};
 try{
  const world=new Map();for(let y=-2;y<=2;y++)world.set('0,'+y+',0',1);
  const camera={position:p(0,1)},keys=new Set();const physics=playerPhysics(world,camera,keys,{},blocks);
  for(let i=0;i<240;i++)physics.step(1/60,0,0);
  assert.ok(camera.position.y>2.42&&camera.position.y<2.45,camera.position.y);
  const surfaced=camera.position.y;for(let i=0;i<120;i++)physics.step(1/60,0,0);assert.equal(camera.position.y,surfaced);
  keys.add('ControlLeft');for(let i=0;i<20;i++)physics.step(1/60,0,0);assert.ok(camera.position.y<1.5);
  keys.clear();keys.add('Space');for(let i=0;i<20;i++)physics.step(1/60,0,0);assert.ok(camera.position.y>2.4);
  assert.equal(swimVelocity(new Set(),true),.75);assert.equal(swimVelocity(new Set(),false),0);
 }finally{delete globalThis.document;delete globalThis.location;delete globalThis.addEventListener}
});
