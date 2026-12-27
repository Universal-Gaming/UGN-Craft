import test from 'node:test';
import assert from 'node:assert/strict';
import {nightSky} from '../src/night-cycle.js';
test('night curtains fade cleanly at the day boundary and shooting stars peak after sunset',()=>{
 for(const seed of [-123,0,42,999]){
  for(const t of [-1,0,.2,.5,1])assert.equal(nightSky(seed,t).rise,0);
  const forecast=nightSky(seed,0);
  assert.ok(forecast.seconds>300&&forecast.seconds<400);
  const t=forecast.seconds/480;
  assert.ok(nightSky(seed,t).shower>.96);
  assert.equal(nightSky(seed,t).rise,1);
  assert.equal(nightSky(seed,1.25).seconds,nightSky(seed,.25).seconds);
 }
});
