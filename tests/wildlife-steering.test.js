import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,bodyClear} from '../src/encounters.js';
import {nearestAdult,herdHeading} from '../src/wildlife-steering.js';
import {population} from '../src/population.js';
const cow=(id,x,z,extra={})=>({id,kind:'Cow',x,y:.5,z,yaw:0,...extra});
test('young wildlife chooses closest same-species adult',()=>{
 const calf=cow(1,0,0,{baby:60});
 const others=[cow(2,8,0),cow(3,2,0),cow(4,.5,0,{baby:12}),{...cow(5,.1,0),kind:'Pig'}];
 assert.equal(nearestAdult(calf,others).id,3);
 assert.equal(nearestAdult(calf,others,1),null);
});
test('herd turns toward distant companions and separates crowded adults',()=>{
 const m=cow(1,0,0);
 assert.equal(herdHeading(m,[m,cow(2,8,0)],0),Math.PI/2);
 assert.equal(herdHeading(m,[m,cow(2,.5,0)],0),-Math.PI/2);
 assert.equal(herdHeading(m,[m,cow(2,8,0,{flee:2})],.4),.4);
 assert.ok(Number.isFinite(herdHeading(m,[m,cow(2,0,0)],0)));
});
test('body clearance rejects fence or low roof while preserving open ground',()=>{
 const m=cow(1,0,0);
 assert.equal(bodyClear(m,1,.5,0,(x,y,z)=>x===1&&y===1),false);
 assert.equal(bodyClear(m,1,.5,0,(x,y,z)=>x===1&&y===2),false);
 assert.equal(bodyClear({...m,kind:'Chicken'},1,.5,0,(x,y,z)=>x===1&&y===2),true);
 assert.equal(bodyClear(m,1,.5,0,()=>false),true);
});
test('regular movement detours around blocked cells, avoids cliffs and steps up one block',()=>{
 const m=cow(1,0,0);m.yaw=Math.PI/2;
 assert.equal(advance(m,1,()=>.5,(x,y,z)=>x===1&&z===0),true);
 assert.notDeepEqual([Math.round(m.x),Math.round(m.z)],[1,0]);
 const a=cow(2,0,0);assert.equal(advance(a,1,()=>-3),false);
 const b=cow(3,0,0);assert.equal(advance(b,1,()=>1.5),true);assert.equal(b.y,1.5);
});
test('population baby follows nearest adult rather than insertion order',()=>{
 const sim=population({ground:()=>.5,random:()=>.6});
 const calf=sim.spawn('Cow',0,0,true);sim.spawn('Cow',-8,0);sim.spawn('Cow',3,0);
 sim.step(.1,[{x:0,y:2,z:0,survival:true}],1,assert.fail);
 assert.ok(calf.x>0);
});

test('new ordinary spawns reject occupied body columns without changing saved records',()=>{
 const sim=population({ground:()=>.5,solid:(x,y,z)=>x===2&&y===1&&z===0});
 assert.equal(sim.spawn('Cow',2,0),undefined);assert.equal(sim.mobs.length,0);
 assert.equal(sim.spawn('Cow',0,0).id,1);
 const saved=JSON.parse(JSON.stringify(sim.snapshot()));
 const restored=population({ground:()=>.5,state:saved});assert.equal(restored.mobs[0].id,1);
});
