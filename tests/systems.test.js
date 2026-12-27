import {rig,animate} from '../src/animation.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {population} from '../src/population.js';
import {signals,solveFlows} from '../src/mechanics.js';
import {animals} from '../src/animals.js';
import {hostiles} from '../src/hostiles.js';
import {Scene} from 'three';
test('model factories can restore all species and damaged babies',()=>{
 const scene=new Scene(),wild=animals(scene,null,null,null,null,true),enemy=hostiles(scene);
 const sim=population({ground:()=>4});
 for(const kind of ['Cow','Sheep','Chicken','Pig','Glintback','Bristlewing','Sentinel','Skitter','Strider']){
 const m=sim.spawn(kind,0,0,true);const v=wild(m)||enemy(m);assert.ok(v);
 rig(v,m);m.x+=.1;animate(v,m,.05);v.g.updateMatrixWorld();
 v.g.traverse(part=>assert.ok(part.matrixWorld.elements.every(Number.isFinite)));
 }
 sim.act({x:0,y:5,z:0},{action:'hit',id:1,tool:null});
 const restored=population({ground:()=>4,state:JSON.parse(JSON.stringify(sim.snapshot()))});
 assert.equal(restored.mobs[0].hp,8);assert.equal(restored.mobs[0].baby,120);assert.equal(restored.spawn('Cow',0,0).id,10);
});
test('water falls before spreading, lava has shorter reach, both cool on contact',()=>{
 const map=new Map([['0,3,0','Water']]);
 const run=()=>solveFlows([...map.keys()],k=>map.get(k)||(k.split(',')[1]==='0'?'Stone':null),()=>true,()=>20);
 let f=run();assert.equal(f.get('0,2,0'),'Flowing Water');assert.ok(!f.has('1,3,0'));assert.ok(f.has('5,1,0'));assert.ok(!f.has('6,1,0'));
 map.set('0,3,0','Lava');assert.ok(!run().has('4,1,0'));
 map.set('2,1,0','Water');assert.ok([...run().values()].includes('Obsidian'));
 map.set('1,1,0','Lava');assert.ok(!run().has('1,1,0'));assert.ok(!run().has('2,1,0'));
 map.clear();assert.equal(run().size,0);
});
test('buttons, switches and plates combine across copper and release',()=>{
 const map=new Map([['0,1,0','Oak Pressure Plate'],['1,1,0','Copper Block'],['2,1,0','Signal Lamp'],['1,1,1','Oak Door'],['1,1,-1','Oak Button'],['1,2,0','Switch']]);
 const run=(feet=[],pulses=[])=>[...signals(map.keys(),k=>map.get(k),feet,new Set(pulses)).outputs.values()];
 assert.deepEqual(run(),[false,false]);assert.deepEqual(run([{x:0,y:.5,z:0}]),[true,true]);assert.deepEqual(run([],['1,1,-1']),[true,true]);map.set('1,2,0','Switch On');assert.deepEqual(run(),[true,true]);
});
