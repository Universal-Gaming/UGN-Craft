import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeLook,turn,readLook,updateLook,look} from '../src/look.js';
test('default pitch and yaw match prior controls, even with malformed settings',()=>{
 for(const device of ['mouse','touch']){
  const r={x:0,y:0};
  turn(r,100,-100,device,normalizeLook({touch:null,mouse:'fast',invert:'false'}));
  const angle=device==='touch'?.5:.2;
  assert.deepEqual(r,{x:angle,y:-angle});
 }
});
test('separate speeds, inverted pitch and vertical limits',()=>{
 const prefs=normalizeLook({touch:999,mouse:0,invert:true});
 const r={x:0,y:0};
 turn(r,100,100,'touch',prefs);assert.deepEqual(r,{x:1,y:-1});
 turn(r,100,-100,'mouse',prefs);assert.deepEqual(r,{x:.95,y:-1.05});
 for(const sign of [-1,1]){
  turn(r,0,sign*99999,'mouse',prefs);assert.equal(r.x,sign*1.55);
 }
});
test('local preferences survive reload and remain usable when storage fails',()=>{
 const values=new Map();
 globalThis.localStorage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 try{
  updateLook({leftHanded:true,touch:75,autoJump:true});
  assert.equal(readLook().autoJump,true);assert.equal(values.size,1);assert.deepEqual(readLook(),look);
  values.set('ugncraft-look-v1','{');assert.deepEqual(readLook(),normalizeLook());
  localStorage.setItem=()=>{throw Error('quota')};
  assert.equal(updateLook({mouse:125}),false);assert.equal(look.mouse,125);
 }finally{delete globalThis.localStorage;updateLook({})}
});

test('night visibility defaults, bounds and invalid saved values',()=>{
 assert.equal(normalizeLook().nightVisibility,35);assert.equal(normalizeLook({nightVisibility:200}).nightVisibility,100);
 assert.equal(normalizeLook({nightVisibility:-1}).nightVisibility,0);assert.equal(normalizeLook({nightVisibility:'50'}).nightVisibility,35);
});

test('placement guide is opt-out and legacy preferences stay compatible',()=>{
 assert.equal(normalizeLook().placementGuide,true);
 assert.equal(normalizeLook({placementGuide:false}).placementGuide,false);
 assert.equal(normalizeLook({placementGuide:'off'}).placementGuide,true);
});

test('plant breeze preference defaults on and can be turned off without breaking legacy saves',()=>{
 assert.equal(normalizeLook().plantMotion,true);assert.equal(normalizeLook({plantMotion:false}).plantMotion,false);assert.equal(normalizeLook({plantMotion:'off'}).plantMotion,true);
});
