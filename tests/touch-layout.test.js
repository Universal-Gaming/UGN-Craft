import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeLook} from '../src/look.js';
import {touchLayout,applyTouchLayout} from '../src/touch-layout.js';

test('existing device settings preserve control sizes with the wider center strip',()=>{
 const preferences=normalizeLook({touch:75,leftHanded:true});
 assert.equal(preferences.touchScale,100);assert.equal(preferences.touchOpacity,100);assert.equal(preferences.touchLift,0);
 assert.deepEqual(touchLayout(preferences,390,844),{pad:112,button:64,buttonHeight:54,gap:8,knob:40,bottom:97,alpha:1,applied:100});
 const p=normalizeLook({touchScale:999,touchOpacity:0,touchLift:1000});
 assert.deepEqual([p.touchScale,p.touchOpacity,p.touchLift],[140,45,64]);
});
test('large controls adapt to cramped screens without shrinking below a 44px action target',()=>{
 const prefs={touchScale:140,touchLift:64,touchOpacity:50};
 for(const [w,h] of [[320,640],[390,844],[640,280],[280,500]]){
  const q=touchLayout(prefs,w,h);
  assert.ok(q.pad+4+2*q.button+q.gap+30<=w);
  assert.ok(q.button>=44&&q.buttonHeight>=44);
  assert.ok(q.bottom+Math.max(q.pad+4,2*q.buttonHeight+q.gap)<=h-38);
  assert.equal(q.alpha,.5);
 }
 assert.equal(touchLayout(prefs,900,900).applied,140);assert.equal(prefs.touchScale,140);
 assert.equal(touchLayout(prefs,900,900).bottom,149);
});
test('settings update CSS variables immediately without fading button labels',()=>{
 const values=new Map();let left;
 const body={style:{setProperty:(k,v)=>values.set(k,v)},classList:{toggle:(k,v)=>{left=v}}};
 const q=applyTouchLayout(body,{touchScale:120,touchOpacity:60,leftHanded:true},500,900);
 assert.equal(values.get('--ugn-touch-pad'),q.pad+'px');
 assert.equal(Number(values.get('--ugn-touch-button-alpha')),.85*.6);assert.equal(left,true);
 assert.equal(values.has('--ugn-touch-opacity'),false);
});

test('central bar switch has vertical clearance when narrow or enlarged touch clusters reach the center',()=>{
 for(const [width,scale] of [[320,100],[390,140],[280,140]]){
  const q=touchLayout({touchScale:scale},width,640);
  const swapTop=8+Math.max(32,Math.min(48,width*.08))+10+44;
  assert.ok(q.bottom>=swapTop);
 }
});
