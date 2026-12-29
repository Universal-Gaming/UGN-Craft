import test from 'node:test';
import assert from 'node:assert/strict';
import {circuitBook,validCircuit,MAX_CIRCUIT_STOPS} from '../src/expedition-circuit.js';
const p=(name,x,y=45,z=10)=>({name,x,y,z});
const route=()=>{const b=circuitBook();b.add(p('Camp',0));b.add(p('Ridge',12));b.add(p('Lake',24));return b};
test('circuit snapshots use rounded visited waypoint coordinates and reject duplicates or invalid bounds',()=>{
 const b=circuitBook(null,(x,z)=>x>=-32&&x<32&&z>=-32&&z<32);
 const source=p(' Camp ',.2);assert.ok(b.add(source));source.x=99;assert.equal(b.stops[0].x,0);
 assert.equal(b.stops[0].name,'Camp');assert.equal(b.add(p('Too close',3)),false);
 for(const q of [p('Outside',32),p('Missing Y',12,NaN),p('',12),p('Infinity',Infinity)])assert.equal(b.add(q),false);
 assert.ok(b.add(p('Cave',0,33)));assert.equal(b.stops.length,2);
});
test('draft can reorder and remove, active route cannot be edited, paused route resumes same stop',()=>{
 const b=route();assert.equal(b.move(0,-1),false);assert.ok(b.move(2,-1));assert.deepEqual(b.stops.map(p=>p.name),['Camp','Lake','Ridge']);
 assert.ok(b.start());assert.equal(b.remove(0),false);assert.equal(b.move(0,1),false);assert.equal(b.add(p('New',60)),false);assert.equal(b.edit(),false);assert.equal(b.clear(),false);
 assert.equal(b.step(p('Camp',0)).index,1);assert.ok(b.pause());assert.equal(b.step(p('Lake',24)),null);
 assert.ok(b.start());assert.equal(b.target.name,'Lake');assert.deepEqual(circuitBook(b.snapshot()).snapshot(),b.snapshot());
});
test('visits follow order, require real play and height, complete once and survive reload',()=>{
 const b=route();assert.ok(b.start());
 assert.equal(b.step(p('Ridge',12)),null);assert.equal(b.step(p('Camp',0,40)),null);assert.equal(b.step(p('Camp',0),false),null);
 assert.equal(b.step(p('Camp',2,46)).index,1);assert.equal(b.step(p('Lake',24)),null);
 assert.equal(b.step(p('Ridge',12)).index,2);const done=b.step(p('Lake',24));
 assert.deepEqual(done,{name:'Lake',complete:true,index:3});assert.equal(b.target,null);assert.equal(b.completed,1);assert.equal(b.step(p('Lake',24)),null);
 const r=circuitBook(b.snapshot());assert.equal(r.mode,'complete');assert.ok(r.start());assert.equal(r.target.name,'Camp');assert.equal(r.completed,1);
});
test('route capacity, independent copies and clear preserve completed count',()=>{
 const b=circuitBook();for(let i=0;i<MAX_CIRCUIT_STOPS;i++)assert.ok(b.add(p('Stop '+i,i*6)));
 assert.equal(b.add(p('Overflow',60)),false);const all=b.stops;all[0].x=800;assert.equal(b.stops[0].x,0);assert.ok(b.remove(7));assert.equal(b.distance,36);
 assert.ok(b.clear());assert.equal(b.start(),false);
 const r=route();r.start();for(const q of r.stops)r.step(q);r.edit();r.clear();assert.equal(r.completed,1);
});
test('malformed circuit saves fail validation and degrade to empty route',()=>{
 const b=route();b.start();const s=b.snapshot();assert.ok(validCircuit(s));
 for(const malformed of [{...s,index:3},{...s,mode:'complete',index:3},{...s,completed:-1},{...s,mode:'bad'},{...s,stops:[p('One',0)]},{...s,stops:[p('One',0),p('Two',1)]},{...s,stops:[p('One',0),p('Two',12,'low')]}]){
  assert.equal(validCircuit(malformed),false);assert.equal(circuitBook(malformed).stops.length,0);
 }
 assert.equal(validCircuit(s,x=>x<12),false);
});

test('route optimizer finds the shortest open 3D itinerary from current position',()=>{
 const b=circuitBook();
 for(const q of [p('Far',60),p('Near',6),p('Mid',30),p('High',30,57)])assert.ok(b.add(q));
 const origin=p('Player',0);
 const previous=b.remainingDistance(origin);
 const permutations=a=>a.length<2?[a]:a.flatMap((q,i)=>permutations(a.filter((_,j)=>j!==i)).map(rest=>[q,...rest]));
 const cost=a=>a.reduce((sum,q,i)=>{const r=i?a[i-1]:origin;return sum+Math.hypot(q.x-r.x,q.y-r.y,q.z-r.z)},0);
 const exact=Math.min(...permutations(b.stops).map(cost));
 assert.ok(b.optimize(origin));assert.ok(b.remainingDistance(origin)<previous);
 assert.ok(Math.abs(b.remainingDistance(origin)-exact)<1e-8);
 const order=b.stops;assert.ok(b.optimize(origin));assert.deepEqual(b.stops,order);
 assert.ok(b.reverse());assert.deepEqual(b.stops,order.slice().reverse());
 assert.deepEqual(circuitBook(b.snapshot()).snapshot(),b.snapshot());
});
test('route ordering cannot reset ongoing progress, remaining distance excludes visited stops',()=>{
 const b=route();const here=p('Player',0);
 assert.ok(b.start());assert.equal(b.optimize(here),false);assert.equal(b.reverse(),false);
 b.step(here);assert.equal(b.remainingDistance(p('Player',10)),14);
 b.pause();const before=b.snapshot();assert.equal(b.optimize(here),false);assert.equal(b.reverse(),false);assert.deepEqual(b.snapshot(),before);
 assert.ok(b.start());b.step(p('Ridge',12));b.step(p('Lake',24));assert.equal(b.remainingDistance(here),0);
 assert.ok(b.edit());assert.equal(b.optimize({x:NaN,y:45,z:0}),false);assert.equal(b.remainingDistance(null),null);
 assert.ok(b.reverse());assert.equal(b.completed,1);assert.equal(b.index,0);
});
test('eight-stop optimization is bounded and preserves every location exactly once',()=>{
 const b=circuitBook();for(let i=7;i>=0;i--)assert.ok(b.add(p('S'+i,i*10)));
 assert.ok(b.optimize(p('Player',0)));assert.deepEqual(b.stops.map(q=>q.name),Array.from({length:8},(_,i)=>'S'+i));
 assert.equal(b.remainingDistance(p('Player',0)),70);assert.ok(validCircuit(b.snapshot()));
});
