import test from 'node:test';
import assert from 'node:assert/strict';
import {habitat,starfall} from '../src/starfall.js';
import {wilds,wildRegion} from '../src/wilds.js';
import {insideArea} from '../src/world-library.js';
import {climateMap} from '../src/climate.js';
test('habitat bearings stay on generated land inside the smallest world',()=>{
 for(const seed of [42,0,-773,1056])for(const p of [{x:-127,z:-127},{x:126,z:-125},{x:0,z:10}])for(const w of wilds){
  const q=habitat(seed,p,w.name,128);
  assert.ok(q);assert.equal(wildRegion(seed,q.x,q.z).name,w.name);
  assert.ok(insideArea(q.x,q.z,128));assert.ok(climateMap(seed)(q.x,q.z).h>=4);
 }
});
test('a completed region uses distinct discoveries and crafts even after consuming a meal',()=>{
 const w=wilds[0],s=starfall(null,new Map([[w.meal,1]]));
 assert.equal(s.record(w.gem+' Beacon'),true);assert.equal(s.record(w.gem+' Beacon'),false);
 assert.equal(s.record('Torch'),false);
 const rows=starfall(s.snapshot(),new Map()).rows(new Set([w.animal]),new Set([w.name]));
 assert.equal(rows[0].count,4);assert.equal(rows[1].count,0);
});

import {studyArrival} from '../src/starfall.js';
test('only a matching inland study route completes and suggests the first missing goal',()=>{
 const w=wilds[0],name=w.name,q={name,habitat:true},land={name,h:4};
 const s=starfall(null,new Map()),rows=()=>s.rows(new Set(),new Set([name]));
 assert.equal(studyArrival({name},land,rows()),null);
 assert.equal(studyArrival(q,{name,h:3},rows()),null);
 assert.equal(studyArrival(q,{name:'Other',h:5},rows()),null);
 assert.equal(studyArrival(q,land,rows()),name+' · Observe '+w.animal);
 s.record(w.meal);s.record(w.gem+' Beacon');
 assert.equal(studyArrival(q,land,s.rows(new Set([w.animal]),new Set([name]))),name+' · Study complete');
});
