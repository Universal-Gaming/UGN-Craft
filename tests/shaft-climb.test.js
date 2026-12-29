import test from 'node:test';
import assert from 'node:assert/strict';
import {EYE} from '../src/player-collision.js';
import {climbContact,climbVelocity,climbRise,safeClimbPosition,climbCheckpoint} from '../src/shaft-climb.js';
import {validCheckpoint} from '../src/checkpoint.js';
import {playerPhysics} from '../src/physics.js';
const blocks=[{name:'Stone'},{name:'Ladder',shape:'thin'},{name:'Scaffolding',shape:'thin'},{name:'Lava',fluid:true},{name:'Water',fluid:true}];
const p=(x,y,z=0)=>({x,y,z});
const shaft=(id=1)=>{const w=new Map();for(let y=1;y<=6;y++)w.set('0,'+y+',0',id);w.set('0,0,0',0);return w};
test('climb contact uses real cells, includes final rung and cannot grip a neighboring empty column',()=>{
 const w=shaft();assert.equal(climbContact(w,blocks,p(0,3)),'Ladder');
 assert.equal(climbContact(w,blocks,p(.51,3)),null);assert.equal(climbContact(w,blocks,p(0,6.5+EYE)),'Ladder');
 assert.equal(climbContact(w,blocks,p(0,6.5+EYE+.1)),null);
 assert.equal(climbContact(shaft(2),blocks,p(0,3)),'Scaffolding');
 for(const q of [null,p(Infinity,3),p(0,NaN)])assert.equal(climbContact(w,blocks,q),null);
});
test('climb command is stable at rest and contradictory inputs cancel',()=>{
 const keys=new Set();assert.equal(climbVelocity(keys),0);keys.add('Space');assert.equal(climbVelocity(keys),4);
 keys.add('ControlLeft');assert.equal(climbVelocity(keys),0);keys.delete('Space');assert.equal(climbVelocity(keys),-3.2);
});
test('upward motion stops at the end of a ladder and cannot skip a disconnected gap',()=>{
 const w=shaft(),top=6.5+EYE+.055;const from=p(0,top-.04);
 const delta=climbRise(w,blocks,from,.2);assert.ok(delta>.039&&delta<.041,delta);
 assert.ok(climbContact(w,blocks,p(0,from.y+delta)));
 for(let y=3;y<=5;y++)w.delete('0,'+y+',0');
 const r=climbRise(w,blocks,p(0,2),8);
 assert.ok(2+r<4.18);assert.equal(climbContact(w,blocks,p(0,2+r)),'Ladder');
});
test('checkpoint is backward compatible, validates actual grip, rejects obstructions and wet saves',()=>{
 const w=shaft(),cp={position:[0,4,0],yaw:0,pitch:0,day:.2,climb:true};
 assert.deepEqual(validCheckpoint(cp),cp);assert.ok(climbCheckpoint(cp,w,blocks));
 assert.equal(validCheckpoint({...cp,climb:false}),null);assert.equal(validCheckpoint({...cp,skiff:true}),null);
 assert.equal(climbCheckpoint({...cp,climb:undefined},w,blocks),false);
 w.set('0,4,0',0);assert.equal(safeClimbPosition(w,blocks,cp.position),false);
 w.set('0,4,0',4);assert.equal(safeClimbPosition(w,blocks,cp.position),false);
 w.clear();assert.equal(climbCheckpoint(cp,w,blocks),false);
});
test('real player physics grips, climbs and descends, stops at top, steps off and resumes gravity',()=>{
 globalThis.document={createElement:()=>({style:{}}),body:{append(){}}};globalThis.location={search:'?mode=survival'};globalThis.addEventListener=()=>{};
 try{
  const w=shaft(),camera={position:p(0,.5+EYE)},keys=new Set(),physics=playerPhysics(w,camera,keys,{},blocks);
  const run=(n,dx=0,dz=0)=>{for(let i=0;i<n;i++)physics.step(1/60,dx,dz)};
  const initial=camera.position.y;run(60);assert.equal(camera.position.y,initial);assert.equal(physics.climbing,'Ladder');
  keys.add('Space');run(60);assert.ok(camera.position.y>initial+3.9);
  keys.clear();const held=camera.position.y;run(90);assert.equal(camera.position.y,held);
  keys.add('ControlLeft');run(30);assert.ok(camera.position.y<held-1.5);
  keys.clear();keys.add('Space');run(180);const top=camera.position.y;assert.ok(top>=6.5+EYE&&top<6.5+EYE+.06);
  run(60);assert.equal(camera.position.y,top);
  // A landing alongside the last rung; horizontal exit fits ordinary collision.
  w.set('1,6,0',0);keys.clear();run(24,.065,0);
  assert.ok(camera.position.x>.8);assert.equal(physics.climbing,null);assert.ok(Math.abs(camera.position.y-(6.5+EYE))<.1);
  w.delete('1,6,0');const height=camera.position.y;run(15);assert.ok(camera.position.y<height-.3);
 }finally{delete globalThis.document;delete globalThis.location;delete globalThis.addEventListener}
});
