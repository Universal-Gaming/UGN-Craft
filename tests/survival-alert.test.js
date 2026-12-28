import test from 'node:test';
import assert from 'node:assert/strict';
import {survivalAlertState} from '../src/survival-alert.js';
test('survival feedback prioritizes imminent drowning and critical health, never suggests a dead player can act',()=>{
 assert.equal(survivalAlertState(20,20,20).key,'');
 assert.equal(survivalAlertState(6,20,20).label,'Critical health · Find cover');
 assert.match(survivalAlertState(3,3,20).label,/food/);
 assert.equal(survivalAlertState(20,4,20).key,'food');
 assert.equal(survivalAlertState(2,4,5).key,'air');
 assert.deepEqual(survivalAlertState(0,0,0),{key:'dead',label:''});
});
