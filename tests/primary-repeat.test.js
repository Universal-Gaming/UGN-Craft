import {test} from 'node:test';
import assert from 'node:assert/strict';
import {miningRepeat} from '../src/primary-repeat.js';
function fixture(){
 let next=0,n=0,valid=true,hit=true;const pending=new Map();
 const clock={setTimeout(fn,ms){pending.set(++next,{fn,ms});return next},clearTimeout(id){pending.delete(id)}};
 const repeat=miningRepeat({clock,canContinue:()=>valid,attempt:()=>{n++;return hit}});
 return {repeat,pending,get count(){return n},invalidate(){valid=false},miss(){hit=false},tick(ms){const [[id,entry]]=pending;assert.equal(entry.ms,ms);pending.delete(id);entry.fn()}};
}
test('mining repeats after initial hold then at mobile cadence',()=>{
 const f=fixture();f.repeat.start();assert.equal(f.count,0);f.tick(530);f.tick(180);assert.equal(f.count,2);f.repeat.stop();assert.equal(f.pending.size,0);
});
test('release, invalid selection and failed mining stop without further attempts',()=>{
 const f=fixture();f.repeat.start();f.repeat.stop();assert.equal(f.pending.size,0);
 f.repeat.start();f.invalidate();f.tick(530);assert.equal(f.count,0);assert.equal(f.repeat.active,false);
 const g=fixture();g.repeat.start();g.miss();g.tick(530);assert.equal(g.count,1);assert.equal(g.pending.size,0);
});
test('restarting a hold never stacks timers',()=>{
 const f=fixture();f.repeat.start();f.repeat.start();assert.equal(f.pending.size,1);f.tick(530);assert.equal(f.count,1);assert.equal(f.pending.size,1);
});
