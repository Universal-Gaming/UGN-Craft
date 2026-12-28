import test from 'node:test';
import assert from 'node:assert/strict';
import {joystick,combinedMotion} from '../src/touch-motion.js';
test('thumb dead zone, precision and diagonal normalization are bounded',()=>{
 assert.equal(joystick(4,0,40).strafe,0);
 const fine=joystick(12,0,40),half=joystick(20,0,40),full=joystick(40,0,40);
 assert.ok(fine.strafe>0&&fine.strafe<half.strafe&&half.strafe<full.strafe);
 assert.equal(full.strafe,1);
 const d=joystick(40,-40,40);assert.ok(Math.abs(Math.hypot(d.strafe,d.forward)-1)<1e-10);
 assert.ok(Math.abs(Math.hypot(d.knobX,d.knobY)-40)<1e-10);
 assert.equal(joystick(NaN,0,0).forward,0);
});
test('forward sprint requires deliberate extension and does not chatter near its threshold',()=>{
 assert.equal(joystick(0,-25,40).sprint,false);
 assert.equal(joystick(0,-40,40).sprint,true);
 assert.equal(joystick(0,-34,40,false).sprint,false);
 assert.equal(joystick(0,-34,40,true).sprint,true);
 assert.equal(joystick(40,0,40,true).sprint,false);
});
test('keyboard and touch combine without changing keyboard state or exceeding movement speed',()=>{
 const keys=new Set(['KeyW','KeyD']);const old=[...keys];
 const normal=combinedMotion(keys);assert.ok(Math.abs(Math.hypot(normal.strafe,normal.forward)-1)<1e-10);
 assert.equal(normal.sprint,false);assert.deepEqual([...keys],old);
 const analog=combinedMotion(new Set(),joystick(12,-12,40));assert.ok(Math.hypot(analog.strafe,analog.forward)<.4&&analog.moving);
 const keyAndPad=combinedMotion(keys,joystick(40,-40,40));assert.ok(Math.abs(Math.hypot(keyAndPad.strafe,keyAndPad.forward)-1)<1e-10);
 const edge=combinedMotion(new Set(['ControlLeft']),joystick(0,-40,40));assert.equal(edge.sprint,false);
 assert.equal(combinedMotion(new Set(['ShiftLeft','KeyW'])).sprint,true);
 assert.equal(combinedMotion(new Set(['ShiftLeft'])).moving,false);
});
