import test from 'node:test';
import assert from 'node:assert/strict';
import {lightCycle,nightAmbient} from '../src/wildlight.js';
test('Wildlight keeps the existing gameplay daylight curve and wraps the saved clock',()=>{
 for(let i=0;i<=480;i++){
  const d=i/480,c=lightCycle(d),v=Math.max(0,Math.min(1,(Math.sin(d*Math.PI*2)+.15)/.5));
  assert.ok(Math.abs(c.daylight-v*v*(3-2*v))<1e-12);
  assert.ok(Math.abs(lightCycle(d-3).daylight-c.daylight)<1e-12);
  assert.ok(c.ambient>=.78&&c.ambient<=1.97);
  assert.ok(c.sunlight===0||c.moonlight===0);
 }
});
test('Night is distinct but readable, with cool directional fill and no discontinuity in intensity',()=>{
 const night=lightCycle(.75),day=lightCycle(.25);
 assert.equal(night.daylight,0);assert.equal(day.daylight,1);
 assert.equal(night.moonlight,.35);assert.equal(night.sunlight,0);
 assert.equal(day.sunlight,2);assert.equal(day.moonlight,0);
 for(const horizon of [0,.5,1]){
  const before=lightCycle(horizon-.0001),after=lightCycle(horizon+.0001);
  assert.ok(Math.abs(before.ambient-after.ambient)<.01);
  assert.ok(Math.abs(before.sunlight+before.moonlight-after.sunlight-after.moonlight)<.01);
 }
});

test('night visibility only raises dark-scene ambient fill and never changes full daylight',()=>{
 const night=lightCycle(.75),day=lightCycle(.25);
 assert.equal(nightAmbient(night,0),night.ambient);
 assert.ok(nightAmbient(night,35)>night.ambient);
 assert.ok(nightAmbient(night,100)>nightAmbient(night,35));
 assert.equal(nightAmbient(night,200),nightAmbient(night,100));
 assert.equal(nightAmbient(night,-100),night.ambient);
 assert.equal(nightAmbient(day,100),day.ambient);
 assert.equal(night.daylight,0);assert.equal(night.moonlight,.35);
});
