import test from 'node:test';
import assert from 'node:assert/strict';
import {foodLure,husbandryIntent,lureStop} from '../src/husbandry.js';
import {population} from '../src/population.js';
const cow={id:1,kind:'Cow',x:0,y:.5,z:0,yaw:0,hp:10};
const player={x:6,y:2,z:0,survival:true,heldFood:'Wheat'};
test('food lures matching adult wildlife only within visible, near-level range',()=>{
 assert.equal(foodLure(cow,player).yaw,Math.PI/2);
 for(const extra of [{baby:1},{love:1},{flee:1},{stun:1},{kind:'Pig'},{kind:'Strider'}])assert.equal(foodLure({...cow,...extra},player),null);
 for(const extra of [{heldFood:null},{heldFood:'Carrot'},{survival:false},{x:9},{y:7}])assert.equal(foodLure(cow,{...player,...extra}),null);
 assert.equal(foodLure(cow,player,(x,y,z)=>x===3),null);
 assert.ok(foodLure({...cow,cool:20},player));
 assert.equal(foodLure(cow,{...player,x:1}).stepLimit,0);
});
test('local herd advances without feed consumption, keeps a gap, and releases on deselection',()=>{
 const sim=population({ground:()=>.5,state:{mobs:[{...cow,graze:5}]},random:()=>.6});
 for(let i=0;i<40;i++)sim.step(.1,[player],1,assert.fail);
 const m=sim.mobs[0];
 assert.ok(Math.abs(Math.hypot(m.x-player.x,m.z-player.z)-lureStop)<.001);
 assert.equal(m.love,0);assert.equal(m.graze,0);assert.ok(sim.lured.has(1));
 assert.equal(JSON.parse(JSON.stringify(sim.snapshot())).mobs[0].lured,undefined);
 sim.step(.1,[{...player,heldFood:null}],1,assert.fail);
 assert.equal(sim.lured.size,0);
});
test('lure steering refuses a cliff, solid barrier, or water-like missing ground',()=>{
 for(const ground of [(x,z)=>x>.5?-4:.5,(x,z)=>x>.5?null:.5]){
  const sim=population({ground,state:{mobs:[{...cow}]},random:()=>.6});
  for(let i=0;i<8;i++)sim.step(.1,[player],1,assert.fail);
  assert.ok(sim.mobs[0].x<=.5);
 }
 const sim=population({ground:()=>.5,solid:x=>x===1,state:{mobs:[{...cow,graze:2}]},random:()=>.6});
 sim.step(.1,[player],1,assert.fail);assert.equal(sim.lured.size,0);assert.equal(sim.mobs[0].x,0);
});
test('intent distinguishes feeding and gathering from blocked or unrelated uses',()=>{
 assert.deepEqual(husbandryIntent(cow,'Wheat'),{label:'Feed',reason:'',product:null,consume:'Wheat'});
 assert.match(husbandryIntent({...cow,love:20},'Wheat').reason,/already fed/);
 assert.match(husbandryIntent({...cow,cool:4.2},'Wheat').reason,/5s/);
 assert.match(husbandryIntent({...cow,baby:44.4},'Bucket').reason,/45s/);
 assert.deepEqual(husbandryIntent(cow,'Bucket'),{label:'Gather',reason:'',product:'Milk Bucket',consume:'Bucket'});
 assert.match(husbandryIntent({...cow,harvest:3},'Bucket').reason,/3s/);
 assert.equal(husbandryIntent(cow,'Carrot'),null);
 assert.equal(husbandryIntent({kind:'Chicken'},null).product,'Egg');
 assert.equal(husbandryIntent({kind:'Strider'},null),null);
});
test('breeding still produces a calf and starts both parent cooldowns with held food present',()=>{
 const sim=population({ground:()=>.5,state:{mobs:[{...cow,love:20},{...cow,id:2,x:1,love:20}]},random:()=>.6});
 sim.step(.1,[player],1,assert.fail);
 assert.equal(sim.mobs.length,3);assert.ok(sim.mobs[2].baby>0);
 assert.ok(sim.mobs.slice(0,2).every(m=>m.cool>59&&!m.love));
});
test('creature HUD reports the active lure and recovery without saving transient state',async()=>{
 const {describeCreature}=await import('../src/creature-focus.js');
 assert.match(describeCreature({...cow,lured:true,cool:4.3},true).hint,/Following Wheat · Resting 5s/);
 assert.match(describeCreature({...cow,lured:true,cool:0,harvest:4},true).hint,/Milk Bucket in 4s/);
 assert.doesNotMatch(describeCreature({...cow,lured:true,flee:2},true).hint,/Following/);
 assert.doesNotMatch(describeCreature({...cow,lured:true},false).hint,/Following/);
});
