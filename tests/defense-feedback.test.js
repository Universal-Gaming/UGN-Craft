import test from 'node:test';
import assert from 'node:assert/strict';
import {impactFeedback,guardRemaining} from '../src/defense-feedback.js';
import {survivalVitals} from '../src/survival.js';
import {shieldDamage} from '../src/combat.js';

test('guard indicator matches existing window and selected shield',()=>{
 assert.equal(guardRemaining(1000,3000,true),2000);
 assert.equal(guardRemaining(2250,3000,true),750);
 assert.equal(guardRemaining(3000,3000,true),0);
 assert.equal(guardRemaining(1000,3000,false),0);
 assert.equal(guardRemaining(NaN,3000,true),0);
});
test('impact feedback reflects actual clamped damage, expiry and cause without changing vital saves',()=>{
 const events=[],f=impactFeedback(),v=survivalVitals({health:4},(...e)=>events.push(e));
 v.damage(shieldDamage(4,true),'combat',true);
 assert.equal(v.health,2.6);assert.deepEqual(v.snapshot(),{health:2.6,hunger:20});
 f.record(...events[0],100);assert.equal(f.current(100).label,'Guarded hit · −1.4 HP');assert.equal(f.current(1900),null);
 v.damage(10,'lava');assert.deepEqual(events[1],[2.6,'lava',false]);f.record(...events[1],2000);
 assert.equal(f.current(2000).label,'Lava burn · −2.6 HP');assert.equal(v.cause,'lava');
 v.damage(2,'combat');assert.equal(events.length,2);f.clear();assert.equal(f.current(2000),null);
});
test('starvation reports only actual health loss, not regeneration or invalid damage',()=>{
 const events=[],v=survivalVitals({health:.5,hunger:0},(...e)=>events.push(e));v.damage(-1,'fall');v.damage(NaN,'fall');v.step(4);
 assert.deepEqual(events,[[.5,'hunger',false]]);
 const healthy=survivalVitals({health:15,hunger:20},(...e)=>events.push(e));healthy.step(4);
 assert.equal(events.length,1);assert.equal(healthy.health,16);
 const f=impactFeedback();f.record(0,'fall',false,0);assert.equal(f.current(0),null);
 f.record(.024,'fall',false,0);assert.equal(f.current(0).label,'Hard landing · −<0.1 HP');
});
