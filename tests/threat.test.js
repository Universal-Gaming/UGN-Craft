import test from 'node:test';
import assert from 'node:assert/strict';
import {inReach,warningText} from '../src/threat.js';
import {guardianStep} from '../src/guardian.js';
import {vaults} from '../src/vaults.js';
test('guardian cues match actual unobstructed impacts across headings and distances',()=>{
 const v=vaults[0];
 for(const move of ['Burst','Lance','Sweep'])for(const yaw of [0,1,3,-1.5])for(let i=0;i<32;i++)for(const d of [1,2.95,4.3,6.2]){
  const m={kind:v.boss,x:v.x,z:v.z,y:1,move,yaw,hp:v.hp,wind:.01};
  const p={x:v.x+d*Math.sin(i),z:v.z+d*Math.cos(i),y:1,survival:true};
  let hit=false;
  guardianStep(m,[p],.05,()=>hit=true,()=>false);
  assert.equal(inReach(m,p),hit);
 }
});
test('round warning time up to avoid premature zero',()=>{
 assert.match(warningText({x:0,z:0,move:'Burst',wind:.01},{x:1,z:1}),/Back away! · 0.1s/);
});
