import test from 'node:test';
import assert from 'node:assert/strict';
import {campDestination,reconcileCampTarget} from '../src/camp-navigation.js';
import {chart} from '../src/cartography.js';

test('registered camp derives solely from valid legacy bed coordinates',()=>{
 assert.deepEqual(campDestination([2,19.5,-3],64),{name:'Registered camp',x:2,y:19.5,z:-3,camp:true});
 for(const invalid of [null,[],[2,NaN,0],[2,513,0],[999001,10,0],[70,10,0]])assert.equal(campDestination(invalid,64),null);
});
test('re-registration or invalid record changes only an active built-in camp target',()=>{
 const old=campDestination([0,18.5,7],64),next=campDestination([2,20.5,8],64);
 const personal={name:'Registered camp',x:1,z:1};
 assert.equal(reconcileCampTarget(personal,next),personal);
 assert.equal(reconcileCampTarget(null,next),null);
 assert.equal(reconcileCampTarget(old,old),old);
 assert.equal(reconcileCampTarget(old,next),next);
 assert.equal(reconcileCampTarget(old,null),null);
 const m=chart({pins:Array.from({length:12},(_,i)=>({name:'Pin '+i,x:i,z:i})),target:old});
 m.track(reconcileCampTarget(m.target,next));assert.equal(m.pins.length,12);
 assert.deepEqual(chart(m.snapshot()).target,next);
 const sameName=chart({pins:[personal],target:next});sameName.remove(personal);assert.equal(sameName.target,next);
});
