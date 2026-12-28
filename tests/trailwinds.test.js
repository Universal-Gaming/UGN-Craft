import test from 'node:test';
import assert from 'node:assert/strict';
import {windShift,windState,WIND_PERIOD} from '../src/trailwinds.js';
test('the plant root stays planted and tip drift remains bounded',()=>{
 for(let x=-20;x<=20;x++)for(let t=0;t<20;t+=.1){
  assert.deepEqual(windShift(x,-7,-.5,t).map(Math.abs),[0,0]);
  const [dx,dz]=windShift(x,-7,.5,t);assert.ok(Math.hypot(dx,dz)<=.065001);
  assert.ok(Math.abs(windShift(x,-7,.5,t,0)[0])===0);
  const [a,b]=windShift(x,-7,.5,t+WIND_PERIOD);
  assert.ok(Math.abs(a-dx)<1e-12&&Math.abs(b-dz)<1e-12);
 }
});
test('clock pauses, caps long frames, and reduced or low motion has bounded strength',()=>{
 const w=windState();assert.deepEqual(w.advance(0,true,0),{time:0,strength:.55});
 assert.deepEqual(w.advance(.02,true,2),{time:.02,strength:1});
 assert.deepEqual(w.advance(0,false,2),{time:.02,strength:0});
 assert.equal(w.advance(NaN,true,1).time,.02);
 assert.ok(Math.abs(w.advance(99,true,1).time-.12)<1e-12);
});
