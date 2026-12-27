import {canopy} from '../src/canopy.js';
import {wildRegion} from '../src/wilds.js';
import test from 'node:test';
import assert from 'node:assert/strict';
test('four habitats have distinct repeatable canopies, even across negative chunk boundaries',()=>{
 const hues=new Map();
 for(let x=-200;x<=200;x+=4){
  const region=wildRegion(42,x,-17).name;
  const top=canopy(42,x,10,-17,true);
  assert.deepEqual(top,canopy(42,x,10,-17,true));
  assert.ok(top.light>canopy(42,x,10,-17,false).light);
  if(hues.has(top.color))assert.equal(hues.get(top.color),region);
  hues.set(top.color,region);
 }
 assert.equal(new Set(hues.values()).size,4);
});
