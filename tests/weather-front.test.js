import test from 'node:test';
import assert from 'node:assert/strict';
import {weatherFront,weatherCount,weatherSheltered,stormCapacity} from '../src/weather-front.js';

test('weather is seeded, spatially continuous and wraps exactly at midnight',()=>{
 const get=(day,x=0,z=0,seed=42)=>weatherFront(seed,x,z,day,'plains');
 assert.deepEqual(get(.62),get(.62));
 assert.deepEqual(get(0),get(1));
 assert.deepEqual(get(-.25),get(.75));
 assert.notEqual(get(.62).strength,get(.62,0,0,43).strength);
 for(let i=0;i<100;i++){
  const phase=i/100,now=get(phase,100,-200),next=get(phase,100.1,-200);
  assert.ok(Math.abs(now.strength-next.strength)<.01);
  assert.ok(now.strength>=0&&now.strength<=1);
 }
 const strengths=Array.from({length:100},(_,i)=>get(i/100).strength);
 assert.ok(Math.max(...strengths)>.55&&Math.min(...strengths)===0);
});
test('regional weather types are original and never change terrain or saved clocks',()=>{
 const regions={taiga:'snow',desert:'dust',plains:'rain',Glasswake:'snow','Aurora Highlands':'crystal','Jade Basin':'spore','Ember Reach':'ash','Mooncap Hollow':'spore','Tideglass Fen':'rain','Rosefire Grove':'ash'};
 for(const [name,kind] of Object.entries(regions)){
  const w=weatherFront(1,10,10,.3,name);
  assert.equal(w.kind,kind);assert.ok(Number.isFinite(w.strength));assert.ok(w.color>0);
  assert.ok(w.fall!==0||w.drift!==0);
 }
 assert.equal(weatherFront(42,0,0,.3,'__proto__').kind,'rain');
 assert.ok(Number.isFinite(weatherFront(NaN,Infinity,NaN,NaN,'plains').strength));
});
test('mobile weather budgets scale with intensity and vanish during clear phases',()=>{
 assert.equal(weatherCount(0,1),56);
 assert.equal(weatherCount(1,1),112);
 assert.equal(weatherCount(2,1),stormCapacity);
 assert.equal(weatherCount(0,.5),28);
 assert.equal(weatherCount(2,.01),0);
 assert.equal(weatherCount(2,NaN),0);
 assert.equal(weatherCount(2,5),stormCapacity);
});
test('cover detects tall roofs, cave ceilings and glass but ignores fluids and decor',()=>{
 const blocks=[{name:'Stone'},{name:'Glass'},{name:'Water',fluid:'water'},{name:'Flower',shape:'plant'},{name:'Gate',open:true}];
 const p={x:0,y:20,z:0},world=new Map();
 assert.equal(weatherSheltered(world,blocks,p,10),false);
 assert.equal(weatherSheltered(world,blocks,p,25),true);
 for(const id of [2,3,4]){world.set('0,100,0',id);assert.equal(weatherSheltered(world,blocks,p,10),false)}
 world.set('0,100,0',1);assert.equal(weatherSheltered(world,blocks,p,10),true);
 world.delete('0,100,0');world.set('1,100,0',0);assert.equal(weatherSheltered(world,blocks,p,10),false);
 world.set('0,19,0',0);assert.equal(weatherSheltered(world,blocks,p,10),false);
});
