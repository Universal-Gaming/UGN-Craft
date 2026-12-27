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
