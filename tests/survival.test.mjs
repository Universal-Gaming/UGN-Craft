import test from 'node:test';
import assert from 'node:assert/strict';
import {survivalVitals} from '../src/survival.js';
test('damage, food and regeneration',()=>{const v=survivalVitals({health:10,hunger:15});assert.equal(v.eat(5),true);assert.equal(v.eat(1),false);v.step(4);assert.equal(v.health,11);v.damage(3);assert.equal(v.health,8)});
test('starvation, death and reset',()=>{const v=survivalVitals({health:1,hunger:0});v.step(4);assert.equal(v.dead,true);assert.equal(v.eat(5),false);v.reset();assert.deepEqual(v.snapshot(),{health:20,hunger:20})});
test('sprinting costs more hunger',()=>{const a=survivalVitals(),b=survivalVitals();a.step(10,true,true);b.step(10,true,false);assert.ok(a.hunger<b.hunger)});
