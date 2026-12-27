import test from 'node:test';
import assert from 'node:assert/strict';
import {orbit,wrap} from '../src/sky-motion.js';
test('distant clouds stay local and only wrap past terrain visibility',()=>{
 for(const x of [-80000,-70,0,50,92400]){
  const a=wrap(2,x),b=wrap(2.1,x);
  assert.ok(Math.abs(a-x)<=96);
  if(Math.abs(a-x)<80)assert.ok(Math.abs(b-a-.1)<1e-8);
 }
});
test('sun crosses the horizon and returns to its original heading',()=>{
 assert.equal(orbit(.25)[1],1);
 assert.equal(orbit(.75)[1],-1);
 assert.equal(orbit(0)[0],orbit(1)[0]);
});
