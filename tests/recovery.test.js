import {survivalVitals} from '../src/survival.js';
import test from 'node:test';
import assert from 'node:assert/strict';
test('fatal damage survives reload and resets on respawn, nonfatal hits never set a cause',()=>{
 const v=survivalVitals();v.damage(2,'combat');assert.equal(v.cause,null);
 v.damage(20,'fall');v.damage(3,'lava');
 const saved=survivalVitals(v.snapshot());
 assert.equal(saved.cause,'fall');saved.reset();assert.deepEqual(saved.snapshot(),{health:20,hunger:20});
});
test('legacy deaths and invalid causes remain loadable, starvation gets its own advice',()=>{
 assert.equal(survivalVitals({health:0}).cause,null);
 assert.equal(survivalVitals({health:0,cause:'bad'}).cause,null);
 const v=survivalVitals({health:1,hunger:0});v.step(4);assert.equal(v.cause,'hunger');
});
